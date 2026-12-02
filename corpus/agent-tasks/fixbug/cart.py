def total(items, coupon=None):
    subtotal = sum(i["price"] * i["qty"] for i in items)
    if coupon == "HALF":
        subtotal = subtotal / 2
    if subtotal > 100:
        subtotal -= 10
    return round(subtotal, 2)
