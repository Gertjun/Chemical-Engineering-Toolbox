"""Development-only generator for the six S03-R06 frozen Decimal references."""
from decimal import Decimal as D, localcontext

CASES = [
    ('exp','0.7','-0.8','0.625','0.3'),
    ('exp','-0.3','2.1','-0.5','-1.2'),
    ('sat','1.2','0.9','0.75','0.4'),
    ('sat','0.8','-0.4','0.9','-0.2'),
    ('sat','1','0.000000000000000001','1','0'),
    ('exp','0.5','8','1','0.9'),
]

def generate():
    with localcontext() as c:
        c.prec = 80
        for model, *inputs in CASES:
            a,b,x,y = map(D, inputs)
            E = (b*x if model == 'exp' else -b*x).exp()
            m = a*E if model == 'exp' else a*(1-E)
            da = E if model == 'exp' else 1-E
            db = a*x*E
            r = m-y
            ab = x*E
            bb = a*x*x*E*(1 if model == 'exp' else -1)
            yield model, inputs, [format(v, '.55g') for v in
                (r,da,db,r*da,r*db,da*da,da*db+r*ab,db*db+r*bb)]

if __name__ == '__main__':
    for record in generate():
        print(record)
