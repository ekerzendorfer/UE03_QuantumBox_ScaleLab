import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONSTANTS,
  compute1DBox,
  compute2DBox,
  compute3DBox,
  computeHeisenberg,
  computeDeBroglie,
} from './quantum';

test('Checkpoint 1: Hexatriene (N=6, L=0.730 nm) matches UE 03 reference', () => {
  const res = compute1DBox(6, 0.730);
  assert.equal(res.nHomo, 3);
  assert.equal(res.nLumo, 4);
  assert.equal(res.quantumFactor, 7);
  assert.equal((res.deltaE_J / 1e-19).toFixed(2), '7.91');
  assert.equal(Math.round(res.lambda_nm), 251);
});

test('Checkpoint 2: beta-Carotene (N=22, L=2.94 nm) matches UE 03 reference', () => {
  const res = compute1DBox(22, 2.94);
  assert.equal(res.nHomo, 11);
  assert.equal(res.nLumo, 12);
  assert.equal(res.quantumFactor, 23);
  assert.equal((res.deltaE_J / 1e-19).toFixed(2), '1.60');
  assert.equal(Math.round(res.lambda_nm), 1239);
});

test('Checkpoint 3: 3D Box (1.00, 2.00, 3.00 nm) matches UE 03 reference', () => {
  const res = compute3DBox(1.00, 2.00, 3.00);
  assert.equal((res.E111_J / 1e-20).toFixed(2), '8.20');
  assert.equal(res.sharesPct.x.toFixed(1), '73.5');
  assert.equal(res.sharesPct.y.toFixed(1), '18.4');
  assert.equal(res.sharesPct.z.toFixed(1), '8.2');
  assert.equal(res.strictlyExceedsShortest, true);
  assert.equal((res.shortestEdge1D_J / 1e-20).toFixed(2), '6.02');
});

test('Checkpoint 4: Heisenberg Mosquito (1.00 mg, 0.100 mm) matches UE 03 reference', () => {
  const res = computeHeisenberg(1.00e-6, 1.00e-4);
  assert.equal((res.dvMin_ms / 1e-25).toFixed(2), '5.27');
});

test('Checkpoint 5: Heisenberg Proton (m_p, 3.00 fm) matches UE 03 reference', () => {
  const res = computeHeisenberg(CONSTANTS.m_p, 3.00e-15);
  assert.equal((res.dvMin_ms / 1e7).toFixed(2), '1.05');
  assert.equal(res.percentOfC.toFixed(1), '3.5');
});

test('Checkpoint 6: De Broglie electron at 100 V and 400 V matches UE 03 reference', () => {
  const r100 = computeDeBroglie(100);
  const r400 = computeDeBroglie(400);
  assert.equal(r100.lambda_pm.toFixed(1), '122.6');
  assert.equal(r400.lambda_pm.toFixed(1), '61.3');
  assert.ok(Math.abs(r100.lambda_pm / r400.lambda_pm - 2) < 1e-12);
});

test('2D Box degeneracy breaks when Ly increases above Lx', () => {
  const sq = compute2DBox(1.0, 1.0);
  assert.equal(sq.isDegenerate, true);
  const e12Sq = sq.levels.find((l) => l.nx === 1 && l.ny === 2)!;
  const e21Sq = sq.levels.find((l) => l.nx === 2 && l.ny === 1)!;
  assert.equal(e12Sq.inUnitsOfE0, 5);
  assert.equal(e21Sq.inUnitsOfE0, 5);

  const rect = compute2DBox(1.0, 1.4);
  assert.equal(rect.isDegenerate, false);
  const e12Rect = rect.levels.find((l) => l.nx === 1 && l.ny === 2)!;
  const e21Rect = rect.levels.find((l) => l.nx === 2 && l.ny === 1)!;
  assert.ok(e12Rect.energy_J < e21Rect.energy_J, '(1,2) must drop below (2,1) when Ly > Lx');
});
