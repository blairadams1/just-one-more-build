from pathlib import Path
import base64,json,zipfile
g=Path(__file__).resolve().parent
def data(p,m):return 'data:'+m+';base64,'+base64.b64encode(p.read_bytes()).decode()
s=(g/'index.html').read_text(encoding='utf8')
for fn in ['guests.webp','lair.webp','title.webp','body.woff2','display.woff2']:
 s=s.replace('url('+fn+')','url('+data(g/fn,'image/webp' if 'webp' in fn else 'font/woff2')+')')
audio={p.stem:data(p,'audio/mpeg') for p in (g/'vo').glob('*.mp3')}
js=(g/'game.js').read_text(encoding='utf8').replace('</script','<\\/script')
s=s.replace('<script src="game.js"></script>','<script>window.roomPlate='+json.dumps(data(g/'lair.webp','image/webp'))+';window.embeddedVoices='+json.dumps(audio)+';'+js+'</script>')
s=s.replace('</body>','<!--'+''.join(p.read_text(encoding='utf8').replace('--','—') for p in g.glob('*LICENSE.txt'))+'--></body>')
s=s.replace('<link rel="stylesheet" href="director.css">','<style>'+(g/'director.css').read_text(encoding='utf8')+'</style>')
for name in ['cast','reels','cutaways','director']:
 code=(g/(name+'.js')).read_text(encoding='utf8')
 if name=='reels':
  for movie in (g/'movies').glob('*.mp4'):
   path='movies/'+movie.name
   if path in code:code=code.replace(path,data(movie,'video/mp4'))
 s=s.replace('<script src="'+name+'.js"></script>','<script>'+code+'</script>')
Path('Voice-Edition.html').write_text(s,encoding='utf8')
import sys
if '--html' in sys.argv:sys.exit(0)
with zipfile.ZipFile('Voice-Edition.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in g.rglob('*'):
  if p.is_file() and p.resolve() not in [Path("Voice-Edition.zip").resolve(),Path("Voice-Edition.html").resolve()] and "node_modules" not in p.parts and p.suffix!='.blend1' and '.git' not in p.parts and '__pycache__' not in p.parts and '.voicebank' not in p.parts and 'drafts' not in p.parts and not p.name.startswith('.') and p.suffix!='.pyc':z.write(p,p.relative_to(g))
