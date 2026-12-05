# T05 — bron- en fixturevoorbereiding (WP9.3c / V9-06)
5 december 2026. **Preflight, geen toelating tot implementatie.** ET-D17–20 behouden. Geen externe asset, code, figuur of stofdataset overgenomen.
## Bronnen en afleiding
- INL MOOSE, IdealGasMixtureFluidProperties, https://mooseframework.inl.gov/moose/source/fluidproperties/IdealGasMixtureFluidProperties.html, geraadpleegd 2026-12-05, sectie met mass/mole definitions, Dalton, mass-specific additivity, waarschuwing voor incompatibele energie-referenties en entropy of mixing. Dynamische pagina, exacte bronrevisie nog te pinnen; geen kopie van software of tekst in runtime.
- E. Wilhelm, Volumetric Properties: Introduction, Concepts and Selected Applications, RSC 2014, pp. 1–72, DOI 10.1039/9781782627043-00001, https://books.rsc.org/books/edited-volume/1309/chapter/944522/Volumetric-Properties-Introduction-Concepts-and, §1.2 eqs 1.25, 1.29–1.31 en §1.5 bespreking excess enthalpy/volume; gelezen 2026-12-05. Nul volume of mixing is een aanname, niet een universele eigenschap van vloeistoffen. Geen bronasset herverdeeld; uitsluitend eigen massavolumebalans.
- Bestaand geaccepteerd T01-broncontract (docs/phase-6/METHODS.md): R = 8.31446261815324 J/(mol K) via BIPM SI, lokale constante in thermo/calculations.js. Geen nieuwe constante of unit registry.
Eigen afleiding: op uitgebreide basis m_i=n_i M_i, m=sum(m_i), n=sum(n_i), V_gas=nRT/p. Voor additieve vloeistofvolumes V=sum(m_i/rho_i), rho=m/V. Bij geen reactie/faseverandering, compatibele enthalpiereferenties en expliciet verwaarloosde mengenthalpie: H=sum(m_i h_i); afgeleide bij constante p en samenstelling levert Cp=sum(m_i cp_i) uitsluitend wanneer additiviteit over lokaal T-interval geldt. Dit rechtvaardigt geen toepassing op echte non-ideale mengsels, geen viscositeitsregel, geen entropiemodel.
## Voorbereide referenties
Eigen synthetische cases in fixtures/t05-preflight.json. Exacte decimalen/rationale waarden in strings voor reproduceerbare onafhankelijke berekening; geen empirische stofdata of productiecalculator. Referentie op totale massa, hoeveelheid, energie, warmtecapaciteit en volume, niet via toekomstige fraction-weighting implementatie. Python standaardbibliotheek Fraction, gecontroleerd 2026-12-05:
```python
from fractions import Fraction as F
R=F('8.31446261815324')
n=[F(2),F(3)]
M=[F('.02'),F('.04')]
m=[a*b for a,b in zip(n,M)]
mt=sum(m); nt=sum(n)
V=nt*R*300/100000
assert mt/nt==F('0.032')
assert mt/V==F(800000000000000,623584696361493)
assert sum(a*b for a,b in zip(m,[1000,2000]))/mt==1750
assert sum(a*b for a,b in zip(m,[-200000,100000]))/mt==25000
assert sum(a*b for a,b in zip(m,[-300000,100000]))/mt==0
v=F(1,800)+F(3,1200)
assert v==F(3,800) and 4/v==F(3200,3)
```
Mass basis case is the same independent inventory expressed by masses rather than mole amounts; not an additional independent physical model. Pure case follows from mass and volume balance. Permutation, zero component, two-to-ten bounds, duplicate identities, bad reference, unlike phase/state, wrong unit kind, overflow/underflow and both sides of closure boundary still require definitive fixture matrix. Retain V9-06 rtol 1e-12 and fraction closure 1e-12, no silent normalization. Signed enthalpy cancellation/near-zero scaling and handling of input sum within but unequal to unity must be defined before coding, no relaxation; reject rather than generate a misleading result until resolved. Proposed separate variant for ideal gas and additive liquid volume; no inferred liquid cp/h merely from volume additivity. Source/state provenance required for active properties. No assumption of model accuracy based on synthetic results.
## Open before source gate
Exact pinned MOOSE revision or immutable authoritative equivalent, full independent cp/h source verification and enthalpy/reference policy, definitive SI domain and complete fixture manifest (including binary64 conditioning and negative/boundary tests), scientific review as required. No code, no method admission, no change to registry, runtime, storage, schema or Core. Formal weights unchanged.
