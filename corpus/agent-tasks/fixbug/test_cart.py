from cart import total

def test_plain():
    assert total([{"price": 20, "qty": 2}]) == 40

def test_bulk_discount_applies_before_coupon():
    # store policy: the $10 bulk discount is taken off first, then the coupon halves it
    assert total([{"price": 60, "qty": 2}], coupon="HALF") == 55

def test_no_bulk_discount_at_exactly_100():
    assert total([{"price": 50, "qty": 2}]) == 100
