# Portfolio

My portfolio is a Pakistani truck. Scrolling walks you around it: my work is painted on one side, my projects on the other, and my contact details are at the tailgate.

Live at https://schalhasnain.vercel.app

## Run it

```bash
npm install
npm run dev
```

## Where things are

- `index.html` has all the text.
- `src/paint.js` has the brushes: flowers, birds, peacocks and borders, drawn on 2D canvases. There are no image files.
- `src/panels.js` uses the brushes to paint each face of the truck.
- `src/truck.js` and `src/world.js` build the truck and the road with three.js.
- `src/main.js` moves the camera as you scroll. Each section has one camera stop, listed in `stops`.
- `src/horn.js` plays the horn.

If the browser has no WebGL, the page shows the painted crown instead. If the visitor prefers reduced motion, the truck stands still.
