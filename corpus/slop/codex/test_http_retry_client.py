from email.message import Message
from io import BytesIO
from urllib.error import HTTPError, URLError

import pytest

from http_retry_client import RetryHTTPClient

URL = 'https://example.com/data'


class FakeResponse:
    status = 200
    headers = {'Content-Type': 'text/plain; charset=utf-8'}

    def __init__(self, body=b'ok'):
        self.body = body
        self.closed = False

    def __enter__(self):
        return self

    def __exit__(self, *args):
        self.closed = True

    def read(self):
        return self.body

    def geturl(self):
        return URL


class ScriptedOpener:
    def __init__(self, *results):
        self.results = iter(results)
        self.calls = []

    def __call__(self, request, *, timeout):
        self.calls.append((request, timeout))
        result = next(self.results)
        if isinstance(result, Exception):
            raise result
        return result


def error(code, retry_after=None):
    headers = Message()
    if retry_after is not None:
        headers['Retry-After'] = retry_after
    return HTTPError(URL, code, 'failure', headers, BytesIO(b'details'))


def client(opener, sleeps, **kwargs):
    return RetryHTTPClient(opener=opener, sleep=sleeps.append,
                           uniform=lambda low, high: high, **kwargs)


def test_success_body_headers_timeout_and_cleanup():
    response = FakeResponse('café'.encode())
    opener = ScriptedOpener(response)
    sleeps = []
    result = client(opener, sleeps, timeout=7).get(URL, headers={'Accept': 'text/plain'})
    assert result.status == 200
    assert result.text() == 'café'
    assert result.url == URL
    assert result.headers['Content-Type'] == response.headers['Content-Type']
    assert response.closed
    request, timeout = opener.calls[0]
    assert timeout == 7
    assert request.get_header('Accept') == 'text/plain'
    assert sleeps == []


def test_transient_errors_backoff_and_cleanup():
    first = error(503)
    opener = ScriptedOpener(first, URLError('reset'), FakeResponse())
    sleeps = []
    assert client(opener, sleeps, base_delay=2, max_delay=3).get(URL).body == b'ok'
    assert sleeps == [2, 3]
    assert first.fp.closed
    assert len(opener.calls) == 3


@pytest.mark.parametrize('code', [400, 401, 403, 404, 501])
def test_permanent_http_error_is_not_retried(code):
    failure = error(code)
    opener, sleeps = ScriptedOpener(failure), []
    with pytest.raises(HTTPError) as exc:
        client(opener, sleeps).get(URL)
    assert exc.value is failure
    assert exc.value.read() == b'details'
    exc.value.close()
    assert len(opener.calls) == 1
    assert sleeps == []


def test_retry_exhaustion_preserves_last_error_without_final_sleep():
    failures = [error(503), error(503), error(503)]
    opener, sleeps = ScriptedOpener(*failures), []
    with pytest.raises(HTTPError) as exc:
        client(opener, sleeps).get(URL)
    assert exc.value is failures[-1]
    assert len(sleeps) == 2
    assert all(f.fp.closed for f in failures[:-1])
    exc.value.close()


@pytest.mark.parametrize('failure', [URLError('offline'), TimeoutError('timeout'),
                                     ConnectionResetError('reset')])
def test_connection_failure_exhaustion(failure):
    opener, sleeps = ScriptedOpener(failure, failure), []
    with pytest.raises(type(failure)):
        client(opener, sleeps, attempts=2).get(URL)
    assert len(opener.calls) == 2
    assert len(sleeps) == 1


@pytest.mark.parametrize('header,expected', [('10', 10), ('999', 30), ('0', 0),
                                            ('bad-date', 0.5), ('-2', 0.5),
                                            ('9' * 5000, 30)])
def test_retry_after_seconds_and_invalid_fallback(header, expected):
    opener = ScriptedOpener(error(429, header), FakeResponse())
    sleeps = []
    client(opener, sleeps).get(URL)
    assert sleeps == [expected]


def test_retry_after_http_date():
    opener = ScriptedOpener(error(503, 'Thu, 01 Jan 1970 00:00:20 GMT'), FakeResponse())
    sleeps = []
    client(opener, sleeps, clock=lambda: 15).get(URL)
    assert sleeps == [5]


def test_past_retry_after_date_has_no_delay():
    opener = ScriptedOpener(error(503, 'Thu, 01 Jan 1970 00:00:20 GMT'), FakeResponse())
    sleeps = []
    client(opener, sleeps, clock=lambda: 25).get(URL)
    assert sleeps == [0]


def test_post_is_not_retried_by_default():
    failure = error(503)
    opener, sleeps = ScriptedOpener(failure), []
    with pytest.raises(HTTPError):
        client(opener, sleeps).request('POST', URL, data=b'payload')
    failure.close()
    assert len(opener.calls) == 1
    assert sleeps == []


def test_explicit_retry_method_replays_identical_body():
    opener, sleeps = ScriptedOpener(error(503), FakeResponse()), []
    client(opener, sleeps, retry_methods=frozenset({'put'})).request('PUT', URL, data=b'data')
    assert [call[0].data for call in opener.calls] == [b'data', b'data']


def test_single_attempt_never_sleeps():
    opener, sleeps = ScriptedOpener(URLError('offline')), []
    with pytest.raises(URLError):
        client(opener, sleeps, attempts=1).get(URL)
    assert sleeps == []


@pytest.mark.parametrize('kwargs', [{'attempts': 0}, {'timeout': 0}, {'timeout': float('nan')},
                                    {'base_delay': -1}, {'max_delay': float('inf')}])
def test_invalid_configuration(kwargs):
    with pytest.raises(ValueError):
        RetryHTTPClient(**kwargs)


@pytest.mark.parametrize('attempts', [True, 1.5])
def test_attempts_must_be_integer(attempts):
    with pytest.raises(TypeError):
        RetryHTTPClient(attempts=attempts)


@pytest.mark.parametrize('url', ['file:///etc/passwd', '/relative', 'https://'])
def test_invalid_url_never_opens(url):
    opener = ScriptedOpener()
    with pytest.raises(ValueError):
        client(opener, []).get(url)
    assert opener.calls == []


def test_nonreplayable_body_rejected():
    with pytest.raises(TypeError):
        RetryHTTPClient().request('PUT', URL, data=iter([b'payload']))


def test_invalid_method_rejected():
    with pytest.raises(ValueError):
        RetryHTTPClient().request('GET\r\nX: y', URL)
