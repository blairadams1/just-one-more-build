# Just One More Build — Studio Edition, revision 2

It’s 11:47 PM. Dev promised himself he’d ship one app before bed. Eight of them are already running.

## Studio edition

Extract this complete release to a fresh folder. To play directly, open Voice-Edition.html. The character study is in character/Dev-Study.jpg. Dev's three film choices now use a clean render of his game model from cast/c0.jpg. Old films retain their original appearance.

Choose Studio → Character camera during play to pause the clock. Use Orbit and Zoom to inspect the live model and the arrows to choose one of five expressions. Escape or Back to game restores the previous camera.

The details in Dev.blend include the face sculpt, eyelids, lip contours, jointed hands, draped fabric and hair clumps. The Three.js renderer adds the fine hair strands, fabric surface detail, lens reflections and studio lighting. On smaller or lower-powered devices the renderer uses fewer hair cards and disables the spotlight shadow map.

Dev points to the lightbulb when inspired. Type to see his hand return to the keyboard, open Studio and check the bank to get a reaction, or take a focus bonus to see him concentrate. Watch his posture as he tires.

## Sound and dialogue

In Produce, check Scene dialogue first. If the saved recording sounds right, choose Replace film audio to use it over the approved video at no extra generation cost. Restore original audio reverses this. The game mutes the embedded track and plays the selected MP3 alongside the video. The source MP4 and lip movement do not change. Export again to include the dub.

If the saved voice sounds wrong, choose Load US preset and Recast, or supply a known US MiniMax ID using Use ID. Listen to the audition before paying for a recording. Changing the description alone cannot change an existing ID. A new cast replaces saved line selections for all three scenes. The approved films remain available. No model can guarantee the accent from a written direction.

## Produce your first video

1. Extract everything to a writable folder. On Windows with Python 3.9 or newer installed, double-click Start-Director.cmd. On macOS or Linux, run `python3 director.py`. Keep the terminal open. The local game opens at http://127.0.0.1:8765.
2. Open Director’s Room on the title screen or in Studio. Preview any of the 63 illustrated readings for free. Choose one per character to play on its next story cue when the desk is clear. The 12 clones share a reference portrait and have different scripts.
3. Paste your fal API key into the masked field at the bottom of Director’s Room. Keep it private. The tab holds it in memory until Clear, reload or close. The local Python process uses it for the generation request. Do not put it in the repository.
4. Select Dev and Produce. Read the direction, then choose Design voice once for a paid MiniMax audition. Alternatively use an existing compatible MiniMax voice ID. The local project stores the selected ID, audition and line recordings in .voicebank. Keep this folder with your project. The fal key is never written to it.
5. Choose Record line and listen to the scene dialogue. Each recording uses Speech 2.8 HD and the same saved character ID. Each character has one independent slot. Use the same ID for any clones who should sound like Dev. Recasting invalidates that character’s recordings. Previously approved videos keep the old voice until redubbed or regenerated.
6. Select Use this recording and review shot direction, then choose Generate paid take. The server sends the image, direction and recorded line to H3 Max. The dialogue replaces the full soundtrack. Check mouth timing before approving. A new video take reuses the line unless you explicitly record again. Local illustrated previews use saved dialogue when available. Unrecorded previews and exported stills use subtitles only.
7. Check pricing at each step. Voice design, recording and video have separate paid confirmations. If interrupted, check fal history using the request ID in the terminal before retrying. If an audition download fails after a successful design, the most recently returned voice ID is in .voicebank/<character number>/latest.json. Use ID to recover it.
8. Watch the result. Approve & choose assigns it to this scene. Back allows a new paid take. Drafts stay in drafts/ and approved MP4s in movies/. A new approval replaces the previous active take for this scene. A reload clears the session review list.
9. Click Export game. Share the resulting Voice-Edition.html, which includes all approved clips and current scene selections. The export grows with each film. Existing player preferences override the defaults. Playback requires no API key. Stop the launcher with Ctrl+C.

For script or image changes, edit lines.txt or cast/ and run `python setup_cast.py` before repackaging. Keep scene order stable so existing approvals still match.

## First night

Open Voice-Edition.html in a WebGL 2 browser, or open index.html inside the extracted source folder. If a browser restricts local files, run `python -m http.server 8000` in that folder and visit http://localhost:8000. The game includes Three.js, the Blender model, graphics, fonts and 120 original voice clips. No keys are required. PIP uses scripted jokes and optional browser speech synthesis. Voices depend on the device. Music and sound have separate switches.

