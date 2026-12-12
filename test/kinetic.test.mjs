import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Kx from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');
const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('nitrogen at 300 K has an rms speed of 517 m/s', () => {
  const s = Kx.speeds('n2', 300);
  assert.ok(near(s.rms, 516.8, 0.6));
  assert.ok(near(s.mean, 476.2, 0.6));
  assert.ok(near(s.mostProbable, 422.0, 0.6));
});

test('the three speeds keep their order at any temperature', () => {
  [100, 300, 1000].forEach((t) => {
    const s = Kx.speeds('o2', t);
    assert.ok(s.mostProbable < s.mean && s.mean < s.rms);
  });
});

test('doubling the temperature multiplies the speed by the square root of two', () => {
  const a = Kx.speeds('he', 250).rms;
  const b = Kx.speeds('he', 500).rms;
  assert.ok(near(b / a, Math.SQRT2, 1e-12));
});

test('hydrogen is faster than nitrogen at the same temperature', () => {
  assert.ok(Kx.speeds('h2', 300).rms > Kx.speeds('n2', 300).rms);
});

test('each molecule carries 6.2e-21 J at 300 K, whatever the gas', () => {
  const a = Kx.energy('he', 300);
  const b = Kx.energy('co2', 300);
  assert.ok(near(a.perMoleculeJ, 6.213e-21, 1e-23));
  assert.equal(a.perMoleculeJ, b.perMoleculeJ);
  assert.ok(near(a.perMoleculeEv, 0.03878, 0.00005));
});

test('a monatomic mole holds 3/2 RT and a diatomic one 5/2 RT', () => {
  assert.equal(Kx.energy('he', 300).degrees, 3);
  assert.equal(Kx.energy('n2', 300).degrees, 5);
  assert.ok(near(Kx.energy('he', 300).perMoleJ, 3741.5, 1));
  assert.ok(near(Kx.energy('n2', 300).perMoleJ, 6235.8, 1));
});

test('a hundred kilopascals at 300 K holds 2.4e25 molecules in a cubic metre', () => {
  const d = Kx.density(1e5, 300);
  assert.ok(near(d.perCubicMetre, 2.4143e25, 1e22));
  assert.ok(near(d.perCubicCm, 2.4143e19, 1e16));
});

test('the density and the pressure agree both ways', () => {
  const d = Kx.density(1e5, 350);
  const p = Kx.pressureFromDensity(d.perCubicMetre, 350);
  assert.ok(near(p.pressureKpa, 100, 1e-6));
});

test('one mole fills 24.5 litres at 100 kPa and 298 K', () => {
  assert.ok(near(Kx.molarVolume(1e5, 298).litres, 24.79, 0.02));
  assert.ok(near(Kx.molarVolume(101325, 273.15).litres, 22.41, 0.02));
});

test('hydrogen diffuses about 3.7 times faster than nitrogen', () => {
  const d = Kx.diffusion('h2', 'n2');
  assert.ok(near(d.ratio, 3.728, 0.01));
  assert.equal(d.lighter, 'الهيدروجين');
  assert.ok(near(Kx.diffusion('n2', 'h2').ratio, 1 / 3.728, 0.01));
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => Kx.gas('xenon'), /الغاز لازم يكون من القائمة/);
  assert.throws(() => Kx.speeds('n2', 0), /درجة الحرارة المطلقة لازم تكون أكبر من صفر كلفن/);
  assert.throws(() => Kx.speeds('n2', -10), /درجة الحرارة المطلقة/);
  assert.throws(() => Kx.energy('o2', 0), /درجة الحرارة المطلقة/);
  assert.throws(() => Kx.density(0, 300), /الضغط لازم يكون أكبر من صفر/);
  assert.throws(() => Kx.density(1e5, 0), /درجة الحرارة المطلقة/);
  assert.throws(() => Kx.pressureFromDensity(0, 300), /عدد الجزيئات في المتر المكعب لازم يكون أكبر من صفر/);
  assert.throws(() => Kx.molarVolume(-1, 300), /الضغط لازم يكون أكبر من صفر/);
});

test('the five gases are listed with their Arabic names and formulas', () => {
  const names = Kx.gases().map((g) => g.nameAr);
  assert.deepEqual(names, ['الهيدروجين', 'الهيليوم', 'النيتروجين', 'الأكسجين', 'ثاني أكسيد الكربون']);
  assert.equal(Kx.gas('co2').formula, 'CO2');
});

test('the constants are the defined ones', () => {
  assert.equal(Kx.R, 8.314462618);
  assert.equal(Kx.K, 1.380649e-23);
  assert.equal(Kx.NA, 6.02214076e23);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Kinetic);
  assert.ok(near(sandbox.Kinetic.speeds('n2', 300).rms, 516.8, 0.6));
});

test('the page loads the same library and carries no constants of its own', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  ['Kinetic.speeds', 'Kinetic.energy', 'Kinetic.density', 'Kinetic.diffusion', 'Kinetic.molarVolume'].forEach((call) => {
    assert.ok(pageSource.includes(call), 'the page must call ' + call);
  });
  assert.ok(!/8\.314|1\.381|6\.022/.test(pageSource), 'the page must not carry the constants itself');
});
