# Contributing to SoftShield

Thanks for your interest in contributing to SoftShield.

We want this repo to be easy to join, easy to run locally, and easy to improve in small steps. The current codebase is an MVP dashboard and simulator, with a longer-term roadmap toward a real reverse proxy and website protection platform.

## Ways To Contribute

- fix bugs
- improve UI polish and accessibility
- improve simulator realism
- improve API structure and validation
- add tests and benchmarks
- improve documentation
- help shape the future reverse-proxy and Rust migration plan

## Local Setup

### Backend

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn backend.app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Suggested Workflow

1. Open or comment on an issue before large changes.
2. Keep pull requests focused and reviewable.
3. Include screenshots for UI changes when possible.
4. Update docs when behavior or developer workflow changes.
5. Run the relevant checks before opening a PR.

## Checks

Backend:

```bash
python3 -m compileall backend
```

Frontend:

```bash
cd frontend
npm run build
```

## Project Principles

- prefer clarity over cleverness
- keep setup simple for contributors
- avoid fake production claims
- document roadmap ideas separately from implemented features
- preserve extensibility for the future real protection proxy

## Pull Requests

Please include:

- what changed
- why it changed
- how you tested it
- screenshots for dashboard changes when relevant

## Community Expectations

By participating in this project, you agree to follow the code of conduct in [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
