# Stickman Shorts for Vice City Stickman (@vicecitystickmanshorts)

Account names (owner, 12 December 2026). In video descriptions use: YouTube @vicecitystickmanshorts, Instagram and Threads
@vicecitystickman. The old names (@GTA-6-STREAMER, vicecitylive050) are gone. The owner has not confirmed new TikTok or X
names, so leave those two out until he does. Account ids are unchanged, so posting settings stay the same.

Own 2.5D stickman engine. The owner approved this style on 12 December 2026 ("from now on always videos like this").
Genre reference: one-story stickman Shorts such as "Ricks Clips". Copy the genre only: never their characters, scripts or clips.
Never use game footage, Rockstar art or logos, other creators' material, or AI-generated video. Everything here is drawn and
synthesized by this code.

## Always different, always better (owner, 13 December 2026)

"Always different videos, not the same city or buildings every time, original videos and animations, beautiful like the sub war
video. It must always be cool. It has to feel like a professional YouTube account where effort goes into every video, and it
keeps getting better." This section wins over "keep the engine, add a set only when the story needs it".

- **A new world every time.** Never the same world as any of the last 5 episodes. Ready in `worlds.js`: `beach3d`, `rooftop3d`,
  `bayou3d`, `winter3d`, `funfair3d`, `studio3d`; in `engine.js`: `street`, `swamp`, `city3d`, `vice3d` (war). When the story
  plays somewhere else, build that world and add it to `worlds.js`. Sub war episodes move the fight to a new place each time.
- **How to film in a world:** `beach3d`, `rooftop3d`, `bayou3d`, `winter3d`, `funfair3d` and `studio3d` each have a front
  layer: `beachFront`, `rooftopFront`, `bayouFront`, `winterFront`, `funfairFront`, `studioFront`. Draw the world in `bg`,
  then the actors, then `...Front(x, t)` as the last thing in `fg`. Camera that fits:
  `cam({ x: 0, y: 1.7, z: 0.3, pitch: -0.03, f: 1100, cy: 1040 })`, actors at `z` 4.2 to 5.5, `|x| < 1.6`. No extra `blur`
  on a world shot, so the details stay sharp.
- **Light:** every world sets `LIGHT` (light shafts, glow and colour grading, a WebGL pass in `worlds.js`) and `RIM` (rim
  light on the characters). Nothing to call. Rendering takes about 0.15 s a frame, so start a render of more than 45 s of
  video in the background and wait for it, or the command times out.
- **New movement every time.** At least one gag, prop or camera move that no earlier episode had.
- **Better than the last one.** Before building, look at the previous episode's frames, name one weak point (empty space, stiff
  pose, flat shot, slow moment) and fix that kind of thing in the new one.
- **Professional or nothing.** Depth, moving background, expressive faces, clean readable text, real sounds. If a shot looks
  cheap on the contact sheet, redo it.
- **Sub war tools:** `subCounter(x, k, n)` shows the real subscriber number of that day, `roster(x, k, daveNames, gioNames)`
  shows up to 20 real commenters per team, `crowd(x, c, t, names, style, x0, x1, z0, z1)` draws them as a named army.
  Demo of all of this: `demo/worlds_demo.js` (never uploaded).

## Keep them watching (owner, 12 December 2026)

The owner wants as many views, subscribers, comments and shares as possible, and viewers who stay to the end. Every episode:

- **No swipe:** the first frame already shows the action and the first words are the punch.
- **Keep watching:** something new every 1-2 seconds (shot, movement or sound). Cut any line that adds nothing.
- **Stay to the end:** promise something in the hook that only happens in the last seconds.
- **Watch again:** let the last picture run into the first.
- **One ask at the end, rotate it:** an easy either-or question for comments ("Team Dave or team cop?"), or a share joke
  ("send this to the friend who drives like Dave"), or a tease for the next episode. Never all of them at once.
- **Share ask in SUB WAR videos (owner, 14 December 2026):** from part 2 on, Dave also asks viewers to help him beat Gio:
  send the video to a friend or share it on their Insta story. Say it, show it big as one more step, and put it in the
  caption and the description. This comes on top of the subscribe and TEAM steps (an exception to "one ask").
- **Subscribers:** recurring characters (Dave and his buddy).
- 25-35 s, one story, only verified facts.

## The first 3 seconds are the thumbnail (owner, 12 December 2026)

YouTube picks a cover frame by itself and may take one from the middle (it did for episode 001), so:

- Give every episode a `title` in `episode({...})`: at most 4 big words, `\n` for a second line, e.g. `'CAR DOOR\nvs COP'`.
  It is drawn from frame 0 and fades out at 3 s. It must match the story and promise nothing the video does not pay off.
- The biggest action happens within the first 2 seconds, with a face showing a clear emotion. Keep it below the title.
- `python3 make.py episodes/NNN_name.js --thumb <second>` (the best moment between 0 and 2.7) writes
  `out/NNN_name_thumb.jpg`. LOOK at it, then commit it with the episode.
- **Cover = the known word in BIG letters (owner, 30 December 2026: "thumbnail beter, grote letters, Roblox ofzo, mensen kennen het al").** The cover
  title is the thing a stranger already knows (ROBLOX, GTA 6, the grandma, a famous place), as big as the width allows (about 400 px), with one smaller
  line under it. `THUMB_TITLE=$'ROBLOX\nGAME BY DAVE' python3 make.py episodes/NNN_name.js --thumb 0` draws that on frame 0 instead of the episode
  title (the video itself keeps its own title; the cover is a separate jpg). Look at it, and only then commit it.
