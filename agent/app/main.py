# The agent service: the AI assistant that sits between the chat UI and the CRUD API.
#
#   Chat UI (React)  -->  agent service (this)  -->  CRUD API  -->  database
#
# The AI proposes, the API decides: this service never touches the database.
# It has login, logout, "who am I?" and the chat itself (POST /chat).

from contextlib import asynccontextmanager
from threading import Thread
from typing import AsyncGenerator

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app import crud_api, llm
from app.routers import actions, auth, chat


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """FastAPI runs this when the service starts (before "yield") and stops (after it)."""
    # Loading the model can take a minute, so do it now and not during the first question.
    # In a separate thread: the service answers right away, and people can already log in.
    # daemon=True: if the service stops, it does not wait for the loading to finish.
    Thread(target=llm.load_model, daemon=True).start()
    yield


app = FastAPI(title="Gatekeeper HR Agent", lifespan=lifespan)

app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(actions.router)


@app.exception_handler(crud_api.CrudApiError)
def crud_api_error(request: Request, error: crud_api.CrudApiError) -> JSONResponse:
    """When the CRUD API says no, pass its answer on unchanged (same status code, same message)."""
    return JSONResponse(status_code=error.status_code, content={"detail": error.detail})


@app.get("/health")
def health():
    """Is this service running, and can it reach the CRUD API?"""
    if crud_api.is_crud_api_up():
        return {"status": "ok", "crud_api": "ok"}
    return {"status": "ok", "crud_api": "unreachable"}
