import cv2
from vision.sources import VideoSource
from vision.detector import Detector
from vision.counter import LineCounter
from vision.pipeline import Pipeline

# --- settings you can tweak ---
SOURCE = 0            # 0 = webcam, or a path like "video.mp4"
MODEL = "yolov8n.pt"
CONFIDENCE = 0.3
IMAGE_SIZE = 640
COUNT_LABELS = {"person"}
# ------------------------------

pipeline = Pipeline(
    source=VideoSource(SOURCE),
    detector=Detector(MODEL, confidence=CONFIDENCE, imgsz=IMAGE_SIZE),
    stages=[LineCounter((0.5, 0), (0.5, 1), labels=COUNT_LABELS)],
)

for frame, detections in pipeline.run():
    cv2.imshow("VisionCore", frame)
    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cv2.destroyAllWindows()
