import React from 'react';

export function splitSci(val: number, decimals = 2): { sign: string; mantissa: string; exp: number } {
  if (!Number.isFinite(val) || val === 0) {
    return { sign: '', mantissa: (0).toFixed(decimals), exp: 0 };
  }
  const sign = val < 0 ? '−' : '';
  const abs = Math.abs(val);
  let exp = Math.floor(Math.log10(abs));
  let mant = abs / Math.pow(10, exp);
  let mantissa = mant.toFixed(decimals);
  if (Number(mantissa) >= 10) {
    mant /= 10;
    exp += 1;
    mantissa = mant.toFixed(decimals);
  }
  return { sign, mantissa, exp };
}

export function SciNum({ value, decimals = 2, unit }: { value: number; decimals?: number; unit?: React.ReactNode }) {
  const { sign, mantissa, exp } = splitSci(value, decimals);
  if (value === 0) {
    return (
      <span>
        0{unit ? <> {unit}</> : null}
      </span>
    );
  }
  const expText = exp < 0 ? `−${Math.abs(exp)}` : `${exp}`;
  return (
    <span>
      {sign}
      {mantissa} &times; 10<sup>{expText}</sup>
      {unit ? <> {unit}</> : null}
    </span>
  );
}

const SUP_MAP: Record<string, string> = {
  '-': '⁻',
  '−': '⁻',
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

export function toSupUnicode(n: number): string {
  return String(n)
    .split('')
    .map((ch) => SUP_MAP[ch] ?? ch)
    .join('');
}

export function fmtSciUnicode(val: number, decimals = 2): string {
  if (!Number.isFinite(val) || val === 0) return '0';
  const { sign, mantissa, exp } = splitSci(val, decimals);
  return `${sign}${mantissa} × 10${toSupUnicode(exp)}`;
}

export function getSpectralRegion(nm: number): { label: string; color: string } {
  if (nm < 380) return { label: 'Ultraviolet (UV)', color: '#6366f1' };
  if (nm < 450) return { label: 'Visible · Violet', color: '#7c3aed' };
  if (nm < 495) return { label: 'Visible · Blue', color: '#2563eb' };
  if (nm < 570) return { label: 'Visible · Green', color: '#16a34a' };
  if (nm < 590) return { label: 'Visible · Yellow', color: '#ca8a04' };
  if (nm < 620) return { label: 'Visible · Orange', color: '#ea580c' };
  if (nm <= 750) return { label: 'Visible · Red', color: '#dc2626' };
  return { label: 'Near-Infrared (Near-IR)', color: '#b45309' };
}