- **Set the cover again after the video goes public.** YouTube can swap a custom cover for an automatic frame when the video goes public (it did for 013,
  014 and 015b): set it as the last step, and check the channel's Shorts grid.
- After the YouTube upload, set it as the thumbnail with Windsor `execute_action` youtube `update_video_thumbnail`
  (`video_id`, `image_url` = the raw.githubusercontent.com URL of the jpg). This is free. Do not buy or generate thumbnails.

## One episode, step by step

1. **Story** (68-85 words, about 26 s spoken). Order: absurd-sounding hook, the dumb idea, the friend mocks it,
   "But you see, in GTA 6..." with 2-3 facts you verified on the web today (if reputable sources disagree on a control, leave it out), a twist that pays off the hook, then one
   short like-and-subscribe line that belongs to the joke, with the one ask from the section above. A new visible action for every phrase.
2. **Voice:** `vidiq_voiceover_generate`, narrator voiceId `JBFqnCBsd6RMkjVDRZzb` (George; owner swap 19 Dec 2026, see the voices section), `script` starting with `[excited]`,
   the same words as the episode text (say "GTA six", write "GTA 6" in the episode).
3. **Timings:** `vidiq_edit_media` `op: transcribe_media` on the voiceover (1 credit), poll, put all `words` strings in a
   text file, then `python3 timings.py episodes/NNN_name.js words.txt`.
4. **Scenes:** write `episodes/NNN_name.js` (copy `001_car_door.js`, then change story, shots and sounds). A shot is
   `{from: 'first words of the phrase', name, blur, draw(t, lt, k)}`; `at('phrase')` gives the second it is spoken.
   2-4 s per shot; vary wide shot, close-up and insert; the first frame must already show the action.
5. **Check:** `python3 make.py episodes/NNN_name.js --sheet`, look at the PNG (Read tool), fix overlaps, empty frames,
   characters out of frame and hidden payoffs, check again. Make the thumbnail frame (see above) and look at it too.
6. **Build:** `python3 make.py episodes/NNN_name.js` writes `out/NNN_name.mp4` (no sound) and
   `out/NNN_name.sfx.json` (the real sound effects for compose).
7. **Publish the file:** commit the episode, its timings, the mp4 and the sfx list on branch `stickman` and push. The file is then at
   `https://raw.githubusercontent.com/pckevin1000/guy/stickman/stickman/out/NNN_name.mp4`.
8. **Add the voice:** `vidiq_compose`, format vertical, `captions: {style: 'none'}` (captions are already drawn),
   `voiceover: {audioUrl: <voiceover mcpJobId>, volume: 1}`, one video scene with that URL, `duration` = the duration
   printed by make.py, `soundEffects` = the list in `out/NNN_name.sfx.json`, passed as it is. If compose cannot read the raw URL, import it
   with `vidiq_video_upload` (free) and use the returned videoUrl.

## Owner wishes of 19 December 2026 (apply from episode 008)

- **Several comment triggers per video:** 2 to 3 DIFFERENT reasons to comment, spread through the video and different from the last video
  (pick a side, type your own number, guess the riddle with the answer in the next video, "which is worse, A or B?", rate it 1 to 10,
  finish the sentence, type a word and Dave does it). Keep the three asks at the end (subscribe, comment, send to a friend). No prizes,
  no politics, no bait about real people. Put "triggers: ..." in the LOG line.
- **Thumbnail = riddle:** frame 0 to 3 s shows a strange object or situation, a big title that reads as a question or an odd claim and a face
  with a clear emotion; the answer comes later. LOG line: "thumb ja/nee, raadsel ja/nee, loop ja/nee".
- **About one minute per video (55 to 65 s), more professional, random subjects allowed** (true stories, strange facts, world things, Dave and
  Gio stories). About 25 to 30 credits (voice 9 to 10, transcribe 1, compose 15). A 35 s Short only when credits are low.
  VIRAL BECAUSE (2 reasons) and verified facts stay required.
- The full list of everything the owner wants is in the doc "Stickman-onderwerpen (bank)", section "Alles wat je wilt".

## Hold them and attract more viewers: the gate (owner, 19 December 2026)

The owner: "you miss a lot of things to hold people" and "attract more viewers". Audit of episode 007: 5 of 13 shots lasted 3.6 to 5.1 s with
only captions changing, the camera mostly stood still, nothing was promised up front that paid off at the end ("3 secrets" was never
announced), and the last 6 s were pure asks. From episode 008 on this is a gate: after `timings.py` run
`python3 shotcheck.py episodes/NNN_name.js` (set MV_PLAN and MV_PLATES like for `--sheet`); a FAIL is fixed before the full render (free).

**Hold:**
1. A promise in the first 3 s that only pays off in the last seconds ("number three is the crazy one") and a visible marker that ticks (1/3, 2/3, 3/3).
2. Average shot 2 s or less, no shot of 3.5 s or more; every shot over 2.5 s has its own motion (push-in, whip, shake on the punchline, a prop
   that appears) and a real sound.
3. The camera moves in every shot; punch-in on every punchline; at least 6 different angles in 30 s (wide, close-up, insert, high, low, over the shoulder).
4. Each beat bigger than the last (scale gag), one twist in the middle, a pattern interrupt about every 5 s (sudden zoom-out, style break,
   freeze-frame with a sound, 0.3 s black).
