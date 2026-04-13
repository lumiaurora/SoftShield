PYTHON ?= python3
VENV ?= .venv
PIP := $(VENV)/bin/pip
UVICORN := $(VENV)/bin/uvicorn

.PHONY: setup backend-install frontend-install dev-backend dev-frontend ci-backend ci-frontend ci

setup: backend-install frontend-install

backend-install:
	$(PYTHON) -m venv $(VENV)
	$(PIP) install -r requirements.txt

frontend-install:
	cd frontend && npm install

dev-backend:
	$(UVICORN) backend.app.main:app --reload

dev-frontend:
	cd frontend && npm run dev

ci-backend:
	$(PYTHON) -m compileall backend

ci-frontend:
	cd frontend && npm run build

ci: ci-backend ci-frontend
