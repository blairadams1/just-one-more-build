// Story cutaways: 14 short scenes plus an opening and three endings.
// 'full' scenes pause the game and play letterboxed; 'call' scenes play in a
// video-call window and on Dev's laptop screen while the night keeps going.
(function () {
  const CLIPS = {
    '01': {mode: 'full', who: 'Leo', title: 'Emergency contact'},
    '03': {mode: 'full', who: 'Leo', title: 'Tipped in memecoin'},
    '06': {mode: 'call', who: 'Mom', title: 'Video call'},
    '07': {mode: 'call', who: 'Mom', title: 'Video call'},
    '09': {mode: 'full', who: 'Mom', title: 'Five-star review'},
    '13': {mode: 'full', who: 'The Neighbor', title: 'Bigger monitor'},
    '15': {mode: 'full', who: 'The Neighbor', title: 'Binoculars'},
    '19': {mode: 'full', who: 'Mr. Finch', title: 'Zoned residential'},
    '24': {mode: 'full', who: 'Jules', title: 'Tab intervention'},
    '25': {mode: 'full', who: 'Jules', title: 'Plant custody'},
    '29': {mode: 'call', who: 'PIP', title: 'Assistant'},
    '30': {mode: 'call', who: 'PIP', title: 'Second opinion'},
    '36': {mode: 'full', who: 'Dev', title: 'Accept all'},
    '40': {mode: 'full', who: 'Dev', title: '3 AM'},
    bed: {mode: 'full', who: 'Dev', title: 'Bedtime'},
    eat: {mode: 'full', who: 'Dev', title: 'Breakfast of shippers'},
    call: {mode: 'full', who: 'Mom', title: 'Video call'},
    grass: {mode: 'full', who: 'Dev', title: 'Touching grass'},
    r03: {mode: 'full', who: 'Mom', title: 'Localhost'},
    r05: {mode: 'full', who: 'Mr. Finch', title: 'Real money'},
    r06: {mode: 'full', who: 'Mr. Finch', title: 'Power-saving mode'},
    r07: {mode: 'full', who: 'Mom', title: 'The memecoin'},
    r09: {mode: 'full', who: 'PIP', title: 'Another one?'},
    open: {mode: 'full', who: '11:47 PM', title: 'Just one more'},
    rest: {mode: 'full', who: 'Ending', title: 'Goodnight, Dev'},
    never: {mode: 'full', who: 'Ending', title: 'Day 14'},
    quit: {mode: 'full', who: 'Ending', title: 'The eleventh time'}
  };
  const src = id => (window.cutawaySrc && window.cutawaySrc[id]) || 'cutaways/' + id + '.mp4';
  const css = `#cutaway{position:fixed;inset:0;z-index:60;background:#000;display:none;align-items:center;justify-content:center;flex-direction:column}
#cutaway.on{display:flex;animation:cutIn .35s ease}
#cutaway video{width:100%;max-height:calc(100% - 120px);aspect-ratio:16/9;object-fit:contain;background:#000}
#cutaway .bar{position:absolute;left:0;right:0;height:60px;background:#000}#cutaway .bar.t{top:0}#cutaway .bar.b{bottom:0}
#cutaway .tag{position:absolute;left:24px;bottom:18px;color:#cfc8ff;font:600 13px/1 'Space Grotesk',Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.85}
#cutaway .skip,#cutcall .x{position:absolute;right:20px;bottom:14px;background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:8px 16px;font:600 13px Inter,sans-serif;cursor:pointer}
#cutaway .skip:hover,#cutcall .x:hover{background:rgba(255,255,255,.18)}
#cutcall{position:fixed;left:18px;top:calc(50% - 40px);transform-origin:left center;width:min(300px,36vw);z-index:55;border-radius:16px;overflow:hidden;background:#0b0d22;box-shadow:0 18px 50px rgba(0,0,0,.55),0 0 0 1px rgba(160,140,255,.35);display:none;animation:callIn .35s ease}
#cutcall.on{display:block}#cutcall header{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#1b1d3a;color:#e6e2ff;font:600 12px Inter,sans-serif}
#cutcall header i{width:8px;height:8px;border-radius:50%;background:#3ddc84;box-shadow:0 0 8px #3ddc84}
#cutcall video{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#000}
#cutcall .x{position:static;margin-left:auto;padding:3px 10px;font-size:11px}
@keyframes cutIn{from{opacity:0}to{opacity:1}}@keyframes callIn{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:none}}`;
  let root, call, vid, cvid, done = null, active = null, queue = [], seen = new Set(), hooks = {};
  function build() {
    if (root) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    root = document.createElement('div'); root.id = 'cutaway';
    root.innerHTML = '<div class="bar t"></div><video playsinline preload="auto"></video><div class="bar b"></div><div class="tag"></div><button class="skip" type="button">Skip ▸</button>';
    document.body.appendChild(root); vid = root.querySelector('video');
    root.querySelector('.skip').onclick = () => finish();
    call = document.createElement('div'); call.id = 'cutcall';
    call.innerHTML = '<header><i></i><span></span><button class="x" type="button">Hang up</button></header><video playsinline preload="auto"></video>';
    document.body.appendChild(call); cvid = call.querySelector('video');
    call.querySelector('.x').onclick = () => finish();
    vid.onended = cvid.onended = () => finish();
    vid.onerror = cvid.onerror = () => finish();
    // some files reach their last frame without firing 'ended'; finish there anyway
    const nearEnd = v => v.duration && v.currentTime >= v.duration - 0.08;
    vid.ontimeupdate = cvid.ontimeupdate = e => { if (active && nearEnd(e.target)) setTimeout(() => { if (active && nearEnd(e.target)) finish(); }, 150); };
    let lastT = -1, stuck = 0;
    setInterval(() => { if (!active) { stuck = 0; return; } const v = CLIPS[active].mode === 'full' ? vid : cvid; if (v.paused && !nearEnd(v)) return; stuck = v.currentTime === lastT ? stuck + 1 : 0; lastT = v.currentTime; if (stuck >= 4 && (nearEnd(v) || v.currentTime > 0)) finish(); }, 500);
    // while a full-screen scene plays, keys belong to it: Esc, Enter or Space skip, everything else is swallowed
    addEventListener('keydown', e => { if (!active || CLIPS[active].mode !== 'full') return; e.preventDefault(); e.stopPropagation(); if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish(); }, true);
  }
  function finish() {
    if (!active) return;
    const was = active, cb = done; active = null; done = null;
    vid.pause(); cvid.pause(); root.classList.remove('on'); call.classList.remove('on');
    hooks.end?.(was, CLIPS[was].mode);
    cb?.();
  }
  function play(id, cb, opts = {}) {
    const c = CLIPS[id];
    if (!c || (!opts.again && seen.has(id)) || active) { cb?.(); return false; }
    build(); seen.add(id); active = id; done = cb || null;
    const v = c.mode === 'full' ? vid : cvid;
    v.src = src(id); v.currentTime = 0; v.muted = !!hooks.muted?.(); v.volume = 1;
    if (c.mode === 'full') { root.querySelector('.tag').textContent = c.who + '  ·  ' + c.title; root.classList.add('on'); }
    else { call.querySelector('span').textContent = c.who + '  ·  ' + c.title; call.classList.add('on'); }
    hooks.start?.(id, c.mode);
    const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(() => finish()); });
    return true;
  }
  window.cutaways = {
    clips: CLIPS,
    play,
    queue(id) { if (CLIPS[id] && !seen.has(id) && !queue.includes(id)) queue.push(id); },
    run() { if (active) return false; while (queue.length) { const id = queue.shift(); if (play(id)) return CLIPS[id].mode === 'full'; } return false; },
    get active() { return active; },
    get blocking() { return !!active && CLIPS[active].mode === 'full'; },
    // the video-call clip currently playing, so the game can draw it on Dev's laptop
    get screenVideo() { return active && CLIPS[active].mode === 'call' && cvid && cvid.readyState >= 2 ? cvid : null; },
    skip: finish,
    mute(m) { if (vid) vid.muted = m; if (cvid) cvid.muted = m; },
    reset(list) { seen = new Set(list || []); queue = []; },
    get seen() { return [...seen]; },
    on(h) { Object.assign(hooks, h); }
  };
})();