5. Two open loops mid-video ("but wait...", "and then it got worse") that pay off 5 to 8 s later.
6. Dialogue instead of a list: Dave and Gio talk to each other, the narrator only glues the scenes. No list voice.
7. Comment triggers inside the jokes and spread through the video; the last 3 s are the punchline that loops, not 6 s of asks.
8. Captions with the current word in colour (1 to 2 words), a sound on every cut and every gag, no silent gap over 0.5 s.

**Attract more viewers:**
1. A topic that is viral or searched right now (VIRAL BECAUSE with 2 verified reasons).
2. Packaging: the riddle thumbnail (first 3 s) and a title of at most 60 characters that opens a curiosity gap, the thing people search for first.
3. YouTube Shorts shows a video to more people when more viewers stay instead of swiping away, so every hold point above is also a reach point.
4. A tease of the next episode and numbered recurring series (a reason to come back and watch more).
5. One video a day at 18:00 on all platforms, not several close together; fast replies to all comments (module C).
6. Measure: put the tricks used in the LOG line; after 48 h compare viewed percentage and subscribers per 1,000 views; keep what works.
7. New places to find viewers (Facebook Reels, Instagram Stories, YouTube community posts) only with the owner's yes.

## Show things people already know (owner, 19 December 2026: "dingen laten zien die mensen al kennen en naar willen kijken")

The subject, or the first object in frame 0, must be something a stranger recognises in 1 second without explanation and already wants to watch:
a famous place, event or person (documented facts only), a thing everybody does (Monday alarm, airport security, supermarket checkout, group chat,
phone at 1 percent), a famous myth, a record, a trend or a well-known game or film named in plain text. Then Dave and Gio give it the twist.
Add a third test to VIRAL BECAUSE: "known: a stranger knows what this is in 1 second". Formats that fit and give comment triggers: tier lists and
ratings (1 to 10), "types of people at ...", myth or fact, "things everybody does".
Limits stay: only our own stickman figures with a name label for real people (never their face or voice, no real footage), no game footage, art,
characters or logos of others, no look-alike of someone's characters, no fake quotes, no gossip, private life, health or crime, no politics sides.
Famous places are drawn by us in Maravista or the engine, with the name as a label. Find what people already watch with the free radar
(WebSearch for what is trending today); no paid vidIQ research.

## Story shorts (owner, 14 December 2026)

"Videos like these, in my style, just as beautiful, with such things, worlds and voices." Now and then (1-2 a week) a story
short between the normal episodes. Genre only (reference: fast one-story stickman shorts); never their characters, scripts,
titles or shots. The model to copy is `episodes/s01_balloons.js`. All of these belong in every story short:

- One original little story, 45-60 s, that opens on a riddle in the first second, pays it off, and ends so it runs straight
  back into the first picture.
- A new camera angle every 1-3 s: extreme close-up of a face, the crowd from high above, a macro of a prop (box, phone),
  wide world shot. Blurred background behind close-ups (`blur`). Faces that act.
- Rich worlds (several per video), crowds, things that move in front of and behind the actors.
- Several voices (narrator, Dave, Gio, a guest), captions 1-2 words in a colour per speaker, real sound effects.

**Tools:** `story.js` has `closeCam`, `jolt`, `makeSprite`/`stamp` (crowds of thousands), `balloon`, `horde`, `plaza`,
`skyFull`, `floaters`, `gale`, `card` (a sign that pops in), `sparkle`. Episode options: `colors: [['phrase', '#hex']]`,
`maxWords: 2`, `maxChars: 14`, `titleEnd: 1.6`, `tail: 0.5`.

**Credits, and only for a video good enough to post (owner, 14 December 2026: no test videos with credits):**

1. Write the episode, render the contact sheet and fix the picture first. This is free.
2. Voices: `vidiq_voiceover_generate` with `dialogue` (1 credit per 100 characters). Used so far: narrator
   `JBFqnCBsd6RMkjVDRZzb`, Dave `TX3LPaxmHKxFdv7VOQHJ`, Gio `IKne3meq5aSn9XLyUdCD`, salesman `N2lVS1w4EtoT3dr4eOWO`.
   Audio tags such as `[smug]` or `[panicked]` go in front of a line.
3. Transcribe (1 credit), `timings.py`, contact sheet again, full render (about 5 min for 47 s, so in the background).
4. Commit, push, `vidiq_compose` (1 credit per started 4 s). A 47 s story short costs about 20 credits in total.

## Engine (engine.js)

- Camera: `cam({x, y, z, yaw, pitch, f, cy, sx, sy, noBoost})`; `proj(c, [x,y,z])` gives screen pixels.
- Sets: `street(x, c)` (sunset art-deco road), `swamp(x, c)` (mud track), `pad(x, {k, btn:'sq'|'tri'|'ls', press, rip, label})`
  (controller insert).
- People: `actor(x, c, px, pz, opts, py)` or `guy(g, opts)` inside `billboard`. `style`: dave, buddy, cop, biker.
  `mood`: neutral, happy, smug, shock, worried, angry, laugh, effort, dizzy, proud (episode 012: closed calm eyes, raised brows, small smile). `pose`: idle, hips, present, point, belly,
  wheel, panic, thumb, push, wave, fly, sneak, stop. Also `walk`, `rot`, `flip`, `sit`, `lean`, `tilt`, `bob`, `shades`.
