from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.core.config import settings
from backend.app.core.database import init_db
from backend.app.routes import lists, logs, simulation, summary
from backend.app.services.traffic_simulator import TrafficSimulatorService


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    simulator = TrafficSimulatorService()
    await simulator.ensure_runner()
    app.state.traffic_simulator = simulator
    yield
    await simulator.shutdown()


app = FastAPI(
    title="SoftShield",
    version="0.1.0",
    description="Educational traffic defense simulator and dashboard backend.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(summary.router, prefix=settings.api_prefix)
app.include_router(logs.router, prefix=settings.api_prefix)
app.include_router(lists.router, prefix=settings.api_prefix)
app.include_router(simulation.router, prefix=settings.api_prefix)


@app.get("/")
def root() -> dict[str, str]:
    return {
        "name": "SoftShield",
        "subtitle": "cute traffic defense simulator",
        "docs": "/docs",
    }
