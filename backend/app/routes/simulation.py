from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.schemas.simulation import (
    SimulationModePayload,
    SimulationStateRead,
)
from backend.app.services.traffic_simulator import TrafficSimulatorService


router = APIRouter(tags=["simulation"])


def get_simulator(request: Request) -> TrafficSimulatorService:
    return request.app.state.traffic_simulator


@router.get("/simulation", response_model=SimulationStateRead)
def get_simulation_status(
    simulator: TrafficSimulatorService = Depends(get_simulator),
    db: Session = Depends(get_db),
) -> SimulationStateRead:
    return simulator.get_status(db)


@router.post("/simulation/start", response_model=SimulationStateRead)
def start_simulation(
    simulator: TrafficSimulatorService = Depends(get_simulator),
    db: Session = Depends(get_db),
) -> SimulationStateRead:
    state = simulator.start(db)
    db.commit()
    db.refresh(state)
    return state


@router.post("/simulation/stop", response_model=SimulationStateRead)
def stop_simulation(
    simulator: TrafficSimulatorService = Depends(get_simulator),
    db: Session = Depends(get_db),
) -> SimulationStateRead:
    state = simulator.stop(db)
    db.commit()
    db.refresh(state)
    return state


@router.post("/simulation/mode", response_model=SimulationStateRead)
def update_simulation_mode(
    payload: SimulationModePayload,
    simulator: TrafficSimulatorService = Depends(get_simulator),
    db: Session = Depends(get_db),
) -> SimulationStateRead:
    state = simulator.set_mode(db, payload.mode)
    db.commit()
    db.refresh(state)
    return state
