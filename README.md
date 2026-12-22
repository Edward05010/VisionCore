# VisionCore

**A modular real-time computer vision platform built for developers.**
Build once. See everything.

![VisionCore dashboard](docs/dashboard.png)

## Why it exists

Computer vision has advanced quickly, but building apps around it is still repetitive. Every project starts by connecting a camera, running detection, tracking objects, counting events and exposing an API. VisionCore puts those steps in one modular pipeline, so each capability is a piece you can add or swap without redesigning the rest.

```
Video source -> Detection -> Tracking -> Analytics -> Output
```

## What works today (v1)

- **Detection:** YOLOv8 finds objects in every frame (80 everyday object types).
- **Tracking:** ByteTrack gives each object an ID that follows it across frames.
- **Counting:** a line across the frame counts people crossing in each direction (IN / OUT).
- **Sources:** webcam, video file or RTSP stream, switchable while it runs.
- **API:** FastAPI backend with a live video stream and JSON stats.
- **Dashboard:** React app with live video, counters, people in frame, a detections table, an event log, system status and source controls. It works on phones, with controls at the bottom of the screen, and supports keyboard use.

## Quick start

You need [Python 3.12](https://www.python.org/downloads/) and [Node.js (LTS)](https://nodejs.org/).

**1. Get the code**

```bash
git clone https://github.com/Edward05010/VisionCore.git
cd VisionCore
```

**2. Start the backend** (first terminal)

```bash
cd VisionCore/backend
python -m venv .venv
.venv\Scripts\activate        # Windows. On macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app
```

The install is large because it includes PyTorch, so allow a few minutes. On first run, the YOLO model (about 6 MB) downloads automatically. Wait for `Application startup complete`.

**3. Start the dashboard** (second terminal, from the repository folder)

```bash
cd VisionCore/frontend
npm install
npm run dev
```

**4. Open it**

Go to **http://localhost:5173**. Use `localhost`, not `127.0.0.1`.

To stop, close the browser tab first, then press `Ctrl+C` in both terminals.

To test the vision pipeline without the dashboard, run `python run_webcam.py` in the backend folder and press `q` to quit.

## Using the dashboard

- **Start camera / Stop** turns the pipeline on and off.
- **Webcam** switches to your camera.
- **Video file or stream:** paste a file path (for example `C:\Videos\walk.mp4`) or an `rtsp://` address and press Enter.
- **In / Out** counts people crossing the line in the middle of the frame. Counts reset when you change source.
- **Events** lists line crossings, starts, stops and errors. It only covers the current browser session.
- **System** shows backend status, pipeline state, source, frame rate and time since the last update.

## API

| Endpoint | What it does |
|---|---|
| `GET /video` | Live annotated video stream (MJPEG) |
| `GET /stats` | Counts, FPS, source, errors and current detections as JSON |
| `POST /start`, `POST /stop` | Start or stop the pipeline |
| `POST /source` | Switch the video source: `{"source": "0"}` or a path or URL |
| `GET /health` | Simple health check |
| `GET /docs` | Interactive API docs |

## Configuration

Settings are at the top of `VisionCore/backend/app/service.py`: `SOURCE`, `MODEL`, `CONFIDENCE`, `IMAGE_SIZE` and `COUNT_LABELS`. Tracker settings are in `VisionCore/backend/bytetrack_custom.yaml`. The counting line is created in `service.py` as fractions of the frame, so it works at any video size.

## Project structure

```
VisionCore/
  VisionCore/
    backend/
      app/                 FastAPI routes (main.py) and background service (service.py)
      vision/              pipeline: sources, detector, counter, draw, pipeline
      bytetrack_custom.yaml
      requirements.txt
      run_webcam.py        run the pipeline in a window, no server
    frontend/
      src/                 React dashboard: components, hooks, lib
  docs/                    screenshots
```

The `vision/` package has no web dependencies. Any stage with `update(detections, frame_shape)` and `draw(frame)` can be added to the pipeline.

## Known limits

- **Speed:** about 10 FPS on a laptop without a dedicated GPU. A GPU is much faster. The detector is swappable, so larger models can be used there.
- **Objects:** it only knows the 80 standard COCO object types. Anything else gets matched to the closest known one.
- **Distance:** people far from the camera are detected less reliably. Raising `IMAGE_SIZE` helps, at the cost of speed.
- **One pipeline at a time.** The counting line is fixed at the center of the frame.
- **Fonts:** the dashboard loads the Geist font from Google Fonts and falls back to system fonts offline.

## Roadmap

Zone detection, heatmaps, OCR, face recognition, pose estimation, gesture recognition, custom model integration, Python SDK, Docker, cloud deployment and performance benchmarking.

## License

VisionCore uses [Ultralytics YOLO](https://github.com/ultralytics/ultralytics), which is released under AGPL-3.0. VisionCore's own license is still being decided and will be compatible with that. Until a `LICENSE` file is added to this repository, no permission to reuse the code is granted.

## Built with

Ultralytics YOLOv8, ByteTrack, OpenCV, FastAPI, React, Vite and Tailwind CSS.