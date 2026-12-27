# Apex Horizon

**An open-road arcade racing game for Windows and Mac, in the spirit of the late-90s classics.** Drive 13 lifelike places, from a snowbound alpine pass to a city in the rain, against rivals who choose their own lines. It is written in JavaScript with [three.js](https://threejs.org), WebGL and [Electron](https://www.electronjs.org), with no game engine.

> **Based on [LIBRACE](https://github.com/itsmesherry/librace) by itsmesherry,** who made the original game with its cars, roads, scenery and music. This is a separate, modified version by Reza Saffari and is not affiliated with the original project. [See what has changed](#what-has-changed).

[Features](#features) · [Play](#play) · [Controls](#controls) · [How it works](#how-it-works) · [What has changed](#what-has-changed) · [Roadmap](ROADMAP.md) · [Contributing](CONTRIBUTING.md) · [Credits](CREDITS.md) · [Licence](#licence)

<img src="docs/clip.webp" width="100%" alt="Racing on the salt flats, over the city bridge at night, round a bend in the snow and over a jump in the redwoods">

## Features

### Racing

- **A career** of 11 chapters and 61 events: races, knockouts, duels, time trials, style runs, hunts, speed gates and points cups.
- **Rivals who drive.** They follow a racing line, brake for corners, cover your passes, use your slipstream and make mistakes.
- **Seven invented cars,** each with its own handling, upgrades and paint. Two are electric: one gear, a silent start, and speed that comes back as boost when they brake.
- **Rewind.** Hold a key to undo a mistake, three times a race.
- **A ghost of your best run** that repeats all of it: slides, nitro, braking, jumps and crashes.
- **Replays filmed like television,** with trackside cameras, slow motion and a photo mode.

### The world

- **13 places, each also driven in reverse:** coast, alpine pass, wet city, desert, redwood forest, salt flats, viaducts, sea cliffs and a stadium circuit, most in several kinds of light and weather.
- **Light that behaves.** Wet roads mirror what is around them, shadows come from each car's real shape, and headlights, brake lights and street lamps light the road.
- **Land shaped by nature.** Simulated rivers carve the mountains, snow lies only where it could settle, and the grass leans as you pass.
- **People.** Crowds at the start and finish, umbrellas in the rain, and a downtown with shops, street trees and trains overhead.
- **A driver's seat** with working dials, a live map and a wiper that clears the rain.
- **Sound made as you play:** the engines, tyres and music are all synthesised live.

| ![Kestrel Pass in snow](docs/snow.jpg) | ![The Corniche in the afternoon](docs/corniche.jpg) |
|---|---|
| ![Harbor Loop at the blue hour](docs/city.jpg) | ![Redstone Mesa](docs/mesa.jpg) |
| ![Timberline](docs/timber.jpg) | ![The grid at Meridian Ring](docs/ring.jpg) |
| ![The city at night from the driver's seat](docs/seat.jpg) | |

## Play

**On Windows 10 or 11 (64-bit),** download the installer from the [latest release](https://github.com/ResSaf/ApexHorizon/releases/latest) and open it. Windows warns that it does not know the publisher: choose *More info*, then *Run anyway*. The game then finds new versions by itself and shows them in the start menu.

**From the source,** on Windows or a Mac, you need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/ResSaf/ApexHorizon.git
cd ApexHorizon
npm install
npm start
```

**Mac:** `npm run install-app` builds a standalone app and puts it in your Applications folder.

**Windows:** `npm run build-windows` builds one installer file, `dist/Apex-Horizon-Windows-Setup.exe`. It runs on Linux and needs [NSIS](https://nsis.sourceforge.io).

The game is tuned to hold 60 frames a second, full screen, on an M1 MacBook Air, and lowers its own resolution a little when a scene gets heavy.

## Controls

| | Keyboard | Gamepad |
|---|---|---|
| Accelerate, brake | ↑ ↓ or W S | RT, LT |
| Steer | ← → or A D | Left stick |
| Nitro | Shift | X |
| Handbrake | Space | A |
| Change camera | C | Y |
| Look back | B | B |
| Rewind | Hold Z | Hold D-pad left |
| Horn | H | LS |
| Back on the road | R | View |
| Manual gears, then down and up | T, then Q E | LB RB |
| Music | M | |
| Pause | Esc | Menu |
| Full screen on Windows | F11 or Alt+Enter | |

PlayStation and Nintendo pads work the same way, and the game shows the names of their buttons.

**On a touch screen** the controls appear at the first touch. Turn the phone or tablet like a wheel to steer. Gas and nitro are under the right thumb, brake and drift under the left, and a thumb can roll from one to the next. Under Settings you can steer with a thumb or with two buttons instead.

Traffic can be one-way, two-way or off, and there is optional help with braking.

## How it works

There is no bundler: the game is plain JavaScript modules that Electron loads as they are.

- **The physics know nothing about graphics,** so the tests can race simulated drivers from the command line.
- **The art is code.** Python scripts model the cars, buildings and cliffs in Blender. A small C program makes the mountains by raining on them until rivers have cut their valleys.
- **The smoke is a film** of a real fluid simulation, relit live by the sun, street lamps and headlights.
- **The garage is lit by path tracing** in Blender, then baked, while the car in it is lit live.
- **The music and engines** are Web Audio, played note by note.

[CONTRIBUTING.md](CONTRIBUTING.md) has a map of the code and explains how to change the art.

## What has changed

Changes made by Reza Saffari, starting on 26 December 2026:

- The logo, on the screens, over the start line and in neon on the garage wall.
- A Windows version in one installer file, with full screen keys and the faster graphics chip chosen on laptops.
- A version for the browser, on computers, phones and tablets. The start menu comes first and each road is fetched when it is needed.
- Choosing a road in the menu takes no time: a photograph shows it, and the road is built when it is driven.
- A higher camera behind the car, a clear view over the bonnet, and a sign with the distance where a crest hides a slower car in your lane.
- Two electric cars from [Avanti!](https://github.com/ResSaf/avanti), the open PETREL E2 and the four-door FULMAR E4. They start on their rear motor alone. The third level of the motors wakes the front one and gives four-wheel drive, the fifth gives everything they have. Better brakes also charge more boost.
- Progress on all devices, if you ask for it under Settings: one code of 12 signs brings career, cars, money and records to the browser, the phone and the computer. No account and no e-mail. The server keeps the progress and a hash of the code, nothing else, and you can delete it.
- Phones and tablets always show the game lying down, also when the rotation is locked.
- A nitro bottle under the revs and the speed: white is what just came in, blue is burning, and it says when it is full.
- Steering by tilting the phone or tablet, touch controls, and gamepads by any maker shown with their own button names. A race pauses if the gamepad loses contact.
- Updates: the start menu shows when there is a newer version. On Windows one press fetches and installs it.
- Open fonts, Barlow Condensed and Nunito Sans, where the Mac fonts are missing.

## Contributing

Pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md). Problems with the original game belong in [its own repository](https://github.com/itsmesherry/librace).

## Licence

- **Code: [GPL-3.0](LICENSE).** Everything that isn't listed below, so the roads, the music and the Blender scripts too. Use it, change it and share it. If you pass on a copy, its source has to come with it, under the same licence.
- **Art: [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).** The finished cars, scenery, textures and pictures in `models/` and `docs/`, and the app icon. Share and adapt them for anything non-commercial, and credit itsmesherry with a link to [the original game](https://github.com/itsmesherry/librace).
- **The two electric cars: MIT.** `models/petrel.glb` and `models/fulmar.glb`, made from cars in Avanti!. [CREDITS.md](CREDITS.md) has the licence text.
- **Photo scans and skies: CC0,** from [Poly Haven](https://polyhaven.com), so do what you like with the originals. [CREDITS.md](CREDITS.md) lists them.
- **Fonts: SIL Open Font License 1.1.** Barlow Condensed and Nunito Sans.

The names and logos of Apex Horizon are not part of these licences. If you publish your own version, please give it another name.