- Vehicles: `car(x, c, {x, z, y, h, spin, shake, door, driver, lights, col, dark, stripe})`, `scooter(x, c, x, z, {rot, y})`.
- Effects: `burst`, `dizzyStars`, `puffs`, `splash`, `speedLines`, `subscribe`, shapes `ell`, `line`, `path`, `star`, `poly`.
- World: x to the right, y up, z away from the camera; the road is z 3 to 10, buildings at z 14.
- **Sound (owner, 13 December 2026: no cheap computer-made sounds).** Only real sounds: the free vidIQ library and a few
  generated once and reused, mapped in `sounds.json`. Never use `audio.py` (its synth music and effects were rejected) and
  no synth music bed. `sfx` in the episode is `[name, second]`; use few, well-placed sounds (compose takes at most 24).
  Names with a sound: whoosh, slide, pop, click, ding, bonk, crash, thud, splat, mud, engine, rev (car), piano (a
  piano landing), splash (water), boing, creak (rope). For another sound,
  search `vidiq_sound_effect_search` first; only if it is not there, make it once with `vidiq_sound_effect_generate`
  (2 credits per 3 s) and add its id to `sounds.json`.

- 3D set: `city3d(x, c, t)` is an avenue with real depth (buildings on both sides, road into the sunset). Use a wider lens
  (`cam({ f: 1100, ... })`), move the camera (z = dolly, yaw = orbit, pitch < 0 = look down) and draw actors and cars after it.
  Owner, 13 December 2026: use 3D worlds in some shots, same style. Example: `demo/city3d_demo.js`.

New sets, props or characters may be added to the engine when a story needs them.

- A shot may set `capY` (default 1310) to move the captions off a face, for example `capY: 1610` when a character sits
  low. Episode 009 (`009_piano_war.js`) shows moving props that hang, fall and follow (`rig`), and a water line that
  hides what is inside a basin (`inPool`).

## Maravista, the owner's own 3D set (owner, 18 December 2026)

The owner built his own 3D world, Maravista (65 film locations: Ocean Drive, Paradise Pier with the ferris wheel, the pirate
quay, the Sunset Live stage, ...). The file is `maravista/Maravista_Studio_V3.html` (24.6 MB, three.js, credits for the
textures inside). Episode 006 is the first one made in it. The stickmen stay 2D and are drawn on top of a rendered picture
(a "plate") of the place, using the same camera, so they stand on the real ground.

- `mv_scout.js out.png CODE [CODE...]` makes a contact sheet of the start view of each place (env `MV_LIGHT` 0-4). Place codes:
  BLV, PIER, SHOP, CAFE, SURF, PALM, PORT, SKY, ..., SHOW (stage), QUAY (pirate ship pier), SKATE, JETTY ... (see
  `window.VCS.places`). Lights: 0 day, 1 golden hour, 2 morning, 3 night, 4 sunset.
- `mv_render.js plan.json outdir [shot...]` renders the plates in headless Chromium (SwiftShader, no GPU: about 20 s to load,
  about 1 s a frame at 1080x1920, so a 40 s episode with two moving shots takes about 1 minute). Env `MV_SCALE` (0.3 for
  quick checks), `MV_META` (the meta.json from render.js, gives every shot its real length). It also writes `marks.json`:
  where each actor stands (x, z, ground height). Moving shots are rendered at `fps` 6 and blended between frames.
- Plan file (`episodes/NNN.plan.json`): `scenes` = place, light, weather, rim colour, an `anchor` (p, yaw) and `marks`
  (`{d, s}` = metres ahead of and to the right of the anchor, or `[x, z]`); `shots` = name, scene, `cam` keyframes
  `{u, p, yaw, pitch, fov}`, optional per-shot `marks` that override the scene ones, `fps`, `dur`, `still`.
  Check the distance of each mark from the camera: with a tight lens the actor is out of the frame (use a camera-relative
  mark `d`, about 4.5 m for a close-up with fov 38).
- In the episode: `mv('shot', k)` gives `{c, marks...}`; `bg: x => mvPlate(x, m)`; `mvActor(x, m, 'mark', opts, dx, dz)`
  (+dx is world x), `mvBillboard`, `mvScreen`, `mvAt`. Run with `MV_PLAN=episodes/NNN.plan.json MV_PLATES=<plates dir>
  python3 make.py episodes/NNN.js ...` (the plates directory is big, it is not committed).
- Camera mapping: three.js YXZ, forward = (-sin yaw, -cos yaw), pitch > 0 looks up, fov is vertical. Engine: X = x, Z = -z,
  yaw = -yaw. The plates are 3 to 20 s of work, so for a quick check render them with `MV_SCALE=0.3`.
- Pitfall: `at('TEAM GIO')` finds the first match in the text, so use a unique phrase (`at('type TEAM GIO')`).
- Several episode shots on one plan shot (a still): give the shot object `plate: 'planShotName'` (episode 010 `SH(..., {plate: 'farm'})` does it); `render.js` then loads the plates from that folder. Without it the plate folder must have the episode shot's own name, else the background is a plain grey.
- **Real 3D props (owner, 23 December 2026: "first build the things in the world, no cheap junk")**: `mv_props.js` and
  `mv_props_interior.js` are injected into the Maravista page by `mv_render.js` (plan key `propJs`, default both files). A plan
  shot may carry `props: [{type, opts, rel:{d,s,dy,y} | p:[x,y,z], yaw, scale, onGround, anim:[{u, ...}]}]` and
  `isolate: {bg}` (hides the whole world, the prop brings its own lights; for interiors). Types: `airliner` (70 m jumbo:
  lathe fuselage with livery and windows, lofted swept wings that flex (`flex`) and snap (`snap`), 4 engines, gear that squashes
  (`squash`); opts `wood` = Spruce Goose, `float` = floats, `hideOuter`, `text`), `cabin` (rows of seats, bins, windows, EXIT)
  and `cockpit` (windscreen, screens, throttles, two seats). Anim keys: `dx dy dz yaw scale` (world metres) plus `flex snap
  roll pitch squash`. Marks may be `[x, z, y]` (y overrides the ground height, for sets in the air; keep them inside the world,
  the camera is clamped: `PX,PY,PZ = -134, 80, -676` works). `episodes/010c_plan_gen.py` is the example: it writes the plan
  with cameras given in plane-local metres. A plane is 70 m long and the portrait frame is narrow: use scale 0.6 to 0.8 at 60 to
  70 m for a whole plane in frame. Downloads are blocked from the workspace, so every asset is built from three.js geometry.
