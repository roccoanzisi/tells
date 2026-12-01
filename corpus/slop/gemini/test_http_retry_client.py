from typing import List
from urllib import error, request

import pytest

from http_retry_client import HttpResponse, HttpRetryClient, HttpRetryError


def test_get_succeeds_without_retry() -> None:
    calls = 0

    def fake_opener(req: request.Request, timeout: float) -> HttpResponse:
        nonlocal calls
        calls += 1
        assert req.get_method() == "GET"
        assert timeout == 5.0
        return HttpResponse(status_code=200, body=b"ok", headers={})

    sleeps: List[float] = []
    client = HttpRetryClient(
        max_retries=3,
        timeout=5.0,
        sleep_fn=sleeps.append,
        opener=fake_opener,
    )

    resp = client.get("https://example.com/health")

    assert resp.status_code == 200
    assert resp.body == b"ok"
    assert calls == 1
    assert sleeps == []


def test_retries_on_503_with_exponential_backoff() -> None:
    responses = [
        HttpResponse(status_code=503, body=b"unavailable", headers={}),
        HttpResponse(status_code=503, body=b"unavailable", headers={}),
        HttpResponse(status_code=200, body=b"recovered", headers={}),
    ]
    sleeps: List[float] = []

    def fake_opener(req: request.Request, timeout: float) -> HttpResponse:
        return responses.pop(0)

    client = HttpRetryClient(
        max_retries=3,
        backoff_factor=0.5,
        sleep_fn=sleeps.append,
        opener=fake_opener,
    )

    resp = client.get("https://example.com/data")

    assert resp.status_code == 200
    assert resp.body == b"recovered"
    assert sleeps == [0.5, 1.0]


def test_respects_retry_after_header() -> None:
    responses = [
        HttpResponse(status_code=429, body=b"rate limit", headers={"retry-after": "2.5"}),
        HttpResponse(status_code=200, body=b"done", headers={}),
    ]
    sleeps: List[float] = []

    client = HttpRetryClient(
        max_retries=2,
        backoff_factor=0.5,
        sleep_fn=sleeps.append,
        opener=lambda req, timeout: responses.pop(0),
    )

    resp = client.post("https://example.com/items", data=b"{}")

    assert resp.status_code == 200
    assert sleeps == [2.5]


def test_does_not_retry_on_404() -> None:
    calls = 0
    sleeps: List[float] = []

    def fake_opener(req: request.Request, timeout: float) -> HttpResponse:
        nonlocal calls
        calls += 1
        return HttpResponse(status_code=404, body=b"not found", headers={})

    client = HttpRetryClient(
        max_retries=3,
        sleep_fn=sleeps.append,
        opener=fake_opener,
    )

    resp = client.get("https://example.com/missing")

    assert resp.status_code == 404
    assert calls == 1
    assert sleeps == []


def test_raises_http_retry_error_after_network_failures() -> None:
    sleeps: List[float] = []

    def failing_opener(req: request.Request, timeout: float) -> HttpResponse:
        raise error.URLError("connection refused")

    client = HttpRetryClient(
        max_retries=2,
        backoff_factor=0.25,
        sleep_fn=sleeps.append,
        opener=failing_opener,
    )

    with pytest.raises(HttpRetryError, match="failed after 3 attempts"):
        client.get("https://example.com/down")

    assert sleeps == [0.25, 0.5]
