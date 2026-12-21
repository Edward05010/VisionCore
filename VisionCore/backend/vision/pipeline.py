from .draw import draw_detections


class Pipeline:
    """Source -> Detector/Tracker -> Analytics stages -> annotated output.

    Any stage with update(detections, frame_shape) and draw(frame)
    can be plugged in (line counters now; zones, heatmaps later).
    """

    def __init__(self, source, detector, stages=None):
        self.source = source
        self.detector = detector
        self.stages = stages or []

    def run(self):
        """Generator: yields (annotated_frame, detections) for every frame."""
        with self.source:
            while True:
                frame = self.source.read()
                if frame is None:
                    break

                detections = self.detector.track(frame)

                for stage in self.stages:
                    stage.update(detections, frame.shape)

                draw_detections(frame, detections)
                for stage in self.stages:
                    stage.draw(frame)

                yield frame, detections
                