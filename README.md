<div align="center">

# HandSpark

**Copy the hand on the screen. That's the whole game.**

A one-minute hand exercise for older adults, made for dementia prevention and cognitive training. The model behind it learned to read their hands.

![React](https://img.shields.io/badge/React_18-20232A?logo=react&logoColor=61DAFB)
![YOLOv10n](https://img.shields.io/badge/YOLOv10n-in_the_browser-2F6BFF)
![ONNX Runtime Web](https://img.shields.io/badge/ONNX_Runtime-Web-005CED?logo=onnx&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Hands-FF8A73)

[한국어 README](README.ko.md)

<img src="assets/play.gif" width="840" alt="The game asks for a palm, a three, a fist and a thumbs up. Each time the hand on camera matches, it says well done and moves on">

<sub>The real app and model. Hand photos from our own dataset stand in for the webcam.</sub>

</div>

---

## In Short

Hand exercises are a familiar part of dementia prevention and cognitive training. HandSpark turns them into a game for older adults, including people with dementia, that needs only a webcam: see a hand, make the same shape, move on.

The hard part was **reading older hands**. A model trained only on public photos scored 0.99 on those photos but **0.43** on photos we collected ourselves, many of them of older adults' hands. After training on our own photos it reached **0.87**.

<img src="assets/older_hands.png" width="900" alt="Accuracy on our photos rises from 0.43 to 0.75 to 0.87. Below, five hand photos that the first model missed or misread and the second one found">

<sub>All scores are mAP50 on the same 78 held-out photos. The five photos were picked to show the difference.</sub>

## The Game

| Home | Pick a level | Result |
|---|---|---|
| <img src="assets/home.png" alt="Home screen with a smiling older woman holding up an open hand"> | <img src="assets/levels.png" alt="Three levels: one hand basics, one hand advanced, two hands"> | <img src="assets/result.png" alt="Result screen: four of five hands correct, with the time for each"> |

1. Pick a level. The clock starts only after the camera and model are ready and a 3, 2, 1 count.
2. Copy the drawn hand. You have 10 seconds for each of five hands.
3. When it matches, the game moves on by itself.
4. See which hands you got and how fast.

| Level | Hands |
|---|---|
| 1. One hand, basics | Palm, fist, thumbs up, three |
| 2. One hand, harder | OK, rock, call, three with the thumb |
| 3. Two hands | Two different shapes at once, such as palm + fist |

**Made for older players:** large text, one thing to do per screen, a drawing for every shape, no scolding when time runs out, plain help when the camera is blocked, and today's date on the first screen.

## How It Works

```mermaid
flowchart LR
    A["Webcam"] --> B["YOLOv10n<br/>which hand shape?"]
    A --> C["MediaPipe<br/>where are the joints?"]
    B --> D{"Same as<br/>the picture?"}
    D -- yes --> E["Next hand"]
    C --> F["Dots and lines<br/>on the video"]
```

YOLO makes the decision. MediaPipe only draws the joints, so you can see that the camera follows your hand.

Both run inside the browser. There is no server, and the video never leaves the computer.

## Training the Model

| Trained on | Tested on | mAP50 | mAP50-95 |
|---|---|---:|---:|
| HaGRID (public photos) | HaGRID | 0.992 | 0.855 |
| HaGRID | **Our photos** | 0.429 | 0.268 |
| + our photos, first 15 layers frozen | **Our photos** | 0.746 | 0.491 |
| + our photos, whole model | **Our photos** | **0.873** | **0.637** |

- **Eight shapes:** palm, fist, OK, three, thumbs up, call, rock, three with the thumb.
- **Our photos:** 398, labelled in Roboflow: 281 for training, 78 for validation, 39 for testing. Fifty of them show a ninth shape ("gun") that the game does not use.
- **In the game**, which only trusts answers above 0.45 confidence, the tuned model finds 55 of the 81 hands in those 78 photos. The first model finds 28.

## Run It

```bash
cd frontend-react
npm install
npm run dev
```

Open `http://localhost:5173` in Chrome or Edge and allow the camera. The first start downloads the model and takes a few seconds.

The camera only works on `localhost` or over HTTPS.

**Try both models.** The game starts with the HaGRID-only model. Add `&model=2` for the one tuned on our photos, and `&debug` to see what the model answers:

```text
http://localhost:5173/game?level=1&model=2&debug
```

## Files

```text
├── frontend-react/   # the game (React + Vite), with both ONNX models
├── train/            # training notebooks and the tuned weights
├── model/            # HaGRID weights and the notebook that exports to ONNX
├── datasets/         # our labelled photos and the class list
├── prepare/          # downloads HaGRID and converts it for YOLO
└── assets/           # images for this page
```

## Good to Know

- **Small test set.** 78 photos, from the same shoots as the training photos, and also used to pick the best checkpoint. New people and rooms will likely score lower.
- **"Call" differs.** In our photos it is mostly a raised little finger. In HaGRID, and in the game's drawing, the thumb is out too. This makes the first model look worse on that shape.
- **Not a medical tool.** We did not test whether the game improves memory or prevents dementia. Ten seconds per hand may also be short for some players.

## Team

| | |
|---|---|
| **Seohee An** ([seoseohee](https://github.com/seoseohee)), lead | Game and app, camera and model in the browser, integration |
| **Riwon Kim** | Data and labelling, first model (HaGRID), ONNX export, interface |
| **Hyeona Park** | Data and labelling, tuning on our photos, comparison experiments |

Team repository: [team-OSSP/Ossp](https://github.com/team-OSSP/Ossp). Released under the [MIT License](LICENSE).
