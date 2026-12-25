"""Append the public guest shell to a zipaligned unsigned Android package before signing."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import shutil,sys
required='index.html derby.js pwa.js updates.js derby.css pwa.css updates.css schedule.json icon-180.png icon-192.png manifest.webmanifest'.split()
source=Path(sys.argv[1])
incoming=Path('build/unsigned.apk')
out=Path('build/guest-packed.apk')
shutil.copyfile(incoming,out)
with ZipFile(out,'a') as z:
    for name in required:
        item=ZipInfo('assets/www/'+name,(2026,12,25,0,0,0))
        data=(source/name).read_bytes()
        z.writestr(item,data,compress_type=ZIP_DEFLATED,compresslevel=9)
with ZipFile(out) as z:
    assert z.testzip() is None
    assert len(set(z.namelist()))==len(z.namelist())
    for name in required:
        assert z.read('assets/www/'+name)==(source/name).read_bytes()
print('Bundled guest shell verified',out.stat().st_size)
