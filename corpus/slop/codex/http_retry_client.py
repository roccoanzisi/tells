"""Cliente HTTP síncrono con urllib, reintentos acotados y backoff exponencial.

GET, HEAD y OPTIONS se reintentan por defecto. Otros métodos solo se reintentan
si se incluyen explícitamente en retry_methods y el servidor garantiza que la
repetición es segura. `attempts` incluye el primer intento; timeout es por
intento, no un límite de duración total. El cuerpo de respuesta se carga en
memoria. Los errores finales conservan los tipos HTTPError/URLError de urllib.
"""
from __future__ import annotations

import math
import random
import time
from dataclasses import dataclass
from datetime import timezone
from email.utils import parsedate_to_datetime
from typing import Callable, Mapping
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen


@dataclass(frozen=True)
class Response:
    status: int
    headers: Mapping[str, str]
    body: bytes
    url: str

    def text(self, encoding: str = "utf-8") -> str:
        return self.body.decode(encoding)


def _positive_finite(name: str, value: float, *, zero_allowed: bool = False) -> None:
    if (not math.isfinite(value) or value < 0
            or (value == 0 and not zero_allowed)):
        raise ValueError(f"{name} debe ser finito y {'no negativo' if zero_allowed else 'positivo'}")


class RetryHTTPClient:
    """Backoff con jitter uniforme y soporte de Retry-After (segundos o fecha).

    Retry-After se respeta hasta max_delay. Un valor mayor se limita para evitar
    esperas sin cota. Se reintentan 429, 500, 502, 503, 504 y errores de conexión.
    urllib gestiona redirecciones según su comportamiento estándar.
    """

    def __init__(self, *, attempts: int = 3, timeout: float = 10,
                 base_delay: float = 0.5, max_delay: float = 30,
                 retry_methods: frozenset[str] = frozenset({"GET", "HEAD", "OPTIONS"}),
                 opener: Callable = urlopen, sleep: Callable[[float], None] = time.sleep,
                 clock: Callable[[], float] = time.time,
                 uniform: Callable[[float, float], float] = random.uniform) -> None:
        if isinstance(attempts, bool) or not isinstance(attempts, int):
            raise TypeError("attempts debe ser un entero")
        if attempts < 1:
            raise ValueError("attempts debe ser al menos 1")
        _positive_finite("timeout", timeout)
        _positive_finite("base_delay", base_delay, zero_allowed=True)
        _positive_finite("max_delay", max_delay, zero_allowed=True)
        self.attempts, self.timeout = attempts, timeout
        self.base_delay, self.max_delay = base_delay, max_delay
        self.retry_methods = frozenset(method.upper() for method in retry_methods)
        self._open, self._sleep = opener, sleep
        self._clock, self._uniform = clock, uniform

    def _retry_after(self, value: str | None) -> float | None:
        if value is None:
            return None
        value = value.strip()
        if value.isascii() and value.isdigit():
            # Avoid int conversion limits on an untrusted, extremely long header.
            seconds = float(value)
            return min(self.max_delay, seconds)
        try:
            when = parsedate_to_datetime(value)
            if when.tzinfo is None:
                when = when.replace(tzinfo=timezone.utc)
            return min(self.max_delay, max(0.0, when.timestamp() - self._clock()))
        except (TypeError, ValueError, OverflowError):
            return None

    def request(self, method: str, url: str, *, data: bytes | None = None,
                headers: Mapping[str, str] | None = None) -> Response:
        """Envía bytes repetibles. No registra credenciales ni cuerpos de respuesta."""
        parts = urlsplit(url)
        if parts.scheme not in {"http", "https"} or not parts.hostname:
            raise ValueError("Se requiere una URL HTTP o HTTPS absoluta")
        if data is not None and not isinstance(data, bytes):
            raise TypeError("data debe ser bytes o None para poder repetirse")
        method = method.upper()
        if not method or not method.isascii() or not all(
                char.isalnum() or char in "!#$%&'*+-.^_`|~" for char in method):
            raise ValueError("Método HTTP inválido")
        cap = min(self.base_delay, self.max_delay)
        for attempt in range(self.attempts):
            delay = None
            try:
                request = Request(url, data=data, headers=dict(headers or {}), method=method)
                with self._open(request, timeout=self.timeout) as response:
                    return Response(response.status, dict(response.headers.items()),
                                    response.read(), response.geturl())
            except HTTPError as exc:
                retry = exc.code in {429, 500, 502, 503, 504}
                if not retry or method not in self.retry_methods or attempt + 1 == self.attempts:
                    raise  # The caller owns the final HTTPError response stream.
                try:
                    delay = self._retry_after(exc.headers.get("Retry-After") if exc.headers else None)
                finally:
                    exc.close()
            except (URLError, TimeoutError, ConnectionError):
                if method not in self.retry_methods or attempt + 1 == self.attempts:
                    raise
            self._sleep(delay if delay is not None else self._uniform(0, cap))
            cap = min(self.max_delay, cap * 2)
        raise AssertionError("Bucle de reintentos agotado sin resultado")

    def get(self, url: str, *, headers: Mapping[str, str] | None = None) -> Response:
        return self.request("GET", url, headers=headers)
