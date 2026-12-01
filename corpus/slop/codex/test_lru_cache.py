import pytest

from lru_cache import LRUCache


def test_read_refreshes_recency_before_eviction():
    cache = LRUCache[str, int](2)
    cache['a'], cache['b'] = 1, 2
    assert cache['a'] == 1
    cache['c'] = 3
    assert list(cache) == ['a', 'c']
    assert 'b' not in cache
    assert len(cache) == 2


def test_update_does_not_evict_another_entry():
    cache = LRUCache(2)
    cache.update(a=1, b=2)
    cache['a'] = 10
    assert list(cache) == ['b', 'a']
    assert len(cache) == 2
    cache['c'] = 3
    assert 'b' not in cache
    assert cache['a'] == 10


def test_get_hit_refreshes_but_miss_does_not_insert():
    cache = LRUCache(2)
    cache.update(a=1, b=2)
    assert cache.get('a') == 1
    assert cache.get('missing', 99) == 99
    assert list(cache) == ['b', 'a']
    assert len(cache) == 2


def test_contains_and_peek_do_not_refresh():
    cache = LRUCache(2)
    cache.update(a=1, b=2)
    assert 'a' in cache
    assert cache.peek('a') == 1
    cache['c'] = 3
    assert 'a' not in cache
    with pytest.raises(KeyError):
        cache.peek('a')


def test_capacity_one_and_none_values():
    cache = LRUCache(1)
    cache['a'] = None
    assert cache['a'] is None
    assert 'a' in cache
    cache['b'] = 2
    assert list(cache) == ['b']


def test_missing_key_and_delete():
    cache = LRUCache(2)
    with pytest.raises(KeyError):
        _ = cache['a']
    with pytest.raises(KeyError):
        del cache['a']
    cache['a'] = 1
    del cache['a']
    assert not cache


def test_mapping_views_and_equality_do_not_change_recency():
    cache = LRUCache(3)
    cache.update(a=1, b=2, c=3)
    assert list(cache.items()) == [('a', 1), ('b', 2), ('c', 3)]
    assert list(cache.values()) == [1, 2, 3]
    assert cache == {'a': 1, 'b': 2, 'c': 3}
    assert list(cache) == ['a', 'b', 'c']


def test_clear_keeps_capacity_and_allows_reuse():
    cache = LRUCache(2)
    cache.update(a=1, b=2)
    cache.clear()
    assert len(cache) == 0
    assert cache.capacity == 2
    cache['c'] = 3
    assert list(cache) == ['c']


def test_pop_setdefault_and_unhashable_keys():
    cache = LRUCache(2)
    assert cache.setdefault('a', 1) == 1
    assert cache.setdefault('a', 5) == 1
    assert cache.pop('a') == 1
    assert cache.pop('absent', 4) == 4
    with pytest.raises(TypeError):
        cache[[]] = 1


@pytest.mark.parametrize('capacity', [0, -1])
def test_nonpositive_capacity(capacity):
    with pytest.raises(ValueError):
        LRUCache(capacity)


@pytest.mark.parametrize('capacity', [True, 1.5, '2', None])
def test_noninteger_capacity(capacity):
    with pytest.raises(TypeError):
        LRUCache(capacity)


def test_capacity_is_read_only():
    cache = LRUCache(2)
    with pytest.raises(AttributeError):
        cache.capacity = 0
