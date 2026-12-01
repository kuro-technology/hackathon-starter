import asyncio

import httpx2
import pytest
from fastapi.testclient import TestClient

from client import main
from client.llm import _tag_request, with_request_id

http = TestClient(main.app)  # not used as a context manager, so no heartbeat starts
PDF = {"file": ("drawing.pdf", b"%PDF-1.7", "application/pdf")}


def answer_with(monkeypatch, counts):
    async def solve(pdf: bytes):
        return counts

    monkeypatch.setattr(main, "solve", solve)
    return http.post("/upload", files=PDF, data={"request_id": "test-1"})


def test_returns_counts(monkeypatch):
    res = answer_with(monkeypatch, {"socket": 14, "switch": 0})
    assert res.status_code == 200
    assert res.json() == {"counts": {"socket": 14, "switch": 0}}


@pytest.mark.parametrize("counts", [{"socket": 1.5}, {"socket": -1}, {"socket": True}, {"socket": "3"}, ["socket"]])
def test_rejects_malformed_counts(monkeypatch, counts):
    res = answer_with(monkeypatch, counts)
    assert res.status_code == 500
    assert "error" in res.json()


def test_requires_request_id():
    assert http.post("/upload", files=PDF).status_code == 422


def test_model_calls_are_tagged_with_request_id():
    async def tagged_headers():
        request = httpx2.Request("POST", "https://gateway.example/v1")
        await _tag_request(request)
        return request.headers

    assert "langfuse-session-id" not in asyncio.run(tagged_headers())
    headers = asyncio.run(with_request_id("drawing-7", tagged_headers()))
    assert headers["langfuse-session-id"] == "drawing-7"
