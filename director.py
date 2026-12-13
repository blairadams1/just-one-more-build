"""Local Director's Room. Run with Python 3.9+."""
import base64,json,os,re,sys,subprocess,threading,time,uuid,webbrowser
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from urllib.request import Request,build_opener,HTTPRedirectHandler
from urllib.parse import urlsplit
from urllib.error import HTTPError
ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
HOST='127.0.0.1:8765'
ORIGIN='http://'+HOST
MODEL='https://queue.fal.run/minimax/h3-max/image-to-video'
FILES={'index.html','director.css','director.js','cast.js','reels.js','game.js','title.webp','lair.webp','guests.webp','body.woff2','display.woff2'}
FILES.update(p.as_posix() for p in Path('vo').glob('*.mp3'))
IDS={f'{i}-{j}' for i in range(21) for j in range(3)}
lock=threading.Lock()
class NoRedirect(HTTPRedirectHandler):
 def redirect_request(self,*args):return None
def fal(url,key,body=None):
 if urlsplit(url).scheme!='https' or urlsplit(url).netloc!='queue.fal.run':raise ValueError()
 req=Request(url,json.dumps(body).encode() if body else None,headers={'Authorization':'Key '+key,'Content-Type':'application/json'})
 with build_opener(NoRedirect).open(req,timeout=60) as res:return json.load(res)
def queued(ticket,key):
 print('fal request ID',ticket['request_id'],flush=True)
 for _ in range(450):
  time.sleep(2)
  state=fal(ticket['status_url'],key)['status']
  if state=='COMPLETED':break
  if state not in ('IN_QUEUE','IN_PROGRESS'):raise ValueError()
 else:raise TimeoutError()
 return fal(ticket['response_url'],key)
class VoiceError(Exception):pass
BANK=Path('.voicebank')
BASE='https://queue.fal.run/fal-ai/minimax/'
def files(k):
 actor=k.split('-')[0]
 folder=BANK/actor
 folder.mkdir(parents=True,exist_ok=True)
 return folder,folder/'cast.json',folder/(k+'.mp3')
def uri(blob):return 'data:audio/mpeg;base64,'+base64.b64encode(blob).decode()
def state_for(k):
 folder,meta,path=files(k)
 if not meta.exists():return {}
 entry=json.loads(meta.read_text())
 out=dict(version=entry['version'],voice=entry['voice'],direction=entry['direction'])
 if entry.get('sample'):out['sample']=uri((folder/entry['sample']).read_bytes())
 if path.exists() and entry.get(k)==dialogue(k):out['line']=uri(path.read_bytes())
 return out
def dialogue(k):
 a,b=map(int,k.split('-'))
 return Path('lines.txt').read_text(encoding='utf8').splitlines()[4*a+1+b].split('|')[-1]
def audio_bytes(r):
 url=r['audio']['url']
 if urlsplit(url).scheme!='https':raise VoiceError('Invalid audio URL returned.')
 with build_opener().open(url,timeout=60) as res:audio=res.read(15000001)
 if not 100<len(audio)<=15000000:raise VoiceError('Unexpected audio length. Check fal history.')
 return audio
def voice_action(route,job):
 k=job['id']
 folder,meta,path=files(k)
 if route=='state':return state_for(k)
 key=job.get('key','').strip()
 if route!='assign' and (not key or not key.isascii() or any(c.isspace() for c in key)):raise VoiceError('Enter your fal key first.')
 current=state_for(k)
 if current.get('version')!=job.get('version'):raise VoiceError('Voice changed. Reopen Produce to refresh.')
 if route in ('design','assign'):
  direction=job['direction'].strip()
  version=uuid.uuid4().hex
  entry=dict(version=version,direction=direction)
  if route=='design':
   if not 1<=len(direction)<=500:raise VoiceError('Enter a voice description up to 500 characters.')
   r=queued(fal(BASE+'voice-design',key,dict(prompt=direction,preview_text=dialogue(k),enable_safety_checker=True)),key)
   voice=r['custom_voice_id']
   entry['voice']=voice
   temp=folder/'latest.json'
   temp.write_text(json.dumps(entry))
   sample=audio_bytes(r)
   entry['sample']=version+'.mp3'
   (folder/entry['sample']).write_bytes(sample)
  else:voice=job['voice'].strip()
  if not voice or len(voice)>256:raise VoiceError('Enter a valid MiniMax voice ID.')
  if current.get('voice')==voice:return current
  entry['voice']=voice
 elif route=='record':
  if not current:raise VoiceError('Design or assign a voice first.')
  entry=json.loads(meta.read_text())
  settings=dict(voice_id=entry['voice'],speed=1.08 if k.startswith('0-') else 1)
  text='<#0.45#>'+dialogue(k)+'<#0.85#>'
  r=queued(fal(BASE+'speech-2.8-hd',key,dict(prompt=text,voice_setting=settings,language_boost='English',audio_setting=dict(format='mp3'),enable_safety_checker=True)),key)
  ms=float(r.get('duration_ms') or 0)
  if ms and not 2000<=ms<=6000:raise VoiceError('Speech outside the 2–6 second window. No video charged. Try a different delivery.')
  audio=audio_bytes(r)
  path.write_bytes(audio)
  entry[k]=dialogue(k)
  entry['version']=uuid.uuid4().hex
 else:raise VoiceError('Unknown action.')
 temp=folder/'new.json'
 temp.write_text(json.dumps(entry))
 temp.replace(meta)
 return state_for(k)
