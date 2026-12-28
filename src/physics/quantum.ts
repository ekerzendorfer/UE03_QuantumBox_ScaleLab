/**
 * Pure physics calculation engine matching the UE 03 Physical Chemistry II worksheet
 * (FH IMC Krems, Bachelor Applied Chemistry).
 */

export const CONSTANTS = {
  // Full precision matching UE 03 worksheet constants (6.626e-34, 2.9979e8, 9.109e-31, 1.673e-27, 1.602e-19)
  h: 6.62607015e-34, // J s
  c: 2.99792458e8,   // m s^-1
  m_e: 9.1093837e-31,// kg
  m_p: 1.67262192e-27,// kg
  eV: 1.602176634e-19,// J (also elementary charge e in C)
} as const;

export interface Box1DResult {
  N: number;
  L_nm: number;
  L_m: number;
  nHomo: number;
  nLumo: number;
  quantumFactor: number; // nLumo^2 - nHomo^2 = 2*nHomo + 1
  E1_J: number;          // h^2 / (8 * m_e * L^2)
  deltaE_J: number;
  deltaE_eV: number;
  lambda_m: number;
  lambda_nm: number;
}

export function compute1DBox(N: number, L_nm: number): Box1DResult {
  const nHomo = Math.floor(N / 2);
  const nLumo = nHomo + 1;
  const quantumFactor = nLumo * nLumo - nHomo * nHomo;
  const L_m = L_nm * 1e-9;
  const E1_J = (CONSTANTS.h * CONSTANTS.h) / (8 * CONSTANTS.m_e * L_m * L_m);
  const deltaE_J = quantumFactor * E1_J;
  const deltaE_eV = deltaE_J / CONSTANTS.eV;
  const lambda_m = (CONSTANTS.h * CONSTANTS.c) / deltaE_J;
  const lambda_nm = lambda_m * 1e9;
  return {
    N,
    L_nm,
    L_m,
    nHomo,
    nLumo,
    quantumFactor,
    E1_J,
    deltaE_J,
    deltaE_eV,
    lambda_m,
    lambda_nm,
  };
}

export interface Box2DLevel {
  nx: number;
  ny: number;
  label: string;
  energy_J: number;
  energy_eV: number;
  inUnitsOfE0: number; // E / (h^2 / (8 m_e Lx^2))
}

export interface Box2DResult {
  Lx_nm: number;
  Ly_nm: number;
  E0_J: number;
  E0_eV: number;
  isDegenerate: boolean;
  levels: Box2DLevel[];
}

export function compute2DBox(Lx_nm: number, Ly_nm: number): Box2DResult {
  const Lx_m = Lx_nm * 1e-9;
  const Ly_m = Ly_nm * 1e-9;
  const prefactor = (CONSTANTS.h * CONSTANTS.h) / (8 * CONSTANTS.m_e);
  const E0_J = prefactor / (Lx_m * Lx_m);
  const E0_eV = E0_J / CONSTANTS.eV;
  const ratio = Lx_nm / Ly_nm;
  const pairs: Array<[number, number]> = [
    [1, 1],
    [1, 2],
    [2, 1],
    [2, 2],
  ];
  const levels: Box2DLevel[] = pairs.map(([nx, ny]) => {
    const inUnitsOfE0 = nx * nx + ny * ny * ratio * ratio;
    const energy_J = inUnitsOfE0 * E0_J;
    return {
      nx,
      ny,
      label: `(${nx},${ny})`,
      energy_J,
      energy_eV: energy_J / CONSTANTS.eV,
      inUnitsOfE0,
    };
  });
  const isDegenerate = Math.abs(Lx_nm - Ly_nm) < 1e-9;
  return {
    Lx_nm,
    Ly_nm,
    E0_J,
    E0_eV,
    isDegenerate,
    levels,
  };
}

export interface Box3DResult {
  Lx_nm: number;
  Ly_nm: number;
  Lz_nm: number;
  E111_J: number;
  E111_eV: number;
  shortestEdge_nm: number;
  shortestEdgeAxis: 'x' | 'y' | 'z';
  shortestEdge1D_J: number;
  shortestEdge1D_eV: number;
  sharesPct: { x: number; y: number; z: number };
  strictlyExceedsShortest: boolean;
}

export function compute3DBox(Lx_nm: number, Ly_nm: number, Lz_nm: number): Box3DResult {
  const prefactor = (CONSTANTS.h * CONSTANTS.h) / (8 * CONSTANTS.m_e);
  const invX2 = 1 / ((Lx_nm * 1e-9) ** 2);
  const invY2 = 1 / ((Ly_nm * 1e-9) ** 2);
  const invZ2 = 1 / ((Lz_nm * 1e-9) ** 2);
  const sumInv2 = invX2 + invY2 + invZ2;
  const E111_J = prefactor * sumInv2;

  let shortestEdge_nm = Lx_nm;
  let shortestEdgeAxis: 'x' | 'y' | 'z' = 'x';
  if (Ly_nm < shortestEdge_nm) {
    shortestEdge_nm = Ly_nm;
    shortestEdgeAxis = 'y';
  }
  if (Lz_nm < shortestEdge_nm) {
    shortestEdge_nm = Lz_nm;
    shortestEdgeAxis = 'z';
  }
  const shortestEdge1D_J = prefactor / ((shortestEdge_nm * 1e-9) ** 2);

  return {
    Lx_nm,
    Ly_nm,
    Lz_nm,
    E111_J,
    E111_eV: E111_J / CONSTANTS.eV,
    shortestEdge_nm,
    shortestEdgeAxis,
    shortestEdge1D_J,
    shortestEdge1D_eV: shortestEdge1D_J / CONSTANTS.eV,
    sharesPct: {
      x: (invX2 / sumInv2) * 100,
      y: (invY2 / sumInv2) * 100,
      z: (invZ2 / sumInv2) * 100,
    },
    strictlyExceedsShortest: E111_J > shortestEdge1D_J,
  };
}

export interface HeisenbergResult {
  mass_kg: number;
  dx_m: number;
  denom: number;      // 4 * pi * m * dx
  dvMin_ms: number;   // h / (4 * pi * m * dx)
  percentOfC: number;
}

export function computeHeisenberg(mass_kg: number, dx_m: number): HeisenbergResult {
  const denom = 4 * Math.PI * mass_kg * dx_m;
  const dvMin_ms = CONSTANTS.h / denom;
  const percentOfC = (dvMin_ms / CONSTANTS.c) * 100;
  return {
    mass_kg,
    dx_m,
    denom,
    dvMin_ms,
    percentOfC,
  };
}

export interface DeBroglieResult {
  U_V: number;
  Ekin_J: number;
  Ekin_eV: number;
  p_kgms: number;
  lambda_m: number;
  lambda_pm: number;
  misconceptionLambda_pm: number; // anchored at 100 V with U^-1 scaling
}

export function computeDeBroglie(U_V: number): DeBroglieResult {
  const Ekin_J = CONSTANTS.eV * U_V;
  const p_kgms = Math.sqrt(2 * CONSTANTS.m_e * Ekin_J);
  const lambda_m = CONSTANTS.h / p_kgms;
  const lambda_pm = lambda_m * 1e12;
  const lambda100_pm = (CONSTANTS.h / Math.sqrt(2 * CONSTANTS.m_e * CONSTANTS.eV * 100)) * 1e12;
  const misconceptionLambda_pm = lambda100_pm * (100 / U_V);
  return {
    U_V,
    Ekin_J,
    Ekin_eV: U_V,
    p_kgms,
    lambda_m,
    lambda_pm,
    misconceptionLambda_pm,
  };
}
