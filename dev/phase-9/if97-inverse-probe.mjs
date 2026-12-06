// Development probe for the T08 pressure inverse in T08-SPEC.md.
// IAPWS R7-97(2012), Eq. 30 and Table 34.
// Attribution: International Association for the Properties of Water and Steam.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const minTemperature = 273.16;
const maxTemperature = 623.15;
const minPressure = 611.6570000106667;
const maxPressure = 16529164.252604626;
const maxWidth = 1e-10;

function rawPressure(temperature) {
  const theta = temperature - 0.23855557567849 / (temperature - 650.17534844798);
  const theta2 = theta * theta;
  const a = (theta2 + 1167.0521452767 * theta) - 724213.16703206;
  const b = (-17.073846940092 * theta2 + 12020.824702470 * theta) - 3232555.0322333;
  const c = (14.915108613530 * theta2 - 4823.2657361591 * theta) + 405113.40542057;
  const beta = (2 * c) / (-b + Math.sqrt(b * b - (4 * a) * c));
  const beta2 = beta * beta;
  return 1e6 * (beta2 * beta2);
}

function invert(pressure) {
  if (!Number.isFinite(pressure) || pressure < minPressure || pressure > maxPressure) {
    return null;
  }
  if (pressure === minPressure) return { temperature: minTemperature };
  if (pressure === maxPressure) return { temperature: maxTemperature };

  let lo = minTemperature;
  let hi = maxTemperature;
  for (let iteration = 0; iteration < 100; iteration += 1) {
    const width = hi - lo;
    const temperature = lo + width / 2;
    const calculated = rawPressure(temperature);
    if (!Number.isFinite(calculated)) return null;
    const residual = Math.abs(calculated - pressure);
    if (width <= maxWidth && residual <= 1e-10 * Math.max(pressure, 1)
      && temperature > minTemperature && temperature < maxTemperature) {
      return { temperature, width, residual };
    }
    if (temperature === lo || temperature === hi) return null;
    if (calculated < pressure) lo = temperature;
    else hi = temperature;
  }
  return null;
}

function adjacent(positiveValue, direction) {
  const buffer = new ArrayBuffer(8);
  const view = new DataView(buffer);
  view.setFloat64(0, positiveValue);
  view.setBigUint64(0, view.getBigUint64(0) + direction);
  return view.getFloat64(0);
}

for (const [pressure, temperature, direction] of [
  [minPressure, minTemperature, 1n],
  [maxPressure, maxTemperature, -1n],
]) {
  assert.deepEqual(invert(pressure), { temperature });
  assert.equal(invert(adjacent(pressure, -direction)), null);
  const interior = adjacent(pressure, direction);
  const result = invert(interior);
  assert.ok(result && result.temperature > minTemperature && result.temperature < maxTemperature);
  console.log({ pressure: interior, ...result });
}

for (const invalid of [NaN, Infinity, -Infinity, '100000', null, 0]) {
  assert.equal(invert(invalid), null);
}

const fixtures = JSON.parse(readFileSync(new URL('./fixtures/if97-fixtures.json', import.meta.url), 'utf8'));
for (const [pressureText, temperatureText] of fixtures.publishedSaturationTemperature) {
  const result = invert(Number(pressureText));
  const reference = Number(temperatureText);
  const halfLastDigit = 0.5 * 10 ** -temperatureText.split('.')[1].length;
  assert.ok(result && Math.abs(result.temperature - reference) <= halfLastDigit + 1e-10 * reference);
}

// Pressure-spaced probes include the low-pressure portion of the curve.
for (let index = 1; index < 2048; index += 1) {
  const pressure = minPressure * (maxPressure / minPressure) ** (index / 2048);
  assert.ok(invert(pressure), `Inverse failed at ${pressure} Pa`);
}
console.log('PASS: six endpoint cases, six invalid inputs, three published references, 2047 interior pressures');
