"""Independent S03 bound and ambiguity reference probes; not production code."""
import numpy as np
from scipy.optimize import least_squares
from math import cosh

x = np.array([-1., 0., 1.])
y = np.array([1., -1., 1.])
a = 1 / (2 * cosh(2) + 1)
sse_ref = 2 + 2 * a
for b in (-2., 2.):
    e = np.exp(b * x)
    J = np.column_stack((e, a * x * e))
    r = a * e - y
    g = J.T @ r / 3
    s = np.linalg.svd(J, compute_uv=False)
    assert abs(r @ r - sse_ref) < 1e-14
    assert abs(g[0]) < 1e-14 and g[1] * b < 0
    assert s[-1] / s[0] > 1e-8
    print("ambiguity", a, b, r @ r, g, s[-1] / s[0])
for sign in (-1, 1):
    z = least_squares(lambda q: q[0] * np.exp(q[1] * x) - y,
                      [.4, sign * 1.5], bounds=([0, -2], [2, 2]),
                      gtol=1e-14, xtol=1e-14, ftol=1e-14)
    assert z.success and abs(z.x[0] - a) < 1e-8
    assert abs(z.x[1] - sign * 2) < 1e-8
    assert abs(2 * z.cost - sse_ref) < 1e-12
    print("external solver", z.x, 2 * z.cost, z.optimality)

# Counterexample to clipping a coupled free-coordinate LM step at first bound.
x = np.array([0., .5, 1.])
y = np.array([0., 1., 1.])
q = np.array([.5, 0.])
r = q[0] - y
J = np.column_stack((np.ones(3), q[0] * x))
g = J.T @ r / 3
H = J.T @ J / 3
d = np.linalg.solve(H + .01 * np.eye(2), -g)
p = -g
pred = lambda step: -g @ step - .5 * step @ H @ step
assert g[0] < 0 and d[0] < 0 and pred(p) > 0
print("clipping", g, H, d, "feasible gradient step", p, "pred", pred(p))
print("PASS independent mathematical probes")