def generate(job):
 key=job['key'].strip()
 prompt=job['prompt'].strip()
 if not key or not prompt or len(prompt)>5000 or not key.isascii() or any(c.isspace() for c in key):raise ValueError()
 k=job['id']
 pic=Path('lines.txt').read_text(encoding='utf8').splitlines()[int(k.split('-')[0])*4].split('|')[1]
 data='data:image/jpeg;base64,'+base64.b64encode(Path('cast',pic+'.jpg').read_bytes()).decode()
 info=state_for(k)
 if not info.get('line') or job.get('version')!=info['version']:raise VoiceError('Record and review this line first.')
 audio=info['line']
 ticket=fal(MODEL,key,dict(target_audio_url=audio,prompt=prompt,image_url=data,duration=6,resolution='768P',prompt_expansion_mode='disabled',enable_safety_checker=True))
 url=queued(ticket,key)['video']['url']
 if urlsplit(url).scheme!='https':raise ValueError()
 with build_opener().open(url,timeout=120) as r:video=r.read(100000001)
 if len(video)>100000000 or video[4:8]!=b'ftyp':raise ValueError()
 path=Path('drafts',k+'-'+uuid.uuid4().hex+'.mp4')
 path.parent.mkdir(exist_ok=True)
 path.write_bytes(video)
 return dict(url=path.as_posix())
def write_reels(picks=None):
 current=Path('reels.js').read_text().split('window.defaults=')[-1].split(';')[0]
 if picks is None:picks=json.loads(current)
 picks={str(n):picks[str(n)] for n in range(21) if type(picks.get(str(n))) is int and picks[str(n)] in range(3)}
 movies={k:'movies/'+k+'.mp4' for k in sorted(IDS) if Path('movies',k+'.mp4').is_file()}
 dubs={k:uri(Path('movies',k+'.mp3').read_bytes()) for k in movies if Path('movies',k+'.mp3').exists()}
 Path('reels.js').write_text('window.dubs='+json.dumps(dubs)+';window.takes='+json.dumps(movies)+';window.defaults='+json.dumps(picks)+';')
def action(route,job):
 if route=='/api/export':
  write_reels(job['picks'])
  subprocess.run([sys.executable,'package_game.py','--html'],check=True)
  return dict(ok=True)
 k=job['id']
 if k not in IDS:raise ValueError()
 if route.startswith('/api/voice/'):return voice_action(route.split('/')[-1],job)
 if route=='/api/dub':
  if not Path('movies',k+'.mp4').exists():raise VoiceError('Approve a video first.')
  dest=Path('movies',k+'.mp3')
  if job.get('undo'):dest.unlink(missing_ok=True)
  else:
   info=state_for(k)
   if not info.get('line') or info['version']!=job.get('version'):raise VoiceError('Recording changed. Reopen Produce.')
   dest.write_bytes(files(k)[2].read_bytes())
  write_reels()
  return dict(ok=True)
 if route=='/api/generate':return generate(job)
 if route=='/api/approve' and re.fullmatch(r'drafts/'+k+r'-[0-9a-f]{32}\.mp4',job['url']):
  dest=Path('movies',k+'.mp4')
  dest.parent.mkdir(exist_ok=True)
  dest.write_bytes(Path(job['url']).read_bytes())
  Path('movies',k+'.mp3').unlink(missing_ok=True)
  write_reels()
  return dict(url=dest.as_posix()+'?v='+uuid.uuid4().hex)
 raise ValueError()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  self.send_header('X-Frame-Options','DENY')
  self.send_header('Cross-Origin-Resource-Policy','same-origin')
  super().end_headers()
 def do_GET(self):
  if self.headers.get('Host')!=HOST:return self.send_error(403)
  if self.path=='/':self.path='/index.html'
  name=urlsplit(self.path).path[1:]
  if name not in FILES and not re.fullmatch(r'(movies/\d+-[012]|drafts/\d+-[012]-[0-9a-f]{32})\.mp4',name):return self.send_error(404)
  super().do_GET()
 def do_HEAD(self):self.send_error(405)
 def reply(self,n,data):
  blob=json.dumps(data).encode()
  self.send_response(n);self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(blob)));self.end_headers();self.wfile.write(blob)
 def do_POST(self):
  if self.headers.get('Host')!=HOST or self.headers.get('Origin')!=ORIGIN or self.headers.get_content_type()!='application/json':return self.send_error(403)
  if not lock.acquire(False):return self.reply(409,dict(error='Another request is running.'))
  try:
   size=int(self.headers.get('Content-Length','0'))
   if not 0<size<30000:raise ValueError()
   result=action(self.path,json.loads(self.rfile.read(size)))
  except VoiceError as e:return self.reply(400,dict(error=str(e)))
  except HTTPError as e:
   return self.reply(400,dict(error=f'Provider HTTP {e.code}. Check key, credits, input and fal request history before retrying.'))
  except Exception:
   return self.reply(400,dict(error='Could not finish. Check your connection, local files and fal history before retrying.'))
  finally:lock.release()
  self.reply(200,result)
if __name__=='__main__':
 server=ThreadingHTTPServer(('127.0.0.1',8765),Handler)
 print('Open',ORIGIN,'and keep this window open. Ctrl+C stops the server.')
 if '--no-browser' not in sys.argv:webbrowser.open(ORIGIN)
 server.serve_forever()
