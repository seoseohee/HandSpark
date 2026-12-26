# HandSpark web app

The React (Vite) app of [HandSpark](../README.md).

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # static files in dist/
```

The camera only works on `localhost` or over HTTPS. MediaPipe and the ONNX runtime are loaded from a CDN, so the first start needs the internet.

| Address | What it does |
|---|---|
| `/game?level=1` | Starts a level directly (1, 2 or 3) |
| `/game?level=1&model=2` | Uses the model tuned on our own photos |
| `/game?level=1&debug` | Shows the model and its raw answers in the corner |

| File | What it does |
|---|---|
| `src/pages/` | Home, level, game and result screens |
| `src/components/Hand.jsx` | Draws the eight hand shapes and moves between them |
| `src/components/Elder.jsx` | The older woman on the home screen |
| `src/components/Layout.jsx` | Header, menu and the how-to-play window |
| `src/data/missions.js` | Hand names, instructions and levels |
| `src/hooks/useMediaPipeHands.js` | Webcam and hand joints |
| `src/lib/yolo.js` | Runs the gesture model in the browser |
| `src/lib/gestures.js` | Compares what was seen with what was asked |
| `src/index.css` | All colours and styles |
