import cv2


class VideoSource:
    """Reads frames from a webcam index, a video file path, or an RTSP URL."""

    def __init__(self, source=0):
        self.source = source
        self.cap = None

    def open(self):
        self.cap = cv2.VideoCapture(self.source)
        if not self.cap.isOpened():
            raise RuntimeError(f"Could not open video source: {self.source}")

    def read(self):
        """Returns the next frame, or None if the stream ended."""
        ok, frame = self.cap.read()
        return frame if ok else None

    def release(self):
        if self.cap:
            self.cap.release()

    def __enter__(self):
        self.open()
        return self

    def __exit__(self, *args):
        self.release()