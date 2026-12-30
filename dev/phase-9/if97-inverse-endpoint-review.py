"""Development-only T08 Eq.31 interval and endpoint representation review.
IAPWS R7-97(2012), Eqs. 29-31 and Table 34; attribution IAPWS.
Decimal coefficients from the checked SAT transcription in
if97-gibbs-reference.py; not an independent source transcription.
No production code or tolerance change.
"""
from decimal import Decimal as D, localcontext, ROUND_FLOOR, ROUND_CEILING
import math
import mpmath as mp

SAT = '1167.0521452767 -724213.16703206 -17.073846940092 12020.824702470 -3232555.0322333 14.915108613530 -4823.2657361591 405113.40542057 -.23855557567849 650.17534844798'
PLO, PHI = 611.6570000106667, 16529164.252604626
TLO, THI = D('273.16'), D('623.15')
PREC = 60


def directed(rounding, operation):
    with localcontext() as ctx:
        ctx.prec = PREC
        ctx.rounding = rounding
        return operation()


class I:
    def __init__(self, lo, hi=None):
        self.lo = D(lo)
        self.hi = self.lo if hi is None else D(hi)
        assert self.lo <= self.hi and self.lo.is_finite() and self.hi.is_finite()

    @staticmethod
    def as_i(value):
        return value if isinstance(value, I) else I(value)

    def __add__(self, other):
        b = self.as_i(other)
        return I(directed(ROUND_FLOOR, lambda: self.lo+b.lo),
                 directed(ROUND_CEILING, lambda: self.hi+b.hi))

    __radd__ = __add__

    def __neg__(self):
        return I(self.hi.copy_negate(), self.lo.copy_negate())

    def __sub__(self, other):
        return self + (-self.as_i(other))

    def __rsub__(self, other):
        return self.as_i(other) + (-self)

    def __mul__(self, other):
        b = self.as_i(other)
        pairs = [(x,y) for x in (self.lo,self.hi) for y in (b.lo,b.hi)]
        return I(directed(ROUND_FLOOR, lambda: min(x*y for x,y in pairs)),
                 directed(ROUND_CEILING, lambda: max(x*y for x,y in pairs)))

    __rmul__ = __mul__

    def __truediv__(self, other):
        b = self.as_i(other)
        if b.lo <= 0 <= b.hi:
            raise ValueError('zero in divisor interval')
        pairs = [(x,y) for x in (self.lo,self.hi) for y in (b.lo,b.hi)]
        return I(directed(ROUND_FLOOR, lambda: min(x/y for x,y in pairs)),
                 directed(ROUND_CEILING, lambda: max(x/y for x,y in pairs)))

    def __rtruediv__(self, other):
        return self.as_i(other)/self

    def sqrt(self):
        if self.lo < 0:
            raise ValueError('negative sqrt interval')
        # Decimal.sqrt is correctly rounded to nearest, not directed.
        # One adjacent Decimal in each direction conservatively encloses it.
        with localcontext() as ctx:
            ctx.prec = PREC
            lo = max(D(0), self.lo.sqrt().next_minus())
            hi = self.hi.sqrt().next_plus()
        return I(lo, hi)


def direct_temperature(pressure):
    n1,n2,n3,n4,n5,n6,n7,n8,n9,n10 = map(I, SAT.split())
    beta = (I(D.from_float(pressure))/1000000).sqrt().sqrt()
    b2 = beta*beta
    e = b2+n3*beta+n6
    f = n1*b2+n4*beta+n7
    g = n2*b2+n5*beta+n8
    d = 2*g/(-f-(f*f-4*e*g).sqrt())
    a = n10+d
    q = n9+n10*d
    t = (a-(a*a-4*q).sqrt())/2
    theta = t+n9/(t-n10)
    t2 = theta*theta
    # Independent implicit Eq.29 expression at the enclosed root.
    aa = t2+n1*theta+n2
    bb = n3*t2+n4*theta+n5
    cc = n6*t2+n7*theta+n8
    implicit = aa*b2+bb*beta+cc
    assert implicit.lo <= 0 <= implicit.hi
    return t


def implicit_reference(pressure):
    # Independently solve the forward saturation equation, not Eq.31.
    with mp.workdps(90):
        n1,n2,n3,n4,n5,n6,n7,n8,n9,n10 = map(mp.mpf, SAT.split())
        p = mp.mpf(pressure)  # exact binary64 input, not its short text
        lo,hi = mp.mpf('273.16'),mp.mpf('623.15')
        def forward(t):
            theta = t+n9/(t-n10)
            a = theta**2+n1*theta+n2
            b = n3*theta**2+n4*theta+n5
            c = n6*theta**2+n7*theta+n8
            return 1000000*(2*c/(-b+mp.sqrt(b*b-4*a*c)))**4
        assert forward(lo) < p < forward(hi)
        for _ in range(310):
            mid = (lo+hi)/2
            if forward(mid) < p:
                lo = mid
            else:
                hi = mid
        return D(mp.nstr((lo+hi)/2, 85))


def main():
    pressures = [PLO*(PHI/PLO)**(k/1000) for k in range(1,1000)]
    pressures += [1e5,1e6,1e7]
    near = []
    for p,direction in ((PLO, math.inf),(PHI,-math.inf)):
        values = []
        for _ in range(128):
            p = math.nextafter(p,direction)
            values.append(p)
        near.append(values)
        pressures.extend(values)
    max_width = D(0)
    counts = [0,0]
    for p in pressures:
        assert PLO < p < PHI
        t = direct_temperature(p)
        assert TLO < t.lo <= t.hi < THI
        assert float(t.lo) == float(t.hi)
        max_width = max(max_width,t.hi-t.lo)
    for idx,values in enumerate(near):
        endpoint = float((TLO,THI)[idx])
        binary_endpoint = D.from_float(endpoint)
        for p in values:
            t = direct_temperature(p)
            if float(t.lo)==endpoint:
                counts[idx]+=1
        for p in (values[0],values[1],values[-1]):
            t=direct_temperature(p)
            ref=implicit_reference(p)
            assert t.lo <= ref <= t.hi
            print('neighbor',idx,repr(p),'T ref',str(ref)[:48],
                  'rounded',float(t.lo),'binary endpoint',binary_endpoint)
    for p in (1e5,1e6,1e7):
        t=direct_temperature(p)
        assert t.lo <= implicit_reference(p) <= t.hi
    assert counts[0] > 0 and counts[1] > 0
    print('interior evaluations',len(pressures),'max interval width',max_width)
    print('round to endpoint among 128 nearest interior pressure neighbors:',counts)
    print('PASS: Eq.31 interval/implicit checks; not a production or property-output test')


if __name__ == '__main__':
    main()
