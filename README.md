# Gatekeeper HR

**An AI assistant for HR records that can never do more than the person who is logged in.**

[![Tests on every push](https://github.com/RehanAli21/secure-hr-agent/actions/workflows/ci.yml/badge.svg?event=push)](https://github.com/RehanAli21/secure-hr-agent/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
![Python 3.10+](https://img.shields.io/badge/python-3.10%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)

Employees, managers and HR staff ask about HR records, and change them, in plain language. The AI
model runs on your own computer through Ollama, so HR data is not sent to an outside AI service.

![A proposed salary change waiting for the user to click Confirm](screenshots/confirm-change.jpg)

<p align="center"><em>The assistant proposed a salary change. Nothing happens until a person clicks Confirm. (Demo data)</em></p>

## The problem

Giving an AI agent write access to company records is risky. A clever prompt, or an instruction
hidden inside a record, can trick a model into leaking or changing data.

Gatekeeper HR does not rely on the model behaving well. **The AI proposes, the API decides:** every
rule lives in a normal backend that the model cannot talk its way past.

## What it does

- **Answers questions** about leave, pay, reviews, teams and company policies.
- **Handles leave:** employees ask for it or cancel it, and managers approve or reject it, all in the chat.
- **Proposes big changes** to salaries, roles and managers, and terminations. Each one waits on a
  card until the user clicks **Confirm change**.
- **Draws charts** for questions like "average salary by department". The numbers come from the API,
  never from the AI's text.
- **Adapts to the user's role:** employee, manager, analyst, HR or admin.

| Welcome page | Analytics |
| --- | --- |
| ![The welcome page with example questions for an HR user](screenshots/welcome.jpg) | ![A bar chart of the average salary by department](screenshots/analytics.jpg) |

## How it works

```mermaid
flowchart LR
    user([User]) --> page["Chat page<br/>React + TypeScript"]
    page --> agent["Agent service<br/>FastAPI + LlamaIndex"]
    agent <--> model["Local AI model<br/>Ollama"]
    agent -->|"the user's own token"| api["CRUD API<br/>FastAPI"]
    api --> db[("PostgreSQL")]
```

1. The page sends the message to the agent service. The browser never sees an access token.
2. The agent offers the model only the tools that this user's permissions allow.
3. Every tool calls the CRUD API with the user's own token, and the API checks every request again.
4. A big change is only stored as a proposal. The API runs it after a click in the page, a step the
   model has no way to do.

## Security

| Layer | What it does |
| --- | --- |
| Permissions | Checked by the API on every request, never by the AI |
| Identity | Comes from the login. The model cannot pass a user id or a role for who is acting |
| Confirmation | Big changes expire after 5 minutes, work once, and fail if the record changed in the meantime |
| Limits | At most one change per message, plus rate limits, time limits and idempotency keys |
| Database | The agent has no database access. The API uses a limited user that cannot edit the audit log |
| Privacy | Salary, leave and rating numbers leave out groups of fewer than 5 people |

[`SECURITY.md`](SECURITY.md) lists the attacks the design must survive, the tests for each one, and
what the tests do not cover yet.

## Quality

- **Over 340 automated tests** for the API and the agent, including prompt injection attempts
- **Strict type checking** of the Python and TypeScript code
- **CI on every push:** tests, type checks, a frontend build, and a check that the Docker containers start and work together
- **A weekly evaluation** with the real AI model that checks whether it picks the right tool: 65 of 66
  checks passed in the December 2026 run

## Tech stack

| Part | Built with |
| --- | --- |
| Chat page | React, TypeScript, Vite, Recharts |
| Agent service | Python, FastAPI, LlamaIndex, Ollama (`qwen3:4b-instruct`) |
| CRUD API | Python, FastAPI, SQLAlchemy, Alembic, JWT |
| Database | PostgreSQL |
| Delivery | Docker Compose, GitHub Actions |

## Quick start

You only need [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```
git clone https://github.com/RehanAli21/secure-hr-agent.git
cd secure-hr-agent
copy .env.example .env
```

(On macOS or Linux, use `cp` instead of `copy`.)

Open `.env` and fill in the three secrets (`POSTGRES_PASSWORD`, `APP_DB_PASSWORD`, `JWT_SECRET_KEY`).
Make each one with:

```
python -c "import secrets; print(secrets.token_hex(32))"
```

Then start everything:

```
docker compose up --build
```

Open **http://localhost:8080**. The first start takes a while: it downloads the AI model (~2.5 GB)
and creates a demo company of about 550 employees.

### Demo logins

Every demo account uses the password `Password123!`. They are for local use only.

| Role | Email | Try asking |
| --- | --- | --- |
| Employee | `sara.wilson@gatekeeper.local` | How many sick days did I take this year? |
| Manager | `leila.ali@gatekeeper.local` | Who is in my team? |
| Analyst | `liam.king@gatekeeper.local` | How many sick days were taken per month this year? |
| HR | `grace.raza@gatekeeper.local` | Give Leila Ali 170000 from 1 January 2027 |

**Speed:** in Docker the model runs on the CPU, which is slow (a minute or more per answer). With an
NVIDIA card, use `docker compose -f compose.yaml -f compose.gpu.yaml up --build`.

<details>
<summary><strong>More about Docker</strong> (containers, useful commands, real use)</summary>

| Container | What it does |
| --- | --- |
| `db` | PostgreSQL |
| `backend-setup` | Runs once and stops: migrations, the API's limited database user, the demo data. The only container with the database owner's password |
| `backend` | The CRUD API, connected as the limited `gatekeeper_app` user |
| `ollama`, `ollama-pull` | The model server, and the one-time model download |
| `agent` | The AI agent service: no database settings at all |
| `frontend` | The page (nginx), which forwards `/api/...` to the agent |

Only the page (port 8080) is reachable from your browser; everything else talks on Docker's
private network. Later starts are quick, and your data stays (it lives in Docker "volumes").

```
docker compose logs -f agent      # watch one service
docker compose down               # stop (your data stays)
docker compose down -v            # stop AND delete all data, including the downloaded model
```

For real use, set `SEED_DEMO_DATA=no` in `.env` before the first start.

**Checked in CI:** on every push, GitHub builds the containers and starts them without the AI
model (`.github/docker-smoke-test.sh`): the page loads, the agent reaches the CRUD API, a demo
user can log in, and the API is connected to the database as `gatekeeper_app`. Run the same
check yourself in Git Bash with `bash .github/docker-smoke-test.sh` (it uses its own Docker
project, so it never touches your data).

</details>

<details>
<summary><strong>Run on Windows without Docker</strong></summary>

You need Python 3.10+, Node 20+, [PostgreSQL](https://www.postgresql.org/download/windows/) with
an empty database called `gatekeeper_hr` (see [`backend/README.md`](backend/README.md), step 1),
and [Ollama](https://ollama.com/download).

1. Double-click **`setup.bat`**. The first time it creates `backend\.env` and stops: fill in the
   passwords (see `backend/README.md`, step 3), then run it again. It installs everything, creates
   the tables, the API's database user and the demo company, and downloads the AI model. Run it
   again after you pull new code: every step is safe to repeat.
2. Double-click **`start.bat`**. It opens one window each for the backend, the agent and the page
   (and Ollama, if it isn't running yet), then opens http://localhost:5173. Close a window to
   stop that service. A service that is already running is left alone.

Note: everything talks to whichever Ollama answers on port 11434. If you also have Ollama
installed inside WSL (Ubuntu), it can start with WSL (for example when Docker Desktop starts) and
take that port before the Windows app: the WSL one then gets used instead, with its own model
folder. Run only one of them.

</details>

<details>
<summary><strong>Run the services by hand</strong> (for development)</summary>

Start them in this order: backend, agent (with Ollama running), then the frontend. Each folder's
README explains its setup.

</details>

## Project structure

| Folder | What it is | Port |
| --- | --- | --- |
| [`backend/`](backend/README.md) | The CRUD API: every permission check, the database, the audit log | 8000 |
| [`agent/`](agent/README.md) | The AI agent service: the local model and its narrow tools | 8001 |
| [`frontend/`](frontend/README.md) | The chat page | 5173 (8080 in Docker) |

## License

[MIT](LICENSE)
