/*
 * Kinetic theory of gases: the three molecular speeds, the energy each molecule carries,
 * the number density behind a pressure, and Graham's law of diffusion.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Kinetic = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var R = 8.314462618;      // J / (mol K)
  var K = 1.380649e-23;     // J / K
  var NA = 6.02214076e23;   // 1 / mol

  var GASES = {
    h2: { nameAr: 'الهيدروجين', formula: 'H2', molarMass: 2.016e-3, diatomic: true },
    he: { nameAr: 'الهيليوم', formula: 'He', molarMass: 4.0026e-3, diatomic: false },
    n2: { nameAr: 'النيتروجين', formula: 'N2', molarMass: 28.014e-3, diatomic: true },
    o2: { nameAr: 'الأكسجين', formula: 'O2', molarMass: 31.998e-3, diatomic: true },
    co2: { nameAr: 'ثاني أكسيد الكربون', formula: 'CO2', molarMass: 44.01e-3, diatomic: true }
  };

  function fail(message) { throw new Error(message); }

  function gas(key) {
    var g = GASES[key];
    if (!g) fail('الغاز لازم يكون من القائمة');
    return { key: key, nameAr: g.nameAr, formula: g.formula, molarMass: g.molarMass, diatomic: g.diatomic };
  }

  function list() {
    return Object.keys(GASES).map(function (k) {
      return { key: k, nameAr: GASES[k].nameAr, formula: GASES[k].formula };
    });
  }

  function temp(value) {
    var t = Number(value);
    if (!isFinite(t) || t <= 0) fail('درجة الحرارة المطلقة لازم تكون أكبر من صفر كلفن');
    return t;
  }

  function positive(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) fail(message);
    return v;
  }

  /* The three speeds that come out of the Maxwell distribution. */
  function speeds(key, tempK) {
    var g = gas(key);
    var t = temp(tempK);
    var rms = Math.sqrt(3 * R * t / g.molarMass);
    var mean = Math.sqrt(8 * R * t / (Math.PI * g.molarMass));
    var probable = Math.sqrt(2 * R * t / g.molarMass);
    return { rms: rms, mean: mean, mostProbable: probable, molarMass: g.molarMass };
  }

  /* Energy: 3/2 kT per molecule for any gas, 3/2 RT per mole for a monatomic one,
     5/2 RT for a diatomic one because it can also rotate. */
  function energy(key, tempK) {
    var g = gas(key);
    var t = temp(tempK);
    var perMolecule = 1.5 * K * t;
    var degrees = g.diatomic ? 5 : 3;  // a linear molecule rotates too, so 5 for CO2 as well as for the diatomic gases
    var perMole = degrees / 2 * R * t;
    return {
      perMoleculeJ: perMolecule,
      perMoleculeEv: perMolecule / 1.602176634e-19,
      perMoleJ: perMole,
      degrees: degrees,
      totalPerMoleJ: degrees / 2 * R * t
    };
  }

  /* p = n k T, with n the number of molecules in a cubic metre. */
  function density(pressurePa, tempK) {
    var p = positive(pressurePa, 'الضغط لازم يكون أكبر من صفر');
    var t = temp(tempK);
    var n = p / (K * t);
    return { perCubicMetre: n, perCubicCm: n / 1e6, molesPerCubicMetre: n / NA };
  }

  /* The pressure a number density would produce at that temperature. */
  function pressureFromDensity(perCubicMetre, tempK) {
    var n = positive(perCubicMetre, 'عدد الجزيئات في المتر المكعب لازم يكون أكبر من صفر');
    var t = temp(tempK);
    return { pressurePa: n * K * t, pressureKpa: n * K * t / 1000 };
  }

  /* Graham's law: the lighter gas diffuses faster, by the square root of the mass ratio. */
  function diffusion(keyA, keyB) {
    var a = gas(keyA);
    var b = gas(keyB);
    var ratio = Math.sqrt(b.molarMass / a.molarMass);
    return { ratio: ratio, lighter: a.molarMass < b.molarMass ? a.nameAr : b.nameAr, massRatio: b.molarMass / a.molarMass };
  }

  /* The volume one mole occupies, which the kinetic theory has to reproduce. */
  function molarVolume(pressurePa, tempK) {
    var p = positive(pressurePa, 'الضغط لازم يكون أكبر من صفر');
    var t = temp(tempK);
    return { litres: R * t / p * 1000 };
  }

  return { R: R, K: K, NA: NA, gases: list, gas: gas, speeds: speeds, energy: energy, density: density,
    pressureFromDensity: pressureFromDensity, diffusion: diffusion, molarVolume: molarVolume };
});
