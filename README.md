# Amer Karim · Kinetic Theory of Gases

The three molecular speeds, the energy each molecule carries, the number density behind a pressure, and Graham's law of diffusion. In Arabic, for the Thanawiya physics course.

**Live:** https://amerkarimhamdy.github.io/Amer-Karim-Kinetic-Theory-of-Gases/

## What it does

Pick a gas and a temperature, and every card works from those two numbers.

1. **The three speeds.** `√(3RT/M)`, `√(8RT/πM)` and `√(2RT/M)` for the chosen gas. Nitrogen at 300 K gives 517, 476 and 422 m/s, which is the order the Maxwell distribution always has.
2. **The energy.** `3/2 kT` per molecule is the same for every gas at that temperature, which is the surprising part of the theory, and the page shows it not changing when the gas changes. The energy of a mole does change, because a diatomic molecule also rotates: `3/2 RT` against `5/2 RT`.
3. **The molecules behind the pressure.** `n = p/kT` gives the number in a cubic metre and in a cubic centimetre, beside the volume one mole takes at the same pressure and temperature, so the same state can be read two ways.
4. **Diffusion.** Graham's law, `√(M₂/M₁)`, with the mass ratio printed next to it so the square root can be seen doing its work. Hydrogen against nitrogen gives 3.73.

A temperature at or below zero kelvin, a pressure of zero or below, and a gas that is not in the list are refused in Arabic.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Kinetic.speeds('n2', 300).rms            // 516.8 m/s
Kinetic.energy('he', 300).perMoleculeJ   // 6.213e-21 J
Kinetic.energy('n2', 300).perMoleJ       // 6235.8 J/mol
Kinetic.density(1e5, 300).perCubicMetre  // 2.41e25
Kinetic.molarVolume(1e5, 298).litres     // 24.79 L
Kinetic.diffusion('h2', 'n2').ratio      // 3.728
```

## Tests

```bash
npm test
```

Fifteen tests with the built-in `node:test` runner: the three speeds of nitrogen at 300 K, their order at three temperatures, the square-root-of-two scaling with temperature, hydrogen against nitrogen, the per-molecule energy being the same for two different gases, the monatomic and diatomic mole energies, the number density at 100 kPa, the density and pressure agreeing both ways, the molar volume at two standard states, Graham's law both ways round, eight refusals with their Arabic messages, the five gases and their formulas, the constants, the library in a bare `vm` context, and the page loading that same library without carrying the constants itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
