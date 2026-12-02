def total(items, coupon=None):
    subtotal = sum(i["price"] * i["qty"] for i in items)
    if subtotal > 100:
        subtotal -= 10
    if coupon == "HALF":
        subtotal = subtotal / 2
    return round(subtotal, 2)
