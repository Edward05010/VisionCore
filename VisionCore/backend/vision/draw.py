import cv2


def draw_detections(frame, detections):
    """Draws boxes, IDs and labels on the frame."""
    for d in detections:
        x1, y1, x2, y2 = d["box"]
        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
        id_text = f'#{d["id"]} ' if d["id"] is not None else ""
        text = f'{id_text}{d["label"]} {d["confidence"]:.2f}'
        cv2.putText(frame, text, (x1, y1 - 8),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
    return frame