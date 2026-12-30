"""Development-only source preflight; no runtime table or method.
IAPWS SR6-08(2011), Eq. 7, Tables 5 and 8.
Attribution: International Association for the Properties of Water and Steam.
"""
from decimal import Decimal as D, localcontext
from fractions import Fraction as F

COEFFICIENTS = (('280.68','-1.9'),('511.45','-7.7'),('61.131','-19.6'),('0.45903','-40.0'))
# Printed Table 8 in micro Pa s; endpoints 260 and 375 are metastable
# verification values only, never candidates for an app output.
VERIFICATION = (('260','3058.36075'),('298.15','889.996774'),('375','276.207245'))


def viscosity(t):
    with localcontext() as ctx:
        ctx.prec = 70
        tau = D(t)/D(300)
        return sum(D(a)*ctx.power(tau,D(b)) for a,b in COEFFICIENTS)*D('1e-6')


def upper_relative_interpolation_error(lo, hi):
    # Every term is positive with exponent b in [-40,0). Thus
    # mu''(lo)/mu(lo) <= 1640/lo^2, mu(lo)/mu(hi) <= (hi/lo)^40.
    # Apply the standard linear-interpolation remainder bound and
    # the monotonic decrease of mu and mu'' over this interval.
    return (hi-lo)**2 * F(1640,8) / lo**2 * (hi/lo)**40


def main():
    with localcontext() as ctx:
        ctx.prec = 70
        max_ratio = D(0)
        for t, printed in VERIFICATION:
            ref = D(printed)*D('1e-6')
            tolerance = D(5)*D(10)**(ref.as_tuple().exponent-1)
            ratio = abs(viscosity(t)-ref)/tolerance
            assert ratio <= 1, (t,ratio)
            max_ratio = max(max_ratio,ratio)
        # Proposed stable-liquid table only; no dataset is emitted or bundled.
        start, stop, step = F('278.15'), F('368.15'), F('0.5')
        cells = int((stop-start)/step)
        bound = max(upper_relative_interpolation_error(start+i*step,start+(i+1)*step)
                    for i in range(cells))
        assert bound < F('0.001')  # illustrative predeclared interpolation target, not V9-06
        def decimal(f):
            return D(f.numerator)/D(f.denominator)
        max_midpoint_error = D(0)
        for i in range(cells):
            lo,hi = start+i*step,start+(i+1)*step
            m = (lo+hi)/2
            left,right,actual = map(lambda t:viscosity(decimal(t)),(lo,hi,m))
            assert left > actual > right > 0
            relative = ((left+right)/2-actual)/actual
            assert 0 < relative <= decimal(upper_relative_interpolation_error(lo,hi))
            max_midpoint_error = max(max_midpoint_error,relative)
        print('3/3 printed source verification points; max fraction of half last digit',max_ratio)
        print('proposed stable-liquid nodes',cells+1,'cells',cells)
        print('exact rational upper relative interpolation bound',float(bound))
        print('maximum sampled relative midpoint error',max_midpoint_error)


if __name__ == '__main__':
    main()