- Engine extras made for it: hat `pirate`, numeric word index in `colors` and `from` (for a repeated word).

## Voice and the ask (owner, 18 December 2026)

- **Voices, swapped by the owner on 19 Dec 2026 ("de verteller en Dave moeten andersom, voortaan"; this replaces the 18 Dec choice):** the narrator is now
  **George** (`JBFqnCBsd6RMkjVDRZzb`) and Dave is now **Liam** (`TX3LPaxmHKxFdv7VOQHJ`), the fast, energetic voice. Keep `[excited]` in front of
  every narrator turn, short lines, no pauses. Gio stays `IKne3meq5aSn9XLyUdCD`, guests Laura `FGY2WhTYpPnrIDTdsKH5` and Callum
  `N2lVS1w4EtoT3dr4eOWO`. Applies to every episode from 008 on; episode 007 (made before the swap, narrator Liam, Dave George) stays as it is.
  Never change a voice again without the owner.
- **Every video asks viewers to subscribe, comment and share**, not only the Sub War ones: a short ask at the end, in the voice of
  the video, with the three steps on screen (1 subscribe, 2 comment a concrete word or answer, 3 send it to one friend) and the
  same ask in the description. Promise nothing for sharing. Do not spoil the punchline: the ask comes after it.

## Channel art (owner, 18 December 2026)

Banner (2048x1152) and profile picture (800x800) are made in Maravista (the pier with the ferris wheel at sunset) with Dave and Gio on top.
`node brand_art.js brand/banner.json` and `node brand_art.js brand/avatar.json` write `out/brand_banner.jpg` and `out/brand_avatar.png`
(about 30 s each; the spec holds the camera, the actors, the flags and the text, so a new text or place is a one-line change). The text
sits inside the YouTube safe area (1235x338 in the middle). The banner says SUB WAR and SUBSCRIBE & PICK A TEAM; after the battle, change
the text in `brand_art.js` (overlay 'banner') and render again. The owner uploads the files himself in YouTube Studio (Customization, Branding).

## Lessons from five example videos (owner, 19 December 2026)

The owner sent five screen recordings of other creators' stickman story videos (45 to 60 seconds each). Only the patterns are kept here. Never copy their stories, characters, words, jokes, topics or imagery. Their five topics (the emperor's earthquake jar, the bridge with 1,000 holes, the spite house, skis under a plane, the job nobody wants in Japan) are off limits.

Apply from episode 008 on, and say in the LOG line which of these were used:

1. **Title**: 5 to 9 words, plain capitals, a strange object or a number plus a verb that does not fit. Always our own subject with Dave or Gio.
2. **Topic**: real, documented history or technology that sounds absurd, or a thing everybody knows with a reason almost nobody knows. Subjects where viewers have their own story pull the most comments.
3. **Shape (about 50 s)**: hook object or odd image in 0 to 3 s, then an absurd claim, then mockery or a setback that escalates, then a "you see" explanation with a cutaway or top-down view, then proof (calm after the chaos), then a "today" line with a real fact, then a loop into the first second.
4. **Tempo**: a new shot every 1.5 to 2.5 s, never the same shot for 3 s or more. `shotcheck.py` target: average at most 2.0 s, zero fails. Alternate extreme close-up, wide, top-down, a single prop, an insert. Scale contrasts as jokes. Light and colour change per scene. Big readable faces.
5. **Captions**: 1 or 2 words per beat, thick white with a black outline, lower middle above the name and buttons, capitals for a fast narrator, each word exactly when it is spoken. Engine to-do: shorter caption chunks.
6. **First comment** from the channel with a real fact plus a question under every video. Only keep it if the tool allows it (YouTube replies only, Instagram test with `instagram_create_comment` on our own post). Never under other people's videos.
7. **Series**: numbered parts, next video named in the description, recurring protagonists with a signature item.
8. **Explain with something familiar** as the last image (an everyday comparison).

Full list and seeds: the doc "Stickman-onderwerpen (bank)", section "Wat ik leerde van jouw 5 voorbeelden". Every seed still needs VIRAL BECAUSE (2 or more verified reasons) and a source before anything is paid.

## Game topics (Roblox, Minecraft and similar), owner wish of 19 December 2026

The game is the subject, named in plain text only. We show the players (Dave and Gio in a gaming room), never the game. No game footage, screenshots, textures, logos, characters or look-alikes (no Steve, creeper, noob, avatars, mobs), no in-game music or sounds, no other creators' clips, no real streamers or kids. Only documented facts with a source checked on the day; everything else is a joke about player behaviour. Write for teens and adults who play, not for small children, so YouTube keeps "made for kids: false" and comments stay on. Seeds: the doc "Stickman-onderwerpen (bank)", section "Games".

