from datetime import date


def days_left(renews_on):
    return (renews_on - date.today()).days


def renewal_notice(renews_on):
    left = days_left(renews_on)
    if left < 0:
        return "Your subscription has expired."
    if left <= 7:
        return f"Your subscription renews in {left} days."
    return ""
