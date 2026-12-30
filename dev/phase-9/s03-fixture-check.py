"""Independent checks for the S03 synthetic reference fixtures."""
from math import exp, expm1, fsum, log, ulp


def predict(model, x, a, b):
    if model == "saturating":
        return -a * expm1(-b * x)
    return a * exp(b * x)


def sensitivity(model, x, a, b):
    if model == "saturating":
        return -expm1(-b * x), a * x * exp(-b * x)
    term = exp(b * x)
    return term, a * x * term


# Central differences on well-conditioned probes, independent of the analytic Jacobian.
for model, point in [("saturating", (7.0, 0.3)), ("exp", (3.0, log(2)))]:
    for x in (0.0, 0.5, 2.0):
        for index, exact in enumerate(sensitivity(model, x, *point)):
            step = 1e-5 * max(1, abs(point[index]))
            lower, upper = list(point), list(point)
            lower[index] -= step
            upper[index] += step
            estimate = (predict(model, x, *upper) - predict(model, x, *lower)) / (2 * step)
            assert abs(estimate - exact) <= 1e-8 * max(1, abs(exact))

expected = (3, 6, 12, 24)
sse = fsum((predict("exp", x, 3, log(2)) - y)**2 for x, y in enumerate(expected))
absolute_sse_tolerance = len(expected) * (8 * ulp(max(expected)))**2
assert sse <= absolute_sse_tolerance

residuals = [7 - y for y in (3, 6, 12)]
assert fsum(r*r for r in residuals) == 42
assert 2 * fsum(residuals) == 0
assert 2 * fsum(r * 7 * x for x, r in enumerate(residuals)) == -126

# Noisy unconstrained fixture with an exact stationary reference at a=7, b=0.
residuals = [7 - y for y in (6, 9, 6)]
assert fsum(r*r for r in residuals) == 6
assert fsum(residuals) == fsum(x*r for x, r in enumerate(residuals)) == 0
# Analytic Hessian of SSE at (7, 0): positive leading minor and determinant.
assert 6 * 518 - 42**2 == 1344

# Distinct x values close enough to make the two scaled columns nearly dependent.
rows = [(exp(x), x * exp(x)) for x in (1, 1 + 1e-12, 1 + 2e-12)]
# Unit vector (1,-1)/sqrt(2) gives an upper bound on the smallest singular value.
# Column one gives a lower bound on the largest, so the ratio bound needs no SVD.
ratio_bound = (fsum((a-b)**2 for a,b in rows) / (2 * fsum(a*a for a,_ in rows)))**0.5
assert ratio_bound < 1e-8
print(f"Synthetic fixtures verified. Exact SSE {sse:.3g}, tolerance {absolute_sse_tolerance:.3g}, rank ratio bound {ratio_bound:.3g}.")
