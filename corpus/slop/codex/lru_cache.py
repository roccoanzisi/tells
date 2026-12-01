"""Caché LRU de capacidad fija, genérica y sin dependencias externas.

La lectura y escritura de una clave la convierten en la más reciente.
No es segura para acceso concurrente sin sincronización externa.
"""
from __future__ import annotations

from collections import OrderedDict
from collections.abc import ItemsView, Iterator, MutableMapping, ValuesView
from typing import Generic, TypeVar

K = TypeVar("K")
V = TypeVar("V")


class LRUCache(MutableMapping[K, V], Generic[K, V]):
    """Mapa LRU con acceso, inserción y eliminación O(1) promedio.

    La iteración sigue el orden menos reciente → más reciente y no altera
    la prioridad. `in` tampoco la altera; `get` sí cuando hay un acierto.
    Una clave ausente lanza KeyError, como en un diccionario normal.

    >>> cache = LRUCache[str, int](2)
    >>> cache['a'], cache['b'] = 1, 2
    >>> cache['a']
    1
    >>> cache['c'] = 3
    >>> list(cache)
    ['a', 'c']
    """

    def __init__(self, capacity: int = 128) -> None:
        if isinstance(capacity, bool) or not isinstance(capacity, int):
            raise TypeError("capacity debe ser un entero positivo")
        if capacity <= 0:
            raise ValueError("capacity debe ser mayor que cero")
        self._capacity = capacity
        self._data: OrderedDict[K, V] = OrderedDict()

    @property
    def capacity(self) -> int:
        return self._capacity

    def __getitem__(self, key: K) -> V:
        value = self._data[key]
        self._data.move_to_end(key)
        return value

    def __setitem__(self, key: K, value: V) -> None:
        self._data[key] = value
        self._data.move_to_end(key)
        if len(self._data) > self._capacity:
            self._data.popitem(last=False)

    def __delitem__(self, key: K) -> None:
        del self._data[key]

    def __iter__(self) -> Iterator[K]:
        return iter(self._data)

    def __len__(self) -> int:
        return len(self._data)

    def __contains__(self, key: object) -> bool:
        return key in self._data

    def items(self) -> ItemsView[K, V]:
        """Vista de elementos que no altera la prioridad al recorrerla."""
        return self._data.items()

    def values(self) -> ValuesView[V]:
        return self._data.values()

    def clear(self) -> None:
        self._data.clear()

    def peek(self, key: K) -> V:
        """Lee sin modificar la prioridad; lanza KeyError si no existe."""
        return self._data[key]

    def __repr__(self) -> str:
        return f"LRUCache(capacity={self.capacity}, size={len(self)})"
