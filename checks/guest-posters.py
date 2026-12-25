"""Generate Derby art packs from checks/films.json on the guest-posters-300 QA branch."""
import base64
import collections
import concurrent.futures
import io
import json
import pathlib
import re
import threading
import time
import urllib.error
import urllib.parse
import urllib.request

from PIL import Image, features

BASE = pathlib.Path(__file__).absolute().parent
OUT = BASE / "posters"
LIMIT = 164_000
MAX_IMAGE = 5 * 1024 * 1024
SOURCES = (
    "https://st.kp.yandex.net/images/film_iphone/iphone360_{}.jpg",
    "https://kinopoiskapiunofficial.tech/images/posters/kp_small/{}.jpg",
    "https://st.kp.yandex.net/images/film_big/{}.jpg",
    "https://kinopoiskapiunofficial.tech/images/posters/kp/{}.jpg",
)
CDNS = {"st.kp.yandex.net", "kinopoiskapiunofficial.tech", "avatars.mds.yandex.net",
        "avatars.mds.yandex.ru", "avatars.yandex.net", "avatars.yandex.ru"}
disabled = set()
errors = collections.Counter()
lock = threading.Lock()


class Redirects(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        parsed = urllib.parse.urlsplit(newurl)
        if parsed.scheme != "https" or parsed.netloc not in CDNS:
            raise ValueError("unexpected image CDN")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def thumbnail(url):
    request = urllib.request.Request(url, headers={"Accept": "image/jpeg,image/webp,image/png"})
    with urllib.request.build_opener(Redirects()).open(request, timeout=7) as response:
        payload = response.read(MAX_IMAGE + 1)
    if len(payload) > MAX_IMAGE:
        raise ValueError("large image")
    with Image.open(io.BytesIO(payload), formats=("JPEG", "WEBP", "PNG")) as source:
        w, h = source.size
        if w * h > 10_000_000 or w < 90 or not 1.15 <= h / w <= 2.1:
            raise ValueError("non-poster")
        source.thumbnail((144, 216), Image.Resampling.LANCZOS)
        webp = io.BytesIO()
        source.convert("RGB").save(webp, "WEBP", quality=76, method=5)
    result = webp.getvalue()
    with Image.open(io.BytesIO(result), formats=("WEBP",)) as check:
        check.load()
    return base64.b64encode(result).decode("ascii")


def fetch(film_id, sources=SOURCES):
    failures = []
    for template in sources:
        url = template.format(film_id)
        host = urllib.parse.urlsplit(url).hostname
        with lock:
            if host in disabled:
                continue
        time.sleep(0.35)
        try:
            return thumbnail(url), url, failures
        except urllib.error.HTTPError as error:
            failures.append(f"{host}: {error.code}")
            if error.code in (401, 403, 429):
                with lock:
                    disabled.add(host)
        except (OSError, ValueError, Image.DecompressionBombError) as error:
            failures.append(f"{host}: {type(error).__name__}")
            if isinstance(error, (urllib.error.URLError, TimeoutError)):
                with lock:
                    errors[host] += 1
                    if errors[host] >= 6:
                        disabled.add(host)
    return None, None, failures


def compact(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n"


def build(rows):
    if not isinstance(rows, list) or not 1 <= len(rows) <= 300:
        raise ValueError("expected 1 to 300 input films")
    ids = []
    for row in rows:
        if not isinstance(row, list) or len(row) < 5 or type(row[0]) is not int or not 0 < row[0] < 100_000_000:
            raise ValueError("expected rows [positive Kinopoisk id, title, year, minutes, genre]")
        ids.append(row[0])
    if len(ids) != len(set(ids)):
        raise ValueError("duplicate film ID")
    if OUT.is_symlink() or BASE.is_symlink():
        raise ValueError("unsafe output directory")
    OUT.mkdir(exist_ok=True)
    for old in OUT.iterdir():
        if old.is_symlink() or not re.fullmatch(r"(index|art-c300-\d+)\.json", old.name):
            raise ValueError("unexpected output entry")
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        results = dict(zip(ids, pool.map(fetch, ids)))
        # Placeholder posters can pass image validation. Retry identical ones on another CDN.
        counts = collections.Counter(img for img, _, _ in results.values() if img)
        duplicates = [i for i, (img, _, _) in results.items() if img and counts[img] > 1]
        def retry(i):
            oldhost = urllib.parse.urlsplit(results[i][1]).hostname
            return fetch(i, [s for s in SOURCES if urllib.parse.urlsplit(s).hostname != oldhost])
        results.update(zip(duplicates, list(pool.map(retry, duplicates))))
    counts = collections.Counter(img for img, _, _ in results.values() if img)
    index = {"packs": {}, "sources": {}, "missing": [], "errors": {}}
    packs = [{}]
    for i, (img, url, failures) in results.items():
        key = f"f{i}"
        if not img or counts[img] > 1:
            index["missing"].append(i)
            index["errors"][key] = failures or ["duplicate image" if img else "CDN unavailable"]
            continue
        if len(compact({**packs[-1], key: img})) > LIMIT:
            packs.append({})
        packs[-1][key] = img
        index["packs"][key] = f"art-c300-{len(packs):02d}.json"
        index["sources"][key] = url
    for old in OUT.glob("art-c300-*.json"):
        old.unlink()
    for n, pack in enumerate(packs, 1):
        if pack:
            (OUT / f"art-c300-{n:02d}.json").write_text(compact(pack), encoding="utf-8")
    (OUT / "index.json").write_text(compact(index), encoding="utf-8")
    print(f"Posters: {len(index['packs'])}/{len(rows)}. Missing: {index['missing']}")
    if index["errors"]:
        print("First errors:", list(index["errors"].items())[:4])
    return index


if __name__ == "__main__":
    if not features.check("webp"):
        raise RuntimeError("Pillow with WebP required")
    build(json.loads((BASE / "films.json").read_text(encoding="utf-8")))
