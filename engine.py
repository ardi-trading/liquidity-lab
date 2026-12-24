import json
import random
from pathlib import Path


def tape(mode: int) -> list[dict]:
    rng = random.Random(12)
    price, result = 100.0, []
    for _ in range(84):
        price += rng.gauss(0, [0.02, 0.04, 0.2][mode])
        step = [0.01, 0.05, 0.08][mode]

        def side(sign):
            return [
                [
                    round(price + sign * step * i, 3),
                    rng.randint(2, 10) * [6, 1, 3][mode],
                ]
                for i in range(1, 9)
            ]

        result.append(dict(bid=side(-1), ask=side(1)))
    return result


def sweep(levels: list, size: float, limit: float = float("inf")) -> tuple:
    if size <= 0:
        raise ValueError("positive size required")
    cost = filled = 0
    for price, depth in levels:
        if price > limit:
            break
        qty = min(depth, size - filled)
        cost += qty * price
        filled += qty
    return filled, cost / filled if filled else None


def shortfall(
    side: int, quantity: float, filled: float, vwap: float, mid: float, mark: float
) -> float:
    """Cost in basis points, including the residual marked at the deadline."""
    if side not in (-1, 1) or not 0 <= filled <= quantity or min(quantity, mid) <= 0:
        raise ValueError("invalid order")
    return (
        10000
        * side
        * ((vwap - mid) * filled + (mark - mid) * (quantity - filled))
        / (quantity * mid)
    )


if __name__ == "__main__":
    Path("docs/sample.js").write_text(
        "const data=" + json.dumps([tape(i) for i in range(3)])
    )
    print(sweep(tape(0)[0]["ask"], 100))


def schedule(books: list, size: float, refill: float) -> list[float]:
    if not books or size <= 0 or not 0 <= refill <= 1:
        raise ValueError("invalid schedule")
    debt = [0.0] * len(books[0])
    fills = []
    for book in books:
        left = size / len(books)
        for i, (_, depth) in enumerate(book):
            take = min(left, max(0, depth - debt[i]))
            debt[i] = (debt[i] + take) * (1 - refill)
            left -= take
        fills.append(size / len(books) - left)
    return fills
