import threading
import time

import cv2

from vision.sources import VideoSource
from vision.detector import Detector
from vision.counter import LineCounter
from vision.pipeline import Pipeline

# --- settings ---
SOURCE = 0            # default: webcam
MODEL = "yolov8n.pt"
CONFIDENCE = 0.3
IMAGE_SIZE = 640
COUNT_LABELS = {"person"}
# ----------------

EMPTY_STATS = {"in": 0, "out": 0, "fps": 0.0, "detections": []}


class PipelineService:
    """Runs the vision pipeline in a background thread and shares the results."""

    def __init__(self):
        self._thread = None
        self._stop = threading.Event()
        self._lock = threading.Lock()
        self._jpeg = None
        self._stats = dict(EMPTY_STATS)
        self._error = None
        self._source = SOURCE

    @property
    def running(self):
        return self._thread is not None and self._thread.is_alive()

    def start(self):
        if self.running:
            return
        self._stop.clear()
        self._error = None
        self._thread = threading.Thread(target=self._run, daemon=True)
        self._thread.start()

    def stop(self):
        self._stop.set()
        if self._thread:
            self._thread.join(timeout=5)

    def set_source(self, source):
        """Switch to a new webcam index, file path or stream URL."""
        self.stop()
        with self._lock:
            self._jpeg = None
            self._stats = dict(EMPTY_STATS)
        self._source = source
        self.start()

    def latest_jpeg(self):
        with self._lock:
            return self._jpeg

    def stats(self):
        with self._lock:
            return {
                **self._stats,
                "running": self.running,
                "error": self._error,
                "source": str(self._source),
            }

    def _run(self):
        counter = LineCounter((0.5, 0), (0.5, 1), labels=COUNT_LABELS)
        pipeline = Pipeline(
            source=VideoSource(self._source),
            detector=Detector(MODEL, confidence=CONFIDENCE, imgsz=IMAGE_SIZE),
            stages=[counter],
        )
        frames = pipeline.run()
        last = time.time()
        try:
            for frame, detections in frames:
                if self._stop.is_set():
                    break

                ok, buf = cv2.imencode(".jpg", frame)
                if not ok:
                    continue

                now = time.time()
                fps = 1.0 / max(now - last, 1e-6)
                last = now

                with self._lock:
                    self._jpeg = buf.tobytes()
                    self._stats = {
                        "in": counter.count_in,
                        "out": counter.count_out,
                        "fps": round(fps, 1),
                        "detections": [
                            {
                                "id": d["id"],
                                "label": d["label"],
                                "confidence": round(d["confidence"], 2),
                                "box": d["box"],
                            }
                            for d in detections
                        ],
                    }
        except Exception as e:
            self._error = str(e)
        finally:
            frames.close()  # releases the camera or file