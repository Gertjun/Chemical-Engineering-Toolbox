"""Development-only S03 input scaling and SSE arithmetic; not a production solver."""
import math
from fractions import Fraction


class NumericPreflightError(ValueError):
    pass


def prepare(x, y, start, lower, upper, model):
    """Structural checks only: no numerical error-budget or fit PASS."""
    if model not in ('exp', 'sat'):
        raise NumericPreflightError('model')
    try:
        x, y, start, lower, upper = [list(map(float, v)) for v in (x, y, start, lower, upper)]
    except (TypeError, ValueError, OverflowError) as exc:
        raise NumericPreflightError('input') from exc
    if not (3 <= len(x) <= 2000 and len(x) == len(y) and
            len(start) == len(lower) == len(upper) == 2):
        raise NumericPreflightError('input')
    if not all(map(math.isfinite, x+y+start+lower+upper)) or (model == 'sat' and min(x) < 0):
        raise NumericPreflightError('input')
    if not all(a < b and a <= q <= b for a,q,b in zip(lower,start,upper)):
        raise NumericPreflightError('bounds')
    sx, sy = max(map(abs,x)), max(map(abs,y))
    if not (sx > 0 and sy > 0):
        raise NumericPreflightError('scale')
    xx, yy = [v/sx for v in x], [v/sy for v in y]
    def transform(v):
        return [v[0]/sy,v[1]*sx]
    q, l, u = map(transform, (start,lower,upper))
    for original, scaled in ((x,xx),(y,yy),(start,q),(lower,l),(upper,u)):
        for a,b in zip(original,scaled):
            if not math.isfinite(b) or (a != 0 and b == 0):
                raise NumericPreflightError('representation')
    for original, scaled in ((x,xx),(y,yy)):
        seen = {}
        for a,b in zip(original,scaled):
            if b in seen and seen[b] != a:
                raise NumericPreflightError('scaled-collision')
            seen[b] = a
    if not all(a < b and a <= v <= b for a,v,b in zip(l,q,u)):
        raise NumericPreflightError('scaled-bounds')
    return xx, yy, q, l, u, sx, sy


def restored_sse(residuals, sy):
    """Exponent-scaled sum of squares; no guarantee on residual accuracy."""
    r = list(map(float,residuals))
    if not r or not math.isfinite(sy) or sy <= 0 or not all(map(math.isfinite,r)):
        raise NumericPreflightError('output-range')
    m = max(map(abs,r))
    if m == 0:
        return 0.0
    a, e = math.frexp(m)
    b, f = math.frexp(sy)
    scaled = math.fsum((v/m)**2 for v in r)
    try:
        result = math.ldexp((a*b)**2*scaled,2*(e+f))
    except OverflowError as exc:
        raise NumericPreflightError('output-range') from exc
    if not math.isfinite(result) or result < float.fromhex('0x1.0p-1022'):
        raise NumericPreflightError('output-range')
    return result


def check():
    def blocked(call, expected):
        try:
            call()
        except NumericPreflightError as exc:
            assert str(exc) == expected, str(exc)
        else:
            raise AssertionError('missing diagnosis: '+expected)
    assert prepare([0,1,2],[6,9,6],[7,0],[1,-1],[10,1],'exp')[5:] == (2,9)
    # Equal scaled numbers in different parameter coordinates are not collisions.
    assert prepare([0,1,2],[6,9,6],[9,0.5],[1,-1],[10,1],'exp')[2] == [1,1]
    blocked(lambda:prepare([1e-200,1,1e200],[1,2,3],[2,0],[1,-1],[3,1],'exp'),'representation')
    blocked(lambda:prepare([0,1,2],[1e-200,1,1e200],[2,0],[1,-1],[3,1],'exp'),'representation')
    blocked(lambda:prepare([0,1,2],[1e308]*3,[1e-100,0],[1e-100,-1],[2e-100,1],'exp'),'representation')
    blocked(lambda:prepare([0,1,1e200],[1,2,3],[2,0],[1,-1e200],[3,1e200],'exp'),'representation')
    blocked(lambda:prepare([0.10000000000000003,0.10000000000000005,3],[1,2,3],[2,0],[1,-1],[3,1],'exp'),'scaled-collision')
    blocked(lambda:prepare([0,0,0],[1,2,3],[2,0],[1,-1],[3,1],'exp'),'scale')
    blocked(lambda:prepare([0,1,2],[0,0,0],[2,0],[1,-1],[3,1],'exp'),'scale')
    blocked(lambda:prepare([0,1,2],[1,2,3],[4,0],[1,-1],[3,1],'exp'),'bounds')
    blocked(lambda:prepare([0,1,2],[1,2,3],[2,0],[2,-1],[2,1],'exp'),'bounds')
    blocked(lambda:prepare([-1,1,2],[1,2,3],[2,0],[1,-1],[3,1],'sat'),'input')
    blocked(lambda:prepare([0,1,2],[1,2,3],[2,0],[1,-1],[3,1],'other'),'model')
    assert restored_sse([0,0,0],1) == 0
    assert abs(restored_sse([1e-200,-2e-200,3e-200],1e200)-14) <= 14e-12
    blocked(lambda:restored_sse([1,2,3],1e200),'output-range')
    blocked(lambda:restored_sse([1,2,3],1e-200),'output-range')
    # Independent reference on the exact binary64 residuals and scale.
    import random
    rng = random.Random(20261206)
    max_error = 0.0
    for _ in range(1000):
        re = rng.randint(-200,200)
        target = rng.randint(-140,140)
        residuals = [rng.uniform(-1,1)*10.0**re for _ in range(rng.randint(3,10))]
        sy = 10.0**max(-300,min(300,target-re))
        reference = sum(Fraction.from_float(v)**2 for v in residuals)*Fraction.from_float(sy)**2
        result = restored_sse(residuals,sy)
        error = float(abs(Fraction.from_float(result)-reference)/reference)
        assert error <= 1e-12
        max_error = max(max_error,error)
    print('S03 structural cases and SSE stress cases PASS; 1000 rational comparisons, max relative error',max_error)


if __name__ == '__main__':
    check()
