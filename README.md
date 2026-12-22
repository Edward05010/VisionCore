# VisionCore

**A modular real-time computer vision platform built for developers.**
Build once. See everything.

![VisionCore dashboard](docs/dashboard.png)

---

## Problem Statement

Computer vision has advanced rapidly, but building applications around it is still repetitive. Every new project starts from scratch: connecting camera streams, running object detection, tracking objects, counting events, exposing APIs, and managing models.

Most existing projects are single-purpose demos rather than reusable systems that developers can extend. VisionCore provides one modular platform where common vision capabilities share a single architecture.

## Vision

VisionCore is not an object detection project. It is a platform built from independent modules connected by a common processing pipeline, so new capabilities can be added without redesigning the system.

```
Video Source -> Detection -> Tracking -> Analytics -> Output
```

---

## What works today (v1)

- Real-time object detection (YOLOv8)
- Multi-object tracking with persistent IDs (ByteTrack)
- Live line-crossing counter (IN / OUT)
- Multiple video sources: webcam, video file, RTSP stream
- REST API (FastAPI) with a live MJPEG video stream
- React dashboard: live video, counts, FPS, detection list, source switching

## Tech stack

- **Backend:** Python, FastAPI
- **Computer vision:** OpenCV, Ultralytics YOLO, ByteTrack
- **Frontend:** React, Vite, Tailwind CSS

---

## How to run

You need [Python 3.10+](https://www.python.org/downloads/) and [Node.js (LTS)](https://nodejs.org/).

### 1. Get the code

```bash
git clone https://github.com/Edward05010/VisionCore.git
cd VisionCore
```

### 2. Backend (Terminal 1)

```bash
cd VisionCore/backend
python -m venv .venv
.venv\Scripts\activate          # Windows (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
uvicorn app.main:app
```

Wait for `Application startup complete`. The first run downloads the YOLO model automatically.

### 3. Frontend (Terminal 2)

```bash
cd VisionCore/frontend
npm install
npm run dev
```

### 4. Open the dashboard

Go to **http://localhost:5173** (use `localhost`, not `127.0.0.1`).

To stop, close the browser tab first, then press `Ctrl+C` in both terminals.

---

## Using the dashboard

- **Start / Stop** turns the video pipeline on and off.
- **Use webcam** switches to your camera.
- **Source box**: paste a video file path (for example `C:\Videos\walk.mp4`) or an RTSP URL, then click **Use**.
- IN / OUT counts people crossing the red line in the middle of the frame.

## API endpoints

| Endpoint | What it does |
|---|---|
| `GET /video` | Live annotated video stream |
| `GET /stats` | Counts, FPS and current detections as JSON |
| `POST /start`, `POST /stop` | Start or stop the pipeline |
| `POST /source` | Switch video source |
| `GET /docs` | Interactive API docs |

## Project structure

```
VisionCore/
  backend/
    app/        FastAPI server (API + background service)
    vision/     Core pipeline: sources, detector, counter, draw, pipeline
  frontend/     React dashboard
  docs/         Screenshots
```

The `vision/` package has no web dependencies. Any stage with `update(detections, frame_shape)` and `draw(frame)` can be added to the pipeline.

## Configuration

Settings live at the top of `backend/app/service.py`: `MODEL`, `CONFIDENCE`, `IMAGE_SIZE` and `COUNT_LABELS`. Tracker settings are in `backend/bytetrack_custom.yaml`.

## Performance note

On a CPU-only laptop, the nano model runs at about 10 FPS. It will run much faster on a machine with an NVIDIA GPU, and the detector is swappable, so larger models can be used there.

---

## Roadmap

Zone detection, heatmaps, OCR, face recognition, pose estimation, gesture recognition, custom model integration, Python SDK, Docker, cloud deployment, and performance benchmarking.

## Status

In active development. v1 is complete and working.

## License

Not yet decided. Ultralytics YOLO is licensed under AGPL-3.0, which affects which license VisionCore can use.
