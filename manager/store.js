'use strict';
// This database holds a revocable session only. A non-exportable key protects
// against plaintext storage, not against other scripts running on this origin.
const managerStore = (() => {
  const valid = token => typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token);
  const expired = t => !Number.isSafeInteger(t) || t <= Date.now();
  const cipher = (iv, t) => ({name:'AES-GCM', iv, additionalData:new TextEncoder().encode(String(t))});

  function open() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('derby.manager.login', 1);
      let abandoned = false;
      const fail = () => {
        abandoned = true;
        clearTimeout(timeout);
        reject(new Error('Хранилище входа недоступно.'));
      };
      const timeout = setTimeout(fail, 4000);
      req.onerror = req.onblocked = fail;
      req.onupgradeneeded = () => {
        if (abandoned) return req.transaction.abort();
        req.result.createObjectStore('sessions');
      };
      req.onsuccess = () => {
        clearTimeout(timeout);
        if (abandoned) return req.result.close();
        resolve(req.result);
      };
    });
  }

  async function change(operation) {
    const db = await open();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('sessions', 'readwrite');
        const store = tx.objectStore('sessions');
        let result = null;
        tx.onabort = () => reject(tx.error || new Error('Не удалось изменить сохранённый вход.'));
        tx.oncomplete = () => resolve(result);
        if (operation === 'clear') return store.delete('current');
        if (operation !== 'read') return store.put(operation, 'current');
        const req = store.get('current');
        req.onsuccess = () => {
          if (!req.result) return;
          // Expire and remove atomically, without deleting a newer login in another tab.
          if (expired(req.result.expiresAt)) store.delete('current');
          else result = req.result;
        };
      });
    } finally { db.close(); }
  }

  // Keep a logout ordered after a write even if key generation is still pending.
  let tail = Promise.resolve();
  function queue(task) {
    const result = tail.then(task);
    tail = result.catch(() => {});
    return result;
  }

  return Object.freeze({
    read: () => queue(async () => {
      const record = await change('read');
      if (!record) return null;
      const {key, iv, encrypted, expiresAt} = record;
      const bytes = await crypto.subtle.decrypt(cipher(iv, expiresAt), key, encrypted);
      const token = new TextDecoder().decode(bytes);
      return valid(token) && !expired(expiresAt) ? {token, expiresAt} : null;
    }),
    write: ({token, expiresAt}) => queue(async () => {
      if (!valid(token) || expired(expiresAt)) throw new Error('Недействительный сеанс.');
      const key = await crypto.subtle.generateKey({name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = await crypto.subtle.encrypt(cipher(iv, expiresAt), key, new TextEncoder().encode(token));
      await change({key, iv, encrypted, expiresAt});
    }),
    clear: () => queue(() => change('clear'))
  });
})();