Type or tap the desk to add lines of code. Spend those lines on upgrades. Ship 45 apps and purchase the final upgrade for 350,000 lines. Close the laptop or start building v2.0. Three closing outcomes depend on how you treated sleep and how many times you tried to quit. Progress saves in local storage for this browser and origin. Start over for the eight-project opening if you’re continuing a previous edition.

## What to try

1. **Thought tornado.** Finishr, Nap Map, To-Do: The Sequel, Find My Coffee, Detroit Drift, Ghost Gym, Snooze Court and MomOS begin together. Click the orbiting tiles, project strip or Projects to see exact progress. More open apps cause more frequent pitch interruptions. Switch without losing work or take the typing bonus.
2. **Five character stages.** See the Optimist become the Builder, Founder, Goblin and Singularity. Launches, detours, desk time and fatigue drive the changes. Sleep helps. The stage badge leads to Room inspection.
3. **Changing room.** Screens, laundry, empty cans and pizza boxes accumulate. The plant tracks time outdoors. Hire Roach at mess level two, or tidy up and lose his help.
4. **PIP.** Tap the floating robot or select Studio → PIP for dubious advice, a new pitch or a paid code boost.
5. **Arcade.** Every shipped title opens a challenge in one of four formats. Tap the right targets, match pairs, repeat a sequence or dodge obstacles by tapping a lane or using arrow keys. A first win pays $4.99 and adds three users. Tap a cube in Room view for another way to launch a game.
6. **Visitors.** Answer Mom, the pizza guy, Jules or the landlord. The front door is in Studio. Your replies affect needs, cash and output.
7. **Graveyard.** Unassigned projects progress by 0.2 percentage points per desk second. After 90 seconds parked, unfinished ones move to the cemetery. Bury a project manually in Multiverse or resurrect one with its progress and original domain cost intact.
8. **Screening room.** Five skippable in-engine shorts unlock on the first, third and fifth releases, after three minutes at the desk and at Singularity. Replay them in Studio.
9. **Bank.** All dollars are simulated. You have $50 to start. Domains, keystrokes, clones, hosting, subscriptions and life have costs. Launches, arcade wins and freelance gigs bring in money. A negative balance slows progress. Pause or cancel Pro in the bank.
10. **Multiverse.** Assign up to 12 alternate Devs. Each codes independently at 2 percentage points per desk second and costs 5¢ per second. Chasing a pitch assigns the previous project to a spare clone automatically. Choosing a clone’s project swaps its assignment to your old app. A clone can ship independently while you keep typing.

Menus pause the studio clock. Use the top camera button to cycle through the studio, room and desk. The studio uses a detailed animated Blender upper body over an illustrated set. Other views reuse the same upper body on simplified legs. PIP, the other Devs, the graveyard and desk props render in real time.

## Development

For static hosting include index.html, game.js, cast.js, reels.js, director.css, director.js, guests.webp, title.webp, lair.webp, both fonts, the license notices and vo/. The game code is in main.js, styles and markup in index.html. To change only JavaScript, use the npm and esbuild commands below and then run the packaging script. Python 3 is sufficient for packaging.

## Editing Dev in Blender

The front camera uses the Blender upper-body model. The sleep, outdoor and wider room shots reuse the upper body. The Smile mesh has Focus, Gasp, Smirk and Disbelief shape keys. Eyebrows, gaze, glasses, forearms, wrists and two joints per typing finger are animated in the browser. The game drives named object pivots in real time. Dev.blend and Dev.glb are posed models with no baked animation clips or skeletal rig.

Open character/Dev.blend in Blender 4.3 or later. Edit meshes and materials, keeping the named Head, Grin, EyeL/R, BrowL/R, GazeL/R, ArmL/R, HandL/R FingerL0–3 / FingerR0–3 and DistalL0–3 / DistalR0–3 objects and their parent relationships. The hidden Level objects contain the stage variants, which the runtime switches on as Dev changes. Keep those names intact. The model uses vertex color shading baked in the original pose. Save your edits. The sculpt.py generator recreates the original asset and overwrites edits, so leave that script alone during normal editing.

Windows users with Blender, Node.js and Python on PATH can run character\rebuild.cmd from the extracted project. If Blender is not on PATH, set BLENDER to the full path of blender.exe first. The equivalent commands from the project root are

```
blender -b character/Dev.blend --python-exit-code 1 -P character/export.py
npm install --no-save three@0.160.0 esbuild@0.28.2
npx esbuild main.js --bundle --minify --outfile=game.js
python package_game.py
```

This produces Dev.glb and model.js, rebundles the model into game.js for offline loading, then updates Voice-Edition.html and Voice-Edition.zip. Reload the rebuilt HTML to see the changes. The runtime never needs Blender installed.
