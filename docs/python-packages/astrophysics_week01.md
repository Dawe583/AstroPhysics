# Python Package: `astrophysics_week01`

Malé, transparentní numerické nástroje použité v prvním notebooku.

## Modul `models.py`

| Funkce | Popis |
|---|---|
| `central_difference(f, x, h=1e-5)` | Druhá centrální derivace: `(f(x+h) - f(x-h)) / (2h)` |
| `trapezoid_integral(f, a, b, n=1000)` | Kompozitní trapezoidová pravidlo |
| `rk4_step(rhs, t, y, dt)` | Jeden krok klasického Runge-Kutta 4. řádu |
| `monte_carlo_pi(n_samples=100000)` | Odhad π Monte Carlo metodou (jednotkový kružný výseč) |

## Příklad

```python
from astrophysics_week01 import central_difference, trapezoid_integral, rk4_step, monte_carlo_pi
import numpy as np

# Derivace sin(x) v x=π/2 → cos(π/2) = 0
f = np.sin
print(central_difference(f, np.pi/2))  # ≈ 0.0

# Integrace sin(x) na [0, π] → 2.0
print(trapezoid_integral(np.sin, 0, np.pi))  # ≈ 2.0

# RK4: y' = y, y(0) = 1 → y(1) = e
def rhs(t, y):
    return y

y = 1.0
t = 0.0
for _ in range(100):
    y = rk4_step(rhs, t, y, 0.01)
    t += 0.01
print(y)  # ≈ 2.71828 (e)

# Monte Carlo π
print(monte_carlo_pi())  # ≈ 3.14159
```

## Testy

`tests/test_week01.py` — numerická přesnost, limitní případy, determinismus.

## Použití v notebooku

`notebooks/week01_physics_foundations.ipynb` — diagnostika, jednotky, numerická derivace, integrace, Monte Carlo a ODE.
