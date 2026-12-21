import cv2


class LineCounter:
    """Counts tracked objects crossing a line.

    p1 and p2 are fractions of the frame, e.g. (0.5, 0) to (0.5, 1)
    is a vertical line down the middle.
    """

    def __init__(self, p1, p2, labels=None, min_frames=3):
        self.p1_rel = p1
        self.p2_rel = p2
        self.p1 = None                # pixel points, set on first frame
        self.p2 = None
        self.labels = labels          # e.g. {"person"}; None counts everything
        self.min_frames = min_frames  # frames on the new side before it counts
        self.last_side = {}           # track id -> confirmed side
        self.pending = {}             # track id -> (new side, frames seen there)
        self.count_in = 0
        self.count_out = 0

    def _setup(self, frame_shape):
        h, w = frame_shape[:2]
        self.p1 = (int(self.p1_rel[0] * w), int(self.p1_rel[1] * h))
        self.p2 = (int(self.p2_rel[0] * w), int(self.p2_rel[1] * h))

    def _side(self, point):
        (x1, y1), (x2, y2) = self.p1, self.p2
        px, py = point
        v = (x2 - x1) * (py - y1) - (y2 - y1) * (px - x1)
        return 1 if v > 0 else -1 if v < 0 else 0

    def update(self, detections, frame_shape):
        if self.p1 is None:
            self._setup(frame_shape)

        for d in detections:
            if d["id"] is None:
                continue
            if self.labels and d["label"] not in self.labels:
                continue

            x1, y1, x2, y2 = d["box"]
            center = ((x1 + x2) // 2, (y1 + y2) // 2)
            side = self._side(center)
            if side == 0:
                continue

            tid = d["id"]
            prev = self.last_side.get(tid)

            if prev is None:
                self.last_side[tid] = side
            elif side == prev:
                self.pending.pop(tid, None)
            else:
                pending_side, frames = self.pending.get(tid, (side, 0))
                if pending_side != side:
                    pending_side, frames = side, 0
                frames += 1
                if frames >= self.min_frames:
                    if side < prev:
                        self.count_in += 1
                    else:
                        self.count_out += 1
                    self.last_side[tid] = side
                    self.pending.pop(tid, None)
                else:
                    self.pending[tid] = (pending_side, frames)

    def draw(self, frame):
        if self.p1 is None:
            return
        cv2.line(frame, self.p1, self.p2, (0, 0, 255), 3)
        cv2.putText(frame, f"IN: {self.count_in}  OUT: {self.count_out}",
                    (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 2)