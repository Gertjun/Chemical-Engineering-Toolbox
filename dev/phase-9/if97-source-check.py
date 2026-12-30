"""Independent IF97 Eq. 29 source check (IAPWS R7-97(2012), Tables 34–36)."""

from decimal import Decimal as D, localcontext

n1,n2,n3,n4,n5,n6,n7,n8,n9,n10 = map(D, (
    '1167.0521452767', '-724213.16703206', '-17.073846940092',
    '12020.824702470', '-3232555.0322333', '14.915108613530',
    '-4823.2657361591', '405113.40542057', '-0.23855557567849',
    '650.17534844798',
))

def equation(temperature_k, pressure_pa):
    theta = temperature_k + n9 / (temperature_k - n10)
    beta = (pressure_pa / D(1000000)).sqrt().sqrt()
    return ((theta**2 + n1*theta + n2)*beta**2
            + (n3*theta**2 + n4*theta + n5)*beta
            + n6*theta**2 + n7*theta + n8)

def solve(residual, low, high):
    assert residual(low) * residual(high) < 0
    for _ in range(150):
        middle = (low + high) / 2
        if residual(low) * residual(middle) > 0:
            low = middle
        else:
            high = middle
    return (low + high) / 2

def print_comparison(label, actual, reference):
    tolerance = D(10) ** reference.as_tuple().exponent / 2 + abs(reference)*D('1e-10')
    assert abs(actual - reference) <= tolerance
    print(f'{label}: {actual:.18f}; ref {reference}; delta {actual-reference:.5E}; tolerance {tolerance:.5E}')

with localcontext() as ctx:
    ctx.prec = 55
    for temp, p in [('300','3536.58941'), ('500','2638897.76'), ('600','12344314.6')]:
        t = D(temp)
        print_comparison(f'{t} K', solve(lambda x: equation(t,x),D(0),D(22064000)), D(p))
    for p, temp in [('100000','372.755919'), ('1000000','453.035632'), ('10000000','584.149488')]:
        pressure = D(p)
        print_comparison(f'{pressure} Pa', solve(lambda x: equation(x,pressure), D('273.16'), D('623.15')), D(temp))
    for t in (D('273.16'), D('623.15')):
        print(f'Boundary {t} K: {solve(lambda p: equation(t,p),D(0),D(22064000)):.18f} Pa')
