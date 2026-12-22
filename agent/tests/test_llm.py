# Tests for the AI model wrapper (app/llm.py): loading the model at the start, and its two errors
# ("too slow" and "not there"). None of them needs the real Ollama.

import socket
from threading import Event

import ollama
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from llama_index.core.base.llms.types import ChatMessage
from llama_index.llms.ollama import Ollama  # pyright: ignore[reportMissingTypeStubs] (see app/llm.py)

from app import llm
from app.main import app


def test_a_model_that_is_too_slow_gives_504_and_says_try_again(monkeypatch: pytest.MonkeyPatch) -> None:
    # A server that accepts the connection but never answers, like Ollama while it loads the model.
    with socket.create_server(("127.0.0.1", 0)) as silent_server:
        address = f"http://127.0.0.1:{silent_server.getsockname()[1]}"
        slow = Ollama(model="test", base_url=address, context_window=8192, request_timeout=0.2)
        monkeypatch.setattr(llm, "llm", slow)

        with pytest.raises(HTTPException) as error:
            llm.ask_llm([ChatMessage(content="Hi")], [])

    assert error.value.status_code == 504
    assert "try again" in error.value.detail
    assert "Is Ollama running" not in error.value.detail


def test_loading_uses_the_same_model_and_size_as_the_chat(monkeypatch: pytest.MonkeyPatch) -> None:
    sent: dict[str, object] = {}

    class FakeClient:
        def __init__(self, **settings: object) -> None:
            pass

        def generate(self, **request: object) -> None:
            sent.update(request)

    monkeypatch.setattr(ollama, "Client", FakeClient)

    llm.load_model()

    # Another num_ctx would make Ollama load the model again at the first question.
    assert sent["options"] == {"num_ctx": llm.llm.context_window}
    assert sent["model"] == llm.llm.model
    assert sent["keep_alive"] == llm.llm.keep_alive == "30m"
    assert "prompt" not in sent  # nothing to answer, only load


def test_loading_does_not_crash_when_ollama_is_not_running(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(llm, "OLLAMA_URL", "http://127.0.0.1:1")  # nothing runs there

    llm.load_model()  # must not raise


def test_the_service_starts_without_waiting_for_the_model(monkeypatch: pytest.MonkeyPatch) -> None:
    started = Event()
    may_finish = Event()

    def slow_loading() -> None:
        started.set()
        may_finish.wait(timeout=10)

    monkeypatch.setattr(llm, "load_model", slow_loading)

    with TestClient(app) as client:  # "with" runs the start of the service, like uvicorn does
        assert started.wait(timeout=5)
        assert client.get("/me").status_code == 401  # it already answers, while the model still loads
        may_finish.set()
