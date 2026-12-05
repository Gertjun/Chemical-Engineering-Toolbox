from hashlib import sha256
from pathlib import Path
from sys import argv
import numpy as np
from scipy.optimize import least_squares

raw = Path(argv[1]).read_bytes()
assert sha256(raw).hexdigest() == '9d3194d537d9a6bbf92eb819504070923a1885d0191f40b6b3aaeedd130b98e2'
y, x = np.array([line.split() for line in raw.decode('ascii').splitlines()[60:74]], dtype=float).T
scale = np.array([max(abs(y)), 1/max(abs(x))])
reference = np.array([238.94212918, .00055015643181, .12455138894])

def residual(q):
    a, b = q * scale
    return -a * np.expm1(-b*x) - y

for start in [(500, .0001), (250, .0005), tuple(reference[:2])]:
    q0 = np.asarray(start)/scale
    fit = least_squares(residual, q0, jac='3-point', method='trf', ftol=1e-14, xtol=1e-14, gtol=1e-12, max_nfev=200)
    sse = fit.fun @ fit.fun
    relative_error = abs(np.r_[fit.x * scale, sse]/reference - 1)
    assert fit.success and np.max(relative_error) <= 1e-5
    assert start != tuple(reference[:2]) or sse <= (residual(q0) @ residual(q0)) * (1+1e-10)
    print(start, *(f'{value:.14g}' for value in fit.x * scale), f'{sse:.14g}', relative_error, fit.nfev, fit.status)
