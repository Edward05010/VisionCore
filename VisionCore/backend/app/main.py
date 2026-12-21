import time
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from .service import PipelineService

service = PipelineService()


@asynccontextmanager
async def lifespan(app: FastAPI):
    service.start()   # start the camera when the server starts
    yield
    service.stop()    # release the camera when it stops


app = FastAPI(title="VisionCore", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class SourceRequest(BaseModel):
    source: str


@app.get("/")
def root():
    return {"name": "VisionCore", "video": "/video", "stats": "/stats", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok", "running": service.running}


@app.get("/stats")
def stats():
    return service.stats()


@app.post("/start")
def start():
    service.start()
    return {"running": service.running}


@app.post("/stop")
def stop():
    service.stop()
    return {"running": service.running}


@app.post("/source")
def set_source(req: SourceRequest):
    value = req.source.strip().strip('"')
    if value.isdigit():
        value = int(value)          # "0" -> webcam index 0
    service.set_source(value)
    return {"source": str(value), "running": service.running}


@app.get("/video")
def video():
    def frames():
        while True:
            jpeg = service.latest_jpeg()
            if jpeg is None:
                time.sleep(0.05)
                continue
            yield (b"--frame\r\nContent-Type: image/jpeg\r\n\r\n" + jpeg + b"\r\n")
            time.sleep(0.03)

    return StreamingResponse(
        frames(), media_type="multipart/x-mixed-replace; boundary=frame"
    )