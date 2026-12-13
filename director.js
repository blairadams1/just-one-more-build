(()=>{
const d=document.createElement('dialog');d.id='room';document.body.append(d)
const q=s=>d.querySelector(s), h=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const dubs=window.dubs||{};const cast=window.castData,local=location.hostname==='127.0.0.1'&&location.port==='8765',prefs='jom.scenes.v1'
let picks={...window.defaults},i=0,key='',busy=false,msg='',auto=false,timer,seen=new Set(),pending=[],drafts={},quiet=false
try{Object.assign(picks,JSON.parse(localStorage.getItem(prefs)||'{}'))}catch{}
const id=j=>i+'-'+j,src=j=>stills[cast[j][1]],save=()=>{try{localStorage.setItem(prefs,JSON.stringify(picks))}catch{}}
const btn=(a,t,on=false)=>'<button data-do="'+a+'" class="'+(on?'gold':'')+'">'+t+'</button>'
function stop(){d.querySelectorAll('audio').forEach(x=>x.pause());clearTimeout(timer);q('video')?.pause();speechSynthesisSafe()?.cancel()}
function speechSynthesisSafe(){return window.speechSynthesis}
function open(){if(!d.open){dispatchEvent(new Event('directorOpen'));d.showModal()};d.scrollTop=0}
function close(){stop();d.close();auto=false}
d.oncancel=e=>{e.preventDefault();close()}
d.addEventListener('keydown',e=>e.stopPropagation())
function notify(s){msg=s;if(q('output'))q('output').textContent=s}
function panel(){
 stop();auto=false
 const [name,photo,trigger,lines]=cast[i]
 d.innerHTML='<header><strong>Director’s Room · US voice update</strong><select aria-label="Character">'+cast.map(([n],k)=>'<option '+(i===k?'selected':'')+' value="'+k+'">'+(k+1)+' · '+h(n)+'</option>').join('')+'</select>'+btn('exit','Close')+'</header><main><section><img src="'+src(i)+'"><br><small>Story cue &nbsp; / &nbsp; '+h(trigger)+'</small><p>Choose a scene to play once at this moment each night. Pick it again to turn it off.</p><small>21 characters &nbsp; · &nbsp; 63 scenes</small><p>Previews are free. Previews play the approved film or saved dialogue. Unrecorded scenes show subtitles only.</p><div class="controls">'+btn('prev','← Previous')+btn('next','Next →')+'</div></section><section>'+lines.map(([title,act,line],j)=>'<article class="'+(picks[i]===j?'active':'')+'"><small>0'+(j+1)+' &nbsp; / &nbsp; '+(takes[id(j)]?(dubs[id(j)]?'Redubbed film':'Approved film'):'Story still')+'</small><h3>'+h(title)+'</h3><p>'+h(act)+' <b>“'+h(line)+'”</b></p><div class="controls">'+btn('p'+j,'▶ Preview')+btn('s'+j,picks[i]===j?'✓ Chosen':'Choose',picks[i]===j)+(local?btn('e'+j,'Produce'):'')+'</div></article>').join('')+'</section></main><footer>'+(local?'<label for="falpass">fal key</label><input type="password" autocomplete="off" id="falpass" placeholder="Session only">'+btn('forget','Clear')+'<a href="https://fal.ai/dashboard/keys" target="_blank" rel="noreferrer">Get key</a>'+btn('export','Export game'):'For MiniMax H3 Max production, run Start-Director.cmd from the ZIP.')+'</footer><output></output>'
 q('select').onchange=e=>{i=+e.target.value;panel()}
 if(local){q('input').value=key;q('input').oninput=e=>key=e.target.value.trim()}
 notify(msg);open()
}
function play(j,url=takes[id(j)],review=false){
 stop()
 const [name,,,lines]=cast[i],[title,act,line]=lines[j]
 d.innerHTML='<div class="screen"><small>'+h(name)+' &nbsp; / &nbsp; '+h(title)+(url?'':' · Table read')+'</small><p>'+h(act)+'</p>'+(url?'<video controls playsinline autoplay '+(quiet?'muted':'')+'></video>':'<img src="'+src(i)+'">')+'<h3>“'+h(line)+'”</h3><div class="controls">'+(review?btn('approve'+j,'Approve & choose',true)+btn('e'+j,'Back'):auto?btn('exit','Continue →',true):btn('back','Back to scenes',true))+'</div><output></output></div>'
 open()
 const k=id(j), screen=q('.screen')
 if(url){
  const film=q('video'),dub=!review&&dubs[k]
  film.onerror=()=>notify('Video unavailable. Check the MP4 file.')
  if(dub){
   film.muted=true
   film.onvolumechange=()=>{film.muted=true}
   const track=new Audio(dub);track.muted=quiet;screen.append(track)
   const sync=()=>{track.playbackRate=film.playbackRate;track.currentTime=film.currentTime;if(!film.paused&&film.currentTime<track.duration)track.play().catch(()=>{if(!film.paused)notify('Press play to resume the new dialogue.')})}
   track.onloadedmetadata=sync;film.onplaying=sync;film.onseeked=sync;film.onratechange=sync
   film.onpause=film.onwaiting=()=>track.pause()
   notify('New dialogue · Original film audio muted')
  }else notify(review?'New draft · Embedded audio':'Approved film · Original audio')
  film.src=url
  if(auto)film.onended=close
 }else{
  if(local){
   notify('Checking saved dialogue…')
   post('voice/state',{id:k}).then(r=>{
    if(screen!==q('.screen')||!d.open)return
    if(!r.line)return notify('Subtitles only · Record this line in Produce to hear the cast voice.')
    const track=new Audio(r.line);track.controls=true;track.muted=quiet;screen.append(track)
    notify('Saved MiniMax dialogue')
    track.play().catch(()=>notify('Press play to hear the saved dialogue.'))
   }).catch(()=>{if(screen===q('.screen'))notify('Could not load saved dialogue.')})
  }else notify('Subtitles only · No approved film')
  if(auto)timer=setTimeout(close,6500)
 }
}
const voices=[
'Contemporary General American English, native US Midwest pronunciation. An 18-year-old Black American man from Detroit. Pronounce the R clearly in words like work, first and more. Natural US vowels in app, last and got. Bright young tenor, excited and on edge. Fast clear bursts, a breathless catch, then a nervous grin as the punchline lands. Casual, grounded and spontaneous. No British accent, no theatrical announcer voice.',
'Cheerful pocket robot, crisp high notes, serenely confident comic timing.',
'Small adult male intern, gravelly and resourceful, absurdly serious about work.',
'Young adult male rival, polished, quiet, smug, soft chuckle.',
'Young adult man, warm lower register, relaxed and playfully disappointed.',
'Middle-aged woman with a warm resonant voice and a wonderfully dry delivery.',
'Young adult male delivery driver, friendly and exhausted, a little raspy.',
'Young adult woman, warm conversational alto, amused and direct.',
'Older male landlord, low slightly rough voice, baffled and patient.',
...['ambitious','meticulous','hungry','persuasive','anxious','sleepy','theatrical','pragmatic','musical','conspiratorial','nostalgic','earnest'].map(t=>'Young adult male programmer with a bright tenor, '+t+' delivery and playful timing.')]
let v={},view=null
function renderVoice(j,r,el){
 if(el!==q('#booth'))return
 v=r
 el.innerHTML='<small>01 / '+(v.voice?'Voice saved for all three scenes':'Cast '+h(cast[i][0]))+'</small><details '+(!v.voice||i===0?'open':'')+'><summary>Voice direction & ID</summary>'+((i===0)?btn('us','Load US preset'):'')+'<textarea id="direction" maxlength="500" rows="5"></textarea><div class="controls">'+btn('design'+j,v.voice?'Recast · paid':'Design voice · paid',true)+'<a href="https://fal.ai/models/fal-ai/minimax/voice-design" target="_blank" rel="noreferrer">Pricing</a></div><p>Or reuse a MiniMax voice ID</p><div class="controls"><input id="vid" placeholder="Existing voice ID">'+btn('assign'+j,'Use ID')+'</div></details>'+(v.sample?'<p>Saved voice audition</p><audio controls src="'+v.sample+'"></audio>':'')+'<br><small>02 / Scene dialogue</small><p>“'+h(cast[i][3][j][2])+'”</p>'+(v.voice?btn('record'+j,v.line?'Record again · paid':'Record line · paid',!v.line)+' <a target="_blank" rel="noreferrer" href="https://fal.ai/models/fal-ai/minimax/speech-2.8-hd">Pricing</a>':'Save a voice first.')+(v.line?'<audio id="recorded" controls src="'+v.line+'"></audio><p>Check the accent on this exact recording before you spend video credits.</p>'+btn('accept','Use this recording',true):'')
 q('#direction').value=v.direction||voices[i];q('#vid').value=v.voice||''
 q('[data-do^="make"]').disabled=true
 const k=id(j)
 if(v.voice)el.insertAdjacentHTML('afterbegin','<p>The saved ID controls the accent. Editing text alone does not change it. Recast or use a different ID to switch voices.</p>')
 if(takes[k])el.insertAdjacentHTML('beforeend','<p>Approved video keeps its audio until you replace it.</p>'+(v.line?btn('dub'+j,'Replace film audio · free'):'')+(dubs[k]?btn('undo'+j,'Restore original audio'):''))
 const dirty=()=>{q('[data-do^="make"]').disabled=true;el.querySelectorAll('[data-do^="record"],[data-do="accept"],[data-do^="dub"]').forEach(b=>b.disabled=true);notify('Voice edit pending. Use Recast or Use ID to apply it. Back to cast cancels edits.')}
 q('#direction').oninput=dirty;q('#vid').oninput=dirty
 if(q('[data-do="us"]'))q('[data-do="us"]').onclick=()=>{q('#direction').value=voices[0];dirty()}
 if(q('[data-do="accept"]'))q('[data-do="accept"]').onclick=()=>{q('[data-do^="make"]').disabled=false;notify('Recording selected for this take.')}
}
function edit(j){
 stop();let [name,,,lines]=cast[i],[title,act,line]=lines[j],k=id(j)
 d.innerHTML='<header><strong>'+h(name)+' / '+h(title)+'</strong>'+btn('back','← Cast')+'</header><main><section><img src="'+src(i)+'"><p>MiniMax H3 Max · 6 seconds · 768P</p><small>03 / Shot direction</small><textarea id="shottext" rows="6"></textarea><div class="controls">'+btn('make'+j,'Generate paid take',true)+(drafts[k]?btn('review'+j,'Review take'):'')+'</div><p>The recorded line replaces the video soundtrack. <a href="https://fal.ai/models/minimax/h3-max/image-to-video" target="_blank" rel="noreferrer">Video pricing</a></p></section><section><output></output><div id="booth">Loading voice…</div></section></main>'
 q('#shottext').value=drafts[k]?.prompt||'Continuous stylized 3D comedy shot. Preserve the face, clothes, lighting and room. '+name+' is the only speaker. '+act+' Match the supplied audio closely. '+(i===0?'Eyes wide, excited, on edge, a quick nervous smile. ':'')+'Say “'+line+'” Hold the reaction. No captions.'
 v={};view=q('#booth');const el=view
 q('[data-do^="make"]').disabled=true
 post('voice/state',{id:k}).then(r=>renderVoice(j,r,el)).catch(err=>notify(err.message))
 notify(key?'':'Enter your fal key on the cast screen before paid actions.');open()
}
async function post(action,body){
 const res=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 const data=await res.json();if(!res.ok)throw Error(data.error);return data
}
d.onclick=async e=>{
 const a=e.target.dataset.do;if(!a)return
 if(['us','accept'].includes(a))return
 if(a==='exit')return close()
 if(a==='back')return panel()
 if(a==='forget'){key='';notify('Key cleared.');return panel()}
 if(['next','prev'].includes(a)){i=(i+(a==='next'?1:20))%21;return panel()}
 const j=Number(a.slice(-1)),k=id(j),who=i
 if(a==='p'+j)return play(j)
 if(a==='s'+j){picks[i]=picks[i]===j?null:j;seen.delete(i);save();return panel()}
 if(a==='e'+j)return edit(j)
 if(a==='review'+j)return play(j,drafts[k].url,true)
 if(busy)return notify('A request is already running. Please wait.')
 busy=true
 try{
 const op=a.slice(0,-1)
 if(op==='dub'||op==='undo'){
  await post('dub',{id:k,undo:op==='undo',version:v.version})
  if(op==='undo')delete dubs[k];else dubs[k]=v.line
  if(i===who&&d.open)play(j)
  return
 }
 if(['design','record','assign'].includes(op)){
 const el=q('#booth'),direction=q('#direction').value.trim(),voice=q('#vid').value.trim()
 if(op!=='assign'&&!key){notify('Enter your fal key below, then choose Produce.');return panel()}
 if(op==='assign'&&!voice)return notify('Enter a MiniMax voice ID.')
 const warn=v.voice?' Replacing the voice clears its recorded lines. Existing videos remain unchanged.':''
 if(op==='design'&&!confirm('Charge your fal account for one new MiniMax voice and audition?'+warn))return
 if(op==='assign'&&v.voice&&voice!==v.voice&&!confirm('Change this character’s voice?'+warn))return
 if(op==='record'&&!confirm('Charge your fal account for one Speech 2.8 HD line using this saved voice?'))return
 stop();notify('Working on '+cast[i][0]+'…')
 const r=await post('voice/'+op,{id:k,key:op==='assign'?'':key,direction,voice,version:v.version})
 renderVoice(j,r,el);notify(op==='record'?'Line ready. Listen before generating video.':'Voice saved for '+cast[who][0]+'.')
 return
 }
 if(a==='export'){await post('export',{picks});notify('Saved Voice-Edition.html beside the launcher.')}
 if(a==='make'+j){
 if(!key){notify('Enter your fal key below, then choose Produce.');return panel()}
 const prompt=q('#shottext').value.trim()
 if(!prompt||!confirm('Send one 6-second 768P request to fal? Your account will be charged at the current rate.'))return
 notify('Generating '+cast[i][0]+' · Keep this tab and the launcher open.')
 const result=await post('generate',{key,prompt,id:k,version:v.version});drafts[k]={...result,prompt}
 notify('Take ready for '+cast[who][0]+' · '+cast[who][3][j][0]+'.')
 if(d.open&&who===i&&q('[data-do=make'+j+']'))play(j,result.url,true)
 }
 if(a==='approve'+j){const r=await post('approve',{id:k,url:drafts[k].url});takes[k]=r.url;delete dubs[k];picks[who]=j;save();seen.delete(who);notify('Approved. Export game to embed your video.');panel()}
 }catch(err){notify(err.message)}finally{busy=false}
}
window.director={get active(){return d.open},show(m){quiet=m;panel()},cue(n){if(n>=0&&Number.isInteger(picks[n])&&!seen.has(n)&&!pending.includes(n))pending.push(n)},run(m){while(pending.length){const n=pending.shift();if(Number.isInteger(picks[n])){quiet=m;i=n;seen.add(i);auto=true;play(picks[i]);return true}}return false},reset(){seen.clear();pending=[]}}
})()
