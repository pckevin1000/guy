# Stickman Shorts for Vice City Stickman (@vicecitystickmanshorts)

Account names (owner, 12 December 2026). In video descriptions use: YouTube @vicecitystickmanshorts, Instagram and Threads
@vicecitystickman. The old names (@GTA-6-STREAMER, vicecitylive050) are gone. The owner has not confirmed new TikTok or X
names, so leave those two out until he does. Account ids are unchanged, so posting settings stay the same.

Own 2.5D stickman engine. The owner approved this style on 12 December 2026 ("from now on always videos like this").
Genre reference: one-story stickman Shorts such as "Ricks Clips". Copy the genre only: never their characters, scripts or clips.
Never use game footage, Rockstar art or logos, other creators' material, or AI-generated video. Everything here is drawn and
synthesized by this code.

## Keep them watching (owner, 12 December 2026)

The owner wants as many views, subscribers, comments and shares as possible, and viewers who stay to the end. Every episode:

- **No swipe:** the first frame already shows the action and the first words are the punch.
- **Keep watching:** something new every 1-2 seconds (shot, movement or sound). Cut any line that adds nothing.
- **Stay to the end:** promise something in the hook that only happens in the last seconds.
- **Watch again:** let the last picture run into the first.
- **One ask at the end, rotate it:** an easy either-or question for comments ("Team Dave or team cop?"), or a share joke
  ("send this to the friend who drives like Dave"), or a tease for the next episode. Never all of them at once.
- **Subscribers:** recurring characters (Dave and his buddy).
- 25-35 s, one story, only verified facts.

## The first 3 seconds are the thumbnail (owner, 12 December 2026)

YouTube picks a cover frame by itself and may take one from the middle (it did for episode 001), so:

- Give every episode a `title` in `episode({...})`: at most 4 big words, `\n` for a second line, e.g. `'CAR DOOR\nvs COP'`.
  It is drawn from frame 0 and fades out at 3 s. It must match the story and promise nothing the video does not pay off.
- The biggest action happens within the first 2 seconds, with a face showing a clear emotion. Keep it below the title.
- `python3 make.py episodes/NNN_name.js --thumb <second>` (the best moment between 0 and 2.7) writes
  `out/NNN_name_thumb.jpg`. LOOK at it, then commit it with the episode.
- After the YouTube upload, set it as the thumbnail with Windsor `execute_action` youtube `update_video_thumbnail`
  (`video_id`, `image_url` = the raw.githubusercontent.com URL of the jpg). This is free. Do not buy or generate thumbnails.

## One episode, step by step

1. **Story** (68-85 words, about 26 s spoken). Order: absurd-sounding hook, the dumb idea, the friend mocks it,
   "But you see, in GTA 6..." with 2-3 facts you verified on the web today (if reputable sources disagree on a control, leave it out), a twist that pays off the hook, then one
   short like-and-subscribe line that belongs to the joke, with the one ask from the section above. A new visible action for every phrase.
2. **Voice:** `vidiq_voiceover_generate`, voiceId `TX3LPaxmHKxFdv7VOQHJ` (Liam), `script` starting with `[excited]`,
   the same words as the episode text (say "GTA six", write "GTA 6" in the episode).
3. **Timings:** `vidiq_edit_media` `op: transcribe_media` on the voiceover (1 credit), poll, put all `words` strings in a
   text file, then `python3 timings.py episodes/NNN_name.js words.txt`.
4. **Scenes:** write `episodes/NNN_name.js` (copy `001_car_door.js`, then change story, shots and sounds). A shot is
   `{from: 'first words of the phrase', name, blur, draw(t, lt, k)}`; `at('phrase')` gives the second it is spoken.
   2-4 s per shot; vary wide shot, close-up and insert; the first frame must already show the action.
5. **Check:** `python3 make.py episodes/NNN_name.js --sheet`, look at the PNG (Read tool), fix overlaps, empty frames,
   characters out of frame and hidden payoffs, check again. Make the thumbnail frame (see above) and look at it too.
6. **Build:** `python3 make.py episodes/NNN_name.js --voice` writes `out/NNN_name.mp4` (sound turned down for the voice).
7. **Publish the file:** commit the episode, its timings and the mp4 on branch `stickman` and push. The file is then at
   `https://raw.githubusercontent.com/pckevin1000/guy/stickman/stickman/out/NNN_name.mp4`.
8. **Add the voice:** `vidiq_compose`, format vertical, `captions: {style: 'none'}` (captions are already drawn),
   `voiceover: {audioUrl: <voiceover mcpJobId>, volume: 1}`, one video scene with that URL, `duration` = the duration
   printed by make.py, `keepNativeAudio: true` (music and sound effects). If compose cannot read the raw URL, import it
   with `vidiq_video_upload` (free) and use the returned videoUrl.

## Engine (engine.js)

- Camera: `cam({x, y, z, yaw, pitch, f, cy, sx, sy, noBoost})`; `proj(c, [x,y,z])` gives screen pixels.
- Sets: `street(x, c)` (sunset art-deco road), `swamp(x, c)` (mud track), `pad(x, {k, btn:'sq'|'tri'|'ls', press, rip, label})`
  (controller insert).
- People: `actor(x, c, px, pz, opts, py)` or `guy(g, opts)` inside `billboard`. `style`: dave, buddy, cop, biker.
  `mood`: neutral, happy, smug, shock, worried, angry, laugh, effort, dizzy. `pose`: idle, hips, present, point, belly,
  wheel, panic, thumb, push, wave, fly, sneak, stop. Also `walk`, `rot`, `flip`, `sit`, `lean`, `tilt`, `bob`, `shades`.
- Vehicles: `car(x, c, {x, z, y, h, spin, shake, door, driver, lights, col, dark, stripe})`, `scooter(x, c, x, z, {rot, y})`.
- Effects: `burst`, `dizzyStars`, `puffs`, `splash`, `speedLines`, `subscribe`, shapes `ell`, `line`, `path`, `star`, `poly`.
- World: x to the right, y up, z away from the camera; the road is z 3 to 10, buildings at z 14.
- Sounds (`sfx` in the episode, `[name, start, end?]`): engine, whoosh, bonk, slide, pop, ding, click, crash, mud, strain,
  splat, siren, thud, rev, horn. Music and the comedy stop (`drop: 'phrase'`) are made by `audio.py`.

- 3D set: `city3d(x, c, t)` is an avenue with real depth (buildings on both sides, road into the sunset). Use a wider lens
  (`cam({ f: 1100, ... })`), move the camera (z = dolly, yaw = orbit, pitch < 0 = look down) and draw actors and cars after it.
  Owner, 13 December 2026: use 3D worlds in some shots, same style. Example: `demo/city3d_demo.js`.

New sets, props or characters may be added to the engine when a story needs them.
