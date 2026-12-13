from pathlib import Path
import json,base64
root=Path(__file__).resolve().parent
rows=[x.split('|') for x in (root/'lines.txt').read_text(encoding='utf8').splitlines()]
assert len(rows)==84 and all(len(x)==3 for x in rows)
photos={p.stem:'data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode() for p in (root/'cast').glob('*.jpg')}
(root/'cast.js').write_text('window.castData='+json.dumps([[*rows[i],rows[i+1:i+4]] for i in range(0,len(rows),4)])+';window.stills='+json.dumps(photos)+';')