## Riddle in two parts (owner wish of 19 December 2026)

About 1 in 4 videos may be a riddle told without its ending: "Guess in the comments, subscribe and turn on notifications to find out", and part 2 with the answer 3 days later (18:00 Amsterdam, 20 to 30 s, source in the description).

- The answer exists and is checked with a source BEFORE part 1 is made. No answer, no part 1.
- Never more than one open riddle at a time. Part 1 must be a complete good video on its own (riddle in the first 3 s, 2 or 3 clues, one ask, guesses in the comments as the comment trigger).
- On the day part 1 goes live, write a leerlog line `DEEL 2 VERSCHULDIGD | id and title | due date | answer | source`. Each run searches the leerlog for such lines without a `DEEL 2 KLAAR` line and makes part 2 on the due date before anything else, because it is a promise to viewers. If it cannot be made within 5 days, tell the owner at once.
- When part 2 is live: link it in the description of part 1 and answer guesses in Module C.

## Hook lessons from three example Reels (owner, 21 December 2026: "good hooks, remember it")

The owner sent three screen recordings (21.7 s, 23.9 s and 46.8 s) from an Instagram account that teaches hooks with real footage as examples.
Only the patterns are kept. Never use their clips, words, jokes, people or topics. I saw pictures only, no sound, so the spoken words are unknown.
The same day the owner said 008 was boring and nothing happened in it (leerlog `REGEL EIGENAAR LEUK` and `LEUK 2`): hooks and action come first.

What is on the screen:
1. **Show first, name second.** Each example plays for 3 to 4 s, then a label "THIS is a(n) ___ HOOK" appears in huge letters (white bold sans, the hook word in yellow condensed serif).
2. **Types seen:** a STRESS hook (first-person view of a motorbike starting to skid on a wet road, seconds 1 to 3), an ANTICIPATION hook (a huge pole and men running in, a hand
   pushing a cup towards a table edge: you wait for the fall), a CURIOSITY TEXT hook (a line printed on a shirt, repeated in a quoted caption), a SPLIT SCREEN
   (top: a car about to hit the filmer's car, bottom: the driver's face; or top: a scared face, bottom: a dull product; thin yellow lines between the halves, a
   one-word highlighter label) and a BIG NUMBER ("THIS VIDEO PULLED 11.4 MILLION VIEWS", the number grows in yellow).
3. **Pace:** moving picture from second 0, one or two big words per beat (THE / follow / THIS), a new picture every 1 to 3 s, no intro, no logo.
4. **Comment trigger:** the caption says to comment one keyword to get a free list. Numbers read from the screens ("d." = thousand): the 24 s clip 59.3K likes, 24.5K comments, 32.3K sends,
   60.2K saves; the 22 s clip 258K likes, 3.0K comments, 61.8K sends, 105K saves; the 47 s clip 4.9K likes, 831 comments. The high comment count comes with a free reward,
   and we promise nothing for comments or shares, so only copy the idea of ONE clear keyword.

A fourth recording (23.7 s, same account) names more types: a STRESS hook (a heavy blade hanging on a thread above a hand), a WEIRD INVENTION hook (a presenter walking along a living
green wall, text on screen), a CHALLENGE hook ("I bet I could ..." with a person in a water tank) and ends on the word DATABASE: the account sells a list of 500 hooks for a comment keyword,
a follow and the link in its bio. The machine does not comment under other people's posts, follow or message, so the owner must get that list himself and send it. Our own list is the
"Hook-bank (21 december)" section in the doc "Stickman-onderwerpen (bank)" (H1 to H14, one named hook per Short, rotate, log the hook number, compare viewed % after 48 h) and the
leerlog line `REGEL EIGENAAR HOOKS`.

Apply to our Shorts (say in the LOG line which hook was used):
- Frame 0 is already action: no title card, no standing around. Seconds 0 to 3 show a question the viewer wants answered, and the answer comes at the end (loop).
- Stress hook for Dave and Gio: something is about to go wrong for them in the first 2 s (a thing flying or driving towards them, a cup at the table edge, a huge boot above them),
  shown from close by, the face freezes, the result waits. Anticipation hook: one huge absurd object or an obvious "what happens next" set-up, the fall or the answer lands at the end.
- Curiosity text: one odd quoted line on a sign or a T-shirt that needs an explanation (no brands, no real people).
- Split screen (engine to-do, not built yet): top half the thing that comes, bottom half Dave's or Gio's face reacting; own labels, not theirs.
- Big number in the first 2 s, counting up, only with a number that is checked.
- Every shot has something that moves or changes (see leerlog `REGEL EIGENAAR LEUK 2`).

## Episode 012 "2 SECONDS TO LIVE" (22 to 27 December 2026): giant-thumb gags in `episodes/012_swipe.js`

First stress hook (H1) made with real Maravista plates (PIER, CAFE, GAS, SHOW; plan written by `episodes/012_plan_gen.py`, plates via `mv_render.js`).
Reusable pieces inside the episode file: a giant 2D thumb with weight (`thumb`, shadow `thumbShade`, `hoverAt`/`hang` over a head), the flick that carries a character off screen
(`flickPos`/`drawFlick`/`carried`), a 2-second ring and DEATH n/3 marker (`ring`, `marker`, `deathUI`), a stats bar card (`stats`), ask cards the thumb flicks in (`askCard`) and
a typed comment box (`typedBox`). `timings.py` now knows the alias "jill" for "Gio" (the transcription often hears it that way). The thumb sprite is plain canvas art and can be
copied into another episode as is.

