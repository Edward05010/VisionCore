from pathlib import Path
from ultralytics import YOLO

# bytetrack_custom.yaml sits in the backend folder, one level above vision/
TRACKER_CONFIG = str(Path(__file__).resolve().parent.parent / "bytetrack_custom.yaml")


class Detector:
    """Finds and tracks objects in a frame using YOLO."""

    def __init__(self, model_path="yolov8n.pt", confidence=0.3, imgsz=640):
        self.model = YOLO(model_path)
        self.confidence = confidence
        self.imgsz = imgsz

    def _parse(self, results):
        detections = []
        for box in results.boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0])
            detections.append({
                "box": (x1, y1, x2, y2),
                "label": self.model.names[int(box.cls[0])],
                "confidence": float(box.conf[0]),
                # id is None until the tracker has locked on
                "id": int(box.id[0]) if box.id is not None else None,
            })
        return detections

    def detect(self, frame):
        """Detection only, no IDs."""
        results = self.model(
            frame, conf=self.confidence, imgsz=self.imgsz, verbose=False
        )[0]
        return self._parse(results)

    def track(self, frame):
        """Detection plus a persistent ID for each object."""
        results = self.model.track(
            frame,
            conf=self.confidence,
            imgsz=self.imgsz,
            persist=True,
            tracker=TRACKER_CONFIG,
            verbose=False,
        )[0]
        return self._parse(results)