# Just One More Build

A 3D Three.js clicker about Dev, who opens a laptop at 11:47 PM for "just one app" and can't stop shipping.

Mash any key (or tap) to write code. Code ships absurdly named apps that pile up around the room. Keep Dev's sleep, food, social and grass meters up, resist the ideas that float over the bed, swipe away phone notifications while touching grass, call Mom, and try to beat the developer across the street. The bedroom eventually floats into space.

## Features

- 120 voice clips made with ElevenLabs: Dev's narration, thoughts and reactions (89), and Mom (31), whose calls get more worried the longer Dev goes without sleep
- A rival developer visible through the window, with a live app counter
- Hover or tap any app in the pile to see its name, rating and review
- Withdrawal effects: the scene drains to grey, a heartbeat starts, typing gets erratic
- Live generated music that adds layers as you rank up and muffles in withdrawal
- Three endings based on how you played, 21 trophies, and a "Copy my night" summary
- Phone controls: a big TYPE button and a swipe-up upgrades sheet

## Running it

It is a single static page (`index.html`) plus the voice clips in `vo/`. Serve the folder with any static server, for example:

```
python -m http.server 8000
```

then open http://localhost:8000. Opening the file directly may block the audio clips in some browsers. Three.js 0.160 and fonts load from public CDNs.

Progress and trophies save in the browser's local storage.