## Episode 013 "BOUGHT 1,000 SUBS" (28 December 2026): cardboard crowd and giant broom in `episodes/013_cardboard.js`

Reusable pieces inside the episode file: the cardboard cutout (`cutSprite`, `cutout` with `yaw` to turn it round on its foot, `crowdOf` + `rows` for hundreds of them), the giant 2D
`broom`, the `kiosk`, `notice` / `paperHat`, `pigeon`, one card style (`panel`, `marker`, `counter`, `zeroCard`, `typedBox`, `askCard`). `snap()` puts the camera on exactly the plate frame
that is shown, so plates at 15 fps need no blending and there is no double image. The episode sits in its own function scope, so its short names cannot clash with the engine.
A sound cue may now carry its own volume: `['whoosh', second, 0.35]` (make.py).

## Episode 015 MIDNIGHT (30 December 2026): "Dave Stopped Midnight", giant clock, hanging Dave, falling 2027 sign in `episodes/015_midnight.js`

Hook H2 (anticipation): frame 0 already shows Dave hanging on the second hand of a giant clock at 23:59:50 with the title "CAN DAVE STOP 2027?"; the clock, Dave, Gio and the sign are all placed
relative to one **clock point** in each Maravista plate (`episodes/015_plan_gen.py`: `rig()` builds a camera that orbits that point with az / dist / height / aim; `python3 episodes/015_plan_gen.py probe <shot>`
prints where key points land on screen; in the episode `rel(m, r, aw, h)` places something r to the right of and aw away from the clock point using the shot's own yaw). 9 places (MARKET, PARK, BLV, CITY,
CAFE, PALM, PIER, LUNA, SHOW), ground heights measured with VCS.groundAt are written in the plan generator. The first shot suppresses its caption on frame 0 (`this.capY = 9999` while t < 0.05 in the `SH` wrapper),
and the last shot ends on exactly the first camera so the video loops.
Reusable pieces inside the episode file: the **seven-segment LED readout** with rolling digits and a small live counter row (`d7`, `readout`, `led`, events list `EV`, `FRESH` for a second clock),
the giant **clock** (`dialDraw`, `clockBody`, `clockAt`) with a **second hand that wipes** (keyframes `WK`, `handDeg`, `handTip`) and **Dave hanging from the hand** with a pendulum swing (`daveHang`, `HANG` arms),
a **gear hatch** that jams and ejects a slice (`hatch`, `gear`, `slice`, `sparksAt`), a **textured 3D slab** drawn with affine triangles (`triTex`, `signDraw`: any canvas becomes a board that hangs, falls, tips flat and lands,
its hole cut with destination-out and a face drawn through it with `headInHole`, legs from `legsLying`, `boardShadow`), `hintSign` (small far-away prop sprite for foreshadowing), `fwShow`/`firework`, `confetti`,
`sticky` note, `factCard`, drop-in `askCard` (line arrays, no lateral slide so it never passes the safe line), `titleCard` (title in the foreground so it does not cover a face), `loopScene` (shared by the two last shots).
`timings.py` knows the alias "sixty" for "60". Caption position per shot (`capY`) is 1340 on most shots (text centre about y 1300).

## Episode 015b ASHFRONT promo (30 December 2026): "Dave made a game", the owner's own footage on a TV, in `episodes/015b_ashfront.js`

**Concept.** A promo for the owner's own Roblox game ASHFRONT (36.75 s, 1080x1920, 30 fps, 26 shots, average 1.41 s, longest 2.02 s, shotcheck 0 FAIL). Hook **H6 (weird invention, "look what I made")** with the
curiosity text `DAVE MADE\nA GAME` (title from frame 0, gone at 3 s). Dave and Gio sit on a couch in a NEW world, a night living room (`living3d` in `worlds.js`: `livingRoom`, `livingCouch`, `livingTable`,
`livingRug`, `livingTV`; 0 Maravista places), and watch the development footage on a big TV. The narrator (George) is not drawn. Gag: at the house explosion (12.55, on the word "house") Dave is blasted off the couch;
then a pillow base, stolen popcorn, a calendar card "NO DATE YET", binoculars hands, the empty seat, a drawn wooden crate with a ? and a steady golden glow, the TV fireball makes both jump. The last picture is the
first picture again (rifle on the TV, Dave nervous), so it loops. Call to action: 1 SUBSCRIBE, 2 COMMENT: I'M IN (nothing else). Code card CODE: STICKMAN, "1 FREE CRATE", "A CHANCE AT AN ULTRA-RARE ITEM" (never "you get"),
small print "Works when the game launches. Cosmetic items only.". Label "Development footage, not final gameplay" (34 px, white, dark outline, y 1412) is on in every shot. Only the word "Roblox" as text, no Roblox logo.

