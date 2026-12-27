# Contributing to Apex Horizon

Thanks for your interest. Pull requests are welcome, and a small one is also the way to raise a question, an idea or a bug.

## Report a bug

Open a pull request or a comment that says:

- what you did, what happened and what you expected,
- the road, the weather and the car you were driving,
- your computer and its version of Windows or macOS.

A screenshot helps. For a crash or a glitch that is hard to describe, start the game with `npm start -- --recorder`. It writes a log and pictures to `~/Library/Logs/Apex Horizon/`, which you can attach.

## Set it up

You need Windows or a Mac, and [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm start
npm test
```

`npm test` races simulated drivers to check the physics, career, ghosts, replays and rivals. It takes about half a minute and works without `npm install`.

## Send a change

1. Fork the repo and make a branch. Keep each pull request to one change.
2. Run `npm test`.
3. If your change can be seen, add a picture from before and one from after.
4. Open the pull request and say why the change is worth making.

For anything big, open a draft pull request first, so that you don't spend a weekend on something that won't fit.

Your work stays yours. By sending it, you agree to share it under the [project's licences](README.md#licence).

## House rules

- **Original work only.** No real car makes, badges or circuits, and no models or sounds taken from other games. Photo scans must be CC0 and listed in [CREDITS.md](CREDITS.md).
- **60 frames a second,** full screen, on an M1 MacBook Air. Say what your change costs.
- **No new dependencies and no build step** without talking about it first.
- **Match the file you are in.** The code is compact. In a line that holds several statements, write comments as `/* this */`, because `//` would switch off the rest of the line. The tests check for that.

## Where things live

| File | Job |
|---|---|
| `src/game.js` | Ties everything together, frame by frame |
| `src/sim.js` | Roads and driving physics, with no graphics |
| `src/rivals.js` | The racing line and the rival drivers |
| `src/career.js` | Events, prizes, medals and upgrades |
| `src/world.js`, `src/circuit.js` | Scenery, light and weather |
| `src/grass.js`, `src/people.js` | Roadside grass, and the people who came to watch |
| `src/cars.js` | Car paint, glass and interiors |
| `src/shade.js`, `src/smoke.js` | Shadows, headlights and tyre smoke |
| `src/post.js` | Motion blur, bloom and colour |
| `src/garage.js` | The underground garage behind the menus |
| `src/ghost.js`, `src/rewind.js` | Your best run on tape, and running the last seconds backwards |
| `src/replay.js` | The race on tape, and the director who films it |
| `src/audio.js` | Engines, tyres and music |
| `main.js`, `preload.cjs`, `update.js` | The window, and finding and fetching new versions |
| `win/`, `.github/workflows/release.yml` | The Windows installer, and publishing a version |
| `src/touch.js`, `src/tilt.js`, `src/pads.js` | Touch controls, steering by tilt, and telling gamepads apart |
| `src/progress.js`, `src/cloud.js` | How the progress of two devices becomes one, and when it is sent |
| `server/` | The small server behind it, on Cloudflare (`wrangler.jsonc`) |
| `src/bench.js` | `?test` in the address: measures on the device at hand what a frame costs, one thing left out at a time |
| `src/view.js` | Keeps the picture lying down, and knows its size and where a finger is in it |
| `src/assets.js` | Fetches models and pictures, on the web only when a road needs them |
| `tools/web.js` | Builds the browser version in `dist-web`: `node tools/web.js` |
| `tools/car.mjs` | Turns a car from Avanti! into a model for this game: the two electric cars |
| `tools/views.mjs` | Takes the photographs of the roads that the menu shows, in `models/views`. Run it again when a road has changed |
| `tools/phone.py` | Makes the pictures for phones in `models/phone`. Run it again when a picture has changed |
| `src/menu.js`, `src/hud.js` | Menus and the race display |
| `test.js`, `test/` | The simulated races |

## Change the art

The cars, buildings and cliffs are Python scripts in `blender/`, baked with Blender 5 into `models/`. The mountains come from `blender/ranges.c`, and the onlookers from `blender/people.c`. The results are committed, so you only need Blender or a C compiler to change them. The opening lines of each file say how to run it.

## About the older history

The first 28 commits were imported from saved versions of the game, each dated when it was saved. The baked art arrived at the end of that import, so those commits show how the code grew but will not run by themselves.
