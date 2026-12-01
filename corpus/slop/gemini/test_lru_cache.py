import pytest

from lru_cache import LRUCache


def test_invalid_capacity_raises() -> None:
    with pytest.raises(ValueError, match="positive integer"):
        LRUCache(0)

    with pytest.raises(ValueError, match="positive integer"):
        LRUCache(-3)


def test_put_and_get_basic() -> None:
    cache: LRUCache[str, int] = LRUCache(2)
    assert cache.put("a", 1) is None
    assert cache.put("b", 2) is None

    assert cache.get("a") == 1
    assert cache.get("b") == 2
    assert cache.get("missing") is None
    assert cache.get("missing", -1) == -1
    assert len(cache) == 2


def test_evicts_least_recently_used_on_overflow() -> None:
    cache: LRUCache[str, int] = LRUCache(2)
    cache.put("a", 1)
    cache.put("b", 2)

    # Touch "a" so "b" becomes the least recently used entry.
    assert cache.get("a") == 1

    evicted = cache.put("c", 3)
    assert evicted == "b"
    assert "b" not in cache
    assert cache.get("a") == 1
    assert cache.get("c") == 3


def test_updating_existing_key_refreshes_recency() -> None:
    cache: LRUCache[str, int] = LRUCache(2)
    cache.put("a", 1)
    cache.put("b", 2)

    assert cache.put("a", 10) is None
    assert cache.put("c", 3) == "b"
    assert cache.get("a") == 10
    assert cache.get("b") is None


def test_delete_and_clear() -> None:
    cache: LRUCache[str, str] = LRUCache(3)
    cache.put("x", "1")
    cache.put("y", "2")

    assert cache.delete("x") is True
    assert cache.delete("x") is False
    assert "x" not in cache
    assert len(cache) == 1

    cache.clear()
    assert len(cache) == 0
    assert cache.get("y") is None
