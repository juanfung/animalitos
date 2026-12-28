# Animalitos

A small family web app for practicing Spanish with animals. Prototype 0.1.

Plain HTML, CSS and JavaScript, no build step. Progress and voice recordings stay on the device.

## A round

1. **Meet:** a big animal, its name and its sound.
2. **Fact:** one short fact.
3. **Find:** "¿Dónde está la cola?" Tap the animal.
4. **Sticker:** it goes in the shared sticker book. Every 2 stickers open a new animal.
5. **Off-screen mission:** something to do or say away from the screen. A parent gives a star when it's done.

## Parent area

Press and hold the ⚙️ for 2 seconds.

- **Grabar:** record each line in your own voice. Lines without a recording use the phone's Spanish voice. Back up recordings to a file and load them on another phone.
- **Estrellas:** give a star for an off-screen mission.
- **Ajustes:** words on screen, turn-taking avatars, voice and speed, a usage summary and CSV log.

## Run locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000 in Chrome.

## Install on Android

Open the GitHub Pages address in Chrome, then menu ⋮ > **Add to home screen** or **Install app**.

## Files

- `content.js`: the animals and every line.
- `app.js`, `style.css`, `index.html`: the app.
- `sw.js`: offline cache. Bump `VERSION` after changing files.
