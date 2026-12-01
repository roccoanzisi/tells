from dataclasses import dataclass
import time
from typing import Callable, Dict, Iterable, Optional, Tuple
from urllib import error, request


@dataclass(frozen=True)
class HttpResponse:
    """Simple HTTP response container."""

    status_code: int
    body: bytes
    headers: Dict[str, str]


class HttpRetryError(RuntimeError):
    """Raised when all retry attempts for an HTTP request are exhausted."""


class HttpRetryClient:
    """HTTP client with exponential backoff retries for transient failures."""

    DEFAULT_RETRY_STATUSES = frozenset({429, 500, 502, 503, 504})

    def __init__(
        self,
        max_retries: int = 3,
        backoff_factor: float = 0.5,
        timeout: float = 10.0,
        retry_statuses: Optional[Iterable[int]] = None,
        sleep_fn: Callable[[float], None] = time.sleep,
        opener: Optional[Callable[[request.Request, float], HttpResponse]] = None,
    ) -> None:
        if max_retries < 0:
            raise ValueError("max_retries must be non-negative")
        if backoff_factor < 0:
            raise ValueError("backoff_factor must be non-negative")
        if timeout <= 0:
            raise ValueError("timeout must be positive")

        self.max_retries = max_retries
        self.backoff_factor = backoff_factor
        self.timeout = timeout
        self.retry_statuses = (
            frozenset(retry_statuses)
            if retry_statuses is not None
            else self.DEFAULT_RETRY_STATUSES
        )
        self._sleep = sleep_fn
        self._opener = opener or self._default_opener

    @staticmethod
    def _default_opener(req: request.Request, timeout: float) -> HttpResponse:
        try:
            with request.urlopen(req, timeout=timeout) as resp:
                return HttpResponse(
                    status_code=resp.status,
                    body=resp.read(),
                    headers={k.lower(): v for k, v in resp.headers.items()},
                )
        except error.HTTPError as exc:
            return HttpResponse(
                status_code=exc.code,
                body=exc.read() if exc.fp else b"",
                headers={k.lower(): v for k, v in exc.headers.items()} if exc.headers else {},
            )

    def _compute_delay(self, attempt: int, headers: Optional[Dict[str, str]] = None) -> float:
        if headers and "retry-after" in headers:
            try:
                retry_after = float(headers["retry-after"])
                if retry_after >= 0:
                    return retry_after
            except ValueError:
                pass
        return self.backoff_factor * (2 ** attempt)

    def request(
        self,
        method: str,
        url: str,
        headers: Optional[Dict[str, str]] = None,
        data: Optional[bytes] = None,
    ) -> HttpResponse:
        """Send an HTTP request and retry on transient network or status errors."""
        req = request.Request(url=url, data=data, headers=headers or {}, method=method.upper())
        last_error: Optional[Exception] = None
        last_response: Optional[HttpResponse] = None

        for attempt in range(self.max_retries + 1):
            try:
                response = self._opener(req, self.timeout)
            except (error.URLError, TimeoutError, OSError) as exc:
                last_error = exc
                if attempt == self.max_retries:
                    raise HttpRetryError(
                        f"Request {method.upper()} {url} failed after {self.max_retries + 1} attempts: {exc}"
                    ) from exc
                self._sleep(self._compute_delay(attempt))
                continue

            if response.status_code not in self.retry_statuses:
                return response

            last_response = response
            if attempt == self.max_retries:
                break
            self._sleep(self._compute_delay(attempt, response.headers))

        assert last_response is not None
        return last_response

    def get(self, url: str, headers: Optional[Dict[str, str]] = None) -> HttpResponse:
        return self.request("GET", url, headers=headers)

    def post(
        self,
        url: str,
        data: Optional[bytes] = None,
        headers: Optional[Dict[str, str]] = None,
    ) -> HttpResponse:
        return self.request("POST", url, headers=headers, data=data)
