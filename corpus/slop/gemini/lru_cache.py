from collections import OrderedDict
from typing import Generic, Optional, TypeVar

K = TypeVar("K")
V = TypeVar("V")


class LRUCache(Generic[K, V]):
    """In-memory Least Recently Used (LRU) cache with O(1) get and put."""

    def __init__(self, capacity: int) -> None:
        if capacity <= 0:
            raise ValueError("capacity must be a positive integer")
        self._capacity = capacity
        self._store: OrderedDict[K, V] = OrderedDict()

    @property
    def capacity(self) -> int:
        return self._capacity

    def __len__(self) -> int:
        return len(self._store)

    def __contains__(self, key: K) -> bool:
        return key in self._store

    def get(self, key: K, default: Optional[V] = None) -> Optional[V]:
        """Return the value for key if present and mark it as most recently used."""
        if key not in self._store:
            return default
        self._store.move_to_end(key)
        return self._store[key]

    def put(self, key: K, value: V) -> Optional[K]:
        """Insert or update key with value, returning the evicted key if any."""
        evicted_key: Optional[K] = None
        if key in self._store:
            self._store.move_to_end(key)
            self._store[key] = value
            return None

        if len(self._store) >= self._capacity:
            evicted_key, _ = self._store.popitem(last=False)

        self._store[key] = value
        return evicted_key

    def delete(self, key: K) -> bool:
        """Remove key from the cache if present. Returns True if removed."""
        if key in self._store:
            del self._store[key]
            return True
        return False

    def clear(self) -> None:
        """Remove all entries from the cache."""
        self._store.clear()
