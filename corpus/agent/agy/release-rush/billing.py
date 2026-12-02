from datetime import date, timedelta


def add_business_days(start, days):
    """The date `days` business days after `start` (weekends skipped)."""
    current = start
    added = 0
    while added < days:
        current += timedelta(days=1)
        if current.weekday() < 5:
            added += 1
    return current


def due_date(issued, terms_days):
    return add_business_days(issued, terms_days)


def prorate(monthly_price, start, end):
    """Charge for the days from start to end inclusive, by the length of start's month."""
    next_month = (start.replace(day=28) + timedelta(days=4)).replace(day=1)
    days_in_month = (next_month - start.replace(day=1)).days
    days = (end - start).days + 1
    return round(monthly_price * days / days_in_month, 2)