**TV track (the owner's footage).** `tvtrack.py` (spec in `work/015b_tv_spec.json`) cuts the owner's clips into `tv_00000.jpg ...` (854x480, 30 fps, frame = `round(t * 30)`) plus `tv_audio.wav` (the footage's real sound, level
already set) in a folder outside the repo. Render with `TV_FRAMES=/tmp/stick_tv_015b python3 make.py episodes/015b_ashfront.js` (the variable must be set on EVERY `make.py` / `--sheet` / `--thumb` call; without it the
TV shows a grey placeholder). `render.js` puts the frame of the moment into `window.TVF`; `livingTV` draws it on the projected screen as a mesh of small affine triangles (`texTri`, `texQuad`), so the TV can be
seen from any angle. `make.py` muxes `tv_audio.wav` into the mp4 (AAC 160k) only when `TV_FRAMES` is set, so older episodes render exactly as before. The raw clips and the frame folder are NOT in the repo.
**When composing, keep the native audio of the scene** (the footage sound is in the mp4; the voices, George / Dave / Gio, come from the voiceover as always, and the 6 soft cues in `out/015b_ashfront.sfx.json`, each <= 0.45).
Engine additions: `guy(..., {talk: 0..1})` opens the mouth on the spoken words (`talk(t, who)` in the episode reads the word times), `hatBack` draws Dave and Gio from behind, `episode({noCutFlash: true})` switches
the white cut flash off. Stage trick used by the episode: the couch and the TV are set pieces with a position per shot (`ARR_F` for the front shots, `ARR_B` behind the couch), so every shot is composed like a stage.

**Photosensitivity numbers (final mp4).** No flash of our own: the TV light on the actors is a constant glow, the crate glow rises once and stays (its rays turn slowly), no white cut flash. Frame-to-frame luma jumps >= 10
(0-255, whole frame, signalstats YAVG): 14 in 36.75 s, all of them hard cuts between shots; at most **2 in any 1 s window** (limit 3); largest jump 30 at the cut into the subscribe shot (33.1). The two footage explosions
(12.55 and 33.37) are single events inside the TV and cause no jump >= 10 in the whole frame.

**Weak spots (honest).** Behind-the-couch shots use flat billboards of the heads and the big couch back hides the bodies; the TV is moved between shots (stage cheat); Dave's blast flight leaves the frame in about 0.3 s;
the crate shot hides the bodies behind the crate and its small print touches the table; the label also stays on in the CTA shots where the TV is only a small part of the picture; the hook number H6 was taken from the
README list because the hook-bank document could not be read; the mp4 is 36.767 s (1103 frames) against 36.75 s planned, audio 36.733 s.

## Episode 017 TRY NOT TO LAUGH (2 January 2027): "Dave vs Gio", giant stopwatch, live timer and laugh meter in `episodes/017_trynot.js`

Hook **H7 (challenge)**: frame 0 already shows the bet (Dave frozen next to a GIANT stopwatch at 20.00, Gio behind him with a bag of gags, title `TRY NOT\nTO LAUGH` in front, chip GAG 0/3). 24 shots (35.82 s, 1080x1920, 30 fps), six NEW Maravista places, none of them used in 012 to 016: LAKE (dock: hook,
payoff, loop), HOOP (court), SURF (lifeguard beach: gag 1), SKATE (skatepark: gag 2), LODGE (lawn: gag 3), SAND (pink umbrellas). Plan written by `episodes/017_plan_gen.py` (same `rig()` / `ck` / `ry` idea as 016; ground heights LAKE 0.33, HOOP 0.08, SURF -1.11, SKATE 0.08, LODGE 0.04,
SAND -0.87; the engine camera's principal point is y = 960, so `aimH` is the height that lands in the middle of the frame; ECU = dist 3.0, fov 40, face about 720 px tall).
Reusable pieces inside the episode file: **giant stopwatch** (`stopBig`: red ring, ticks, sweeping hand, seven-segment LED window that counts; copy of 015's `d7`, new `ledStr`), **live timer pill + LAUGH METER card** with two face icons and gradient bars (`timerPill`, `meterCard`, `keyval` keyframes, `hud`),
the GAG n/3 chip plus a big marker card (`chipGag`, `marker`), props with weight and shadow (`bagProp`, `banana`, `peelFloor`, `cushion` = round red rubber pillow that squashes, `fishProp`, `gull` = seagull that flies or stands and can wear Dave's cap via `capProp`, `bench` = 3D planks with back and
front passes so actors can sit between them, `puff` = cream air-puff cloud, no words), the slip (`slipGio`: throw, step back, slide, flip, lands lying, `rot` + lowered `y`), the eye twitch overlay (`twitchEye`), `tears`, `confetti`, `winCard`, ask cards `pickCard` (three gag tiles that light up on "one, two, three"),
`typedBox`, `subCard`, `sendCard` (one card per shot), a cap-less Dave (`STYLES.daveBald`, `hat: 'none'`). Loop: the last shot ends on exactly the first camera and pose; the title fades back in over the last 0.45 s and the stopwatch is back at 20.00.
**Cover with several sizes**: `engine.js` `headline()` now knows `THUMB_TITLE` lines that start with `#` = BIG lines (as wide as 980 px allows), other lines stay small: `THUMB_TITLE=$'#TRY NOT\n#TO LAUGH\nDAVE vs GIO' python3 make.py episodes/017_trynot.js --thumb 0`. Old covers (no `#`) render as before.
`timings.py`: numbers spoken as words ("twenty", "one", "three") were already aliased; the laugh was heard as four "ha". Timer maths: 20.00 at 5.34 s ("twenty seconds"), 0.00 at 24.2 s (the DING), GAG ticks at 8.42 / 13.32 / 18.44, Dave's meter 30 percent after the seagull, 90 after the banana, Gio's 100 percent at 22.6 ("cracked").

## Trends (owner, 30 December 2026)

- **"funny cartoon"** (1.6 million searches today, +152%): put it in the description and the tags of every new Short, and in the title when it fits naturally.
- **Story format "What if your grandma secretly trained you"** (1.1 million searches, +86,000%): this is the next daily Short.
- Never write "gameplay" in a stickman title.
- Skip real attacks and wars, football, other people's series, films and trailers.
