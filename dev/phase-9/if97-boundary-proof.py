"""Bound the roundoff of the declared IF97 boundary evaluation sequence.
IAPWS R7-97(2012), tables 1 and 34; attribution: International Association
for the Properties of Water and Steam. Development-only, not production.
Assume binary64 +,-,*,/,sqrt relative error <=2**-52 for normal results.
"""
from decimal import Decimal as D, localcontext, getcontext, ROUND_CEILING, ROUND_FLOOR
from dataclasses import dataclass
getcontext().prec=60
EPS=D(2)**-52
TINY=D('1e-300')  # conservative absolute rounding allowance for subnormals

def directed(mode, f):
    with localcontext() as c:
        c.rounding=mode
        return f()

def down(f):return directed(ROUND_FLOOR,f)
def up(f):return directed(ROUND_CEILING,f)

@dataclass(frozen=True)
class Bound:
    lo:D
    hi:D
    err:D
    @property
    def size(self):return max(abs(self.lo),abs(self.hi))
    @property
    def away(self):return min(abs(self.lo),abs(self.hi)) if self.lo*self.hi>0 else D(0)
    @staticmethod
    def constant(s):
        x=D(s);return Bound(x,x,up(lambda:EPS*abs(x)+TINY))
    @staticmethod
    def rounded(lo,hi,e):return Bound(lo,hi,up(lambda:e+EPS*(max(abs(lo),abs(hi))+e)+TINY))
    def __neg__(a):return Bound(-a.hi,-a.lo,a.err)
    def __add__(a,b):
        lo=down(lambda:a.lo+b.lo);hi=up(lambda:a.hi+b.hi)
        return Bound.rounded(lo,hi,up(lambda:a.err+b.err))
    def __sub__(a,b):return a+(-b)
    def __mul__(a,b):
        lo=min(down(lambda:x*y) for x in (a.lo,a.hi) for y in (b.lo,b.hi))
        hi=max(up(lambda:x*y) for x in (a.lo,a.hi) for y in (b.lo,b.hi))
        return Bound.rounded(lo,hi,up(lambda:a.size*b.err+b.size*a.err+a.err*b.err))
    def __truediv__(a,b):
        min_den=down(lambda:b.away-b.err);assert min_den>0
        lo=min(down(lambda:x/y) for x in (a.lo,a.hi) for y in (b.lo,b.hi))
        hi=max(up(lambda:x/y) for x in (a.lo,a.hi) for y in (b.lo,b.hi))
        return Bound.rounded(lo,hi,up(lambda:(a.err+max(abs(lo),abs(hi))*b.err)/min_den))
    def sqrt(a):
        low=down(lambda:a.lo-a.err);assert low>0
        # Decimal sqrt is nearest; next_minus/next_plus enclose the exact value.
        lo=a.lo.sqrt().next_minus();hi=a.hi.sqrt().next_plus()
        den=down(lambda:low.sqrt().next_minus()+lo)
        return Bound.rounded(lo,hi,up(lambda:a.err/den))

c=Bound.constant
n1,n2,n3,n4,n5,n6,n7,n8,n9,n10=map(c,('1167.0521452767','-724213.16703206','-17.073846940092','12020.824702470','-3232555.0322333','14.915108613530','-4823.2657361591','405113.40542057','-0.23855557567849','650.17534844798'))
b1,b2,b3=map(c,('348.05185628969','-1.1671859879975','.0010192970039326'))

def saturation(T):
    theta=T+n9/(T-n10);t2=theta*theta
    A=(t2+n1*theta)+n2;B=(n3*t2+n4*theta)+n5;C=(n6*t2+n7*theta)+n8
    disc=B*B-(c('4')*A)*C
    beta=(c('2')*C)/((-B)+disc.sqrt());b2=beta*beta
    return c('1000000')*(b2*b2)

def boundary23(T):return c('1000000')*((b1+b2*T)+(b3*T)*T)

def check(name,func,start,end):
    # Cover the full declared temperature interval, padded 1e-10 K for input
    # representation at binary64 endpoint constants. T itself is exact here.
    a=D(start)-D('1e-10');end=D(end)+D('1e-10');worst=D(0);count=0
    maxerr=D(0);minp=None
    while a<end:
        b=min(a+D('0.25'),end);res=func(Bound(a,b,D(0)))
        assert res.lo>0 and res.lo>res.err
        guard=max(D('1e-6'),down(lambda:D('1e-8')*(res.lo-res.err)))
        ratio=up(lambda:res.err/guard)
        worst=max(worst,ratio);maxerr=max(maxerr,res.err);minp=res.lo if minp is None else min(minp,res.lo)
        assert ratio<D('0.01'),(name,a,b,res,ratio)
        a=b;count+=1
    print(name,'cells',count,'max error Pa',maxerr,'max error/guard',worst,'min pressure bound Pa',minp)


def saturation_slope(temperature):
    """Enclose the analytic pressure derivative in Pa/K."""
    delta = temperature - n10
    theta = temperature + n9 / delta
    theta2 = theta * theta
    two = c('2')
    a = (theta2 + n1 * theta) + n2
    b = (n3 * theta2 + n4 * theta) + n5
    cc = (n6 * theta2 + n7 * theta) + n8
    sqrt_discriminant = (b * b - (c('4') * a) * cc).sqrt()
    beta = (two * cc) / (-b + sqrt_discriminant)
    beta2 = beta * beta

    theta_prime = c('1') - n9 / (delta * delta)
    a_prime = (two * theta + n1) * theta_prime
    b_prime = (two * n3 * theta + n4) * theta_prime
    c_prime = (two * n6 * theta + n7) * theta_prime
    # The Eq. 30 root satisfies 2*A*beta+B = -sqrt(discriminant).
    beta_prime = (a_prime * beta2 + b_prime * beta + c_prime) / sqrt_discriminant
    return c('4000000') * beta2 * beta * beta_prime


def check_saturation_monotonicity():
    lower = D('273.16')
    end = D('623.15')
    minimum = D('Infinity')
    maximum = D('-Infinity')
    cells = 0
    while lower < end:
        upper = min(lower + D('0.25'), end)
        slope = saturation_slope(Bound(lower, upper, D(0)))
        assert slope.lo > 0, (lower, upper, slope)
        minimum = min(minimum, slope.lo)
        maximum = max(maximum, slope.hi)
        lower = upper
        cells += 1
    print('R4 analytic slope Pa/K:', cells, 'cells, enclosed by', minimum, maximum)


if __name__=='__main__':
    check('R4',saturation,'273.16','623.15')
    check('B23',boundary23,'623.15','863.15')
    check_saturation_monotonicity()
