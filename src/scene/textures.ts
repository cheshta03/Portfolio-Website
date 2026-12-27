import * as THREE from 'three';
import type { LightingMode, PortfolioProfile } from '../types/portfolio';

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeat = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = repeat > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeat > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  if (repeat > 1) {
    tex.repeat.set(repeat, repeat);
  }
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createArchitecturalFloorTexture(
  mode: LightingMode,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  const isDark = mode === 'dusk';
  const baseColor = isDark ? '#12161e' : '#e6e0d5';
  const outerColor = isDark ? '#0b0e14' : '#d8d0c2';

  const grad = ctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.52);
  grad.addColorStop(0, isDark ? '#1d2330' : '#f1ece2');
  grad.addColorStop(0.55, baseColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle mineral stone speckles
  for (let i = 0; i < 4800; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = Math.random() * 1.4 + 0.3;
    const alpha = Math.random() * (isDark ? 0.045 : 0.06);
    ctx.fillStyle =
      Math.random() > 0.5
        ? isDark
          ? `rgba(255,255,255,${alpha})`
          : `rgba(90,78,60,${alpha})`
        : `rgba(0,0,0,${alpha * 0.8})`;
    ctx.fillRect(x, y, r, r);
  }

  // Architectural concentric drafting rings
  ctx.strokeStyle = isDark ? 'rgba(201,164,92,0.16)' : 'rgba(130,96,38,0.18)';
  const radii = [92, 168, 256, 344, 428, 488];
  radii.forEach((radius, idx) => {
    ctx.lineWidth = idx === 1 || idx === 3 ? 1.8 : 1.0;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Subtle radial compass lines
  ctx.strokeStyle = isDark ? 'rgba(244,241,234,0.065)' : 'rgba(23,24,28,0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const inner = i % 3 === 0 ? 92 : 256;
    const outer = i % 6 === 0 ? 488 : 428;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.stroke();
  }

  // Fine architectural degree ticks on primary ring
  ctx.strokeStyle = isDark ? 'rgba(201,164,92,0.28)' : 'rgba(130,96,38,0.32)';
  for (let i = 0; i < 72; i++) {
    const angle = (i / 72) * Math.PI * 2;
    const inner = i % 6 === 0 ? 248 : 252;
    const outer = 262;
    ctx.lineWidth = i % 6 === 0 ? 1.6 : 0.9;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.stroke();
  }

  return configureTexture(canvas, true, maxAnisotropy, 1);
}

export function createBrushedBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const brightness = 112 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${brightness},${brightness},${brightness})`;
    ctx.fillRect(0, y, size, 1);
  }

  return configureTexture(canvas, false, maxAnisotropy, 2);
}

export function createContactShadowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.04,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.24)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return configureTexture(canvas, true, maxAnisotropy, 1);
}

export function createMonolithPlateTexture(
  profile: PortfolioProfile,
  mode: LightingMode,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 512;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const isDark = mode === 'dusk';

  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  if (isDark) {
    bgGrad.addColorStop(0, '#181e29');
    bgGrad.addColorStop(0.5, '#10141c');
    bgGrad.addColorStop(1, '#1a1d24');
  } else {
    bgGrad.addColorStop(0, '#f4f0e8');
    bgGrad.addColorStop(0.5, '#e8e2d6');
    bgGrad.addColorStop(1, '#dfd6c6');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal brushed sheen lines
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.02)' : 'rgba(60,50,35,0.025)';
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }

  // Fine inset brass framing border
  const brass = isDark ? '#c9a45c' : '#96702b';
  ctx.strokeStyle = brass;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(30, 30, w - 60, h - 60);

  ctx.strokeStyle = isDark ? 'rgba(201,164,92,0.28)' : 'rgba(150,112,43,0.32)';
  ctx.lineWidth = 1;
  ctx.strokeRect(42, 42, w - 84, h - 84);

  // Engraved circular crest behind monogram
  ctx.beginPath();
  ctx.arc(w / 2, 224, 92, 0, Math.PI * 2);
  ctx.strokeStyle = isDark ? 'rgba(201,164,92,0.55)' : 'rgba(150,112,43,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(w / 2, 224, 78, 0, Math.PI * 2);
  ctx.strokeStyle = isDark ? 'rgba(244,241,234,0.16)' : 'rgba(23,24,28,0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Initials monogram
  const safeInitials = (profile.initials || profile.fullName.slice(0, 2) || 'IN')
    .slice(0, 2)
    .toUpperCase();
  ctx.fillStyle = brass;
  ctx.font = '600 72px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(safeInitials, w / 2, 228);

  // Hairline divider
  ctx.strokeStyle = isDark ? 'rgba(201,164,92,0.45)' : 'rgba(150,112,43,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 74, 376);
  ctx.lineTo(w / 2 + 74, 376);
  ctx.stroke();

  // Full name
  ctx.fillStyle = isDark ? '#f4f1ea' : '#17181c';
  ctx.font = '600 40px Georgia, serif';
  const nameWords = profile.fullName.trim().split(/\s+/);
  if (nameWords.length >= 2) {
    ctx.fillText(nameWords[0], w / 2, 444);
    ctx.fillText(nameWords.slice(1).join(' '), w / 2, 492);
  } else {
    ctx.fillText(profile.fullName || 'Portfolio', w / 2, 466);
  }

  // Location & craft line
  ctx.fillStyle = isDark ? '#a4aab6' : '#535863';
  ctx.font = '500 20px "DM Sans", sans-serif';
  const shortTag = profile.roleTag.split('·')[0]?.trim() || 'Engineering & Design';
  ctx.fillText(shortTag, w / 2, 566);

  ctx.fillStyle = brass;
  ctx.font = '500 17px "IBM Plex Mono", monospace';
  ctx.fillText(profile.location || 'Portfolio', w / 2, 622);

  // Small bottom LinkedIn mark bar
  ctx.fillStyle = isDark ? 'rgba(244,241,234,0.18)' : 'rgba(23,24,28,0.15)';
  ctx.fillRect(w / 2 - 48, 672, 96, 1.5);
  ctx.fillStyle = isDark ? '#c9ccd4' : '#3a3f48';
  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillText('LINKEDIN PROFILE', w / 2, 698);

  return configureTexture(canvas, true, maxAnisotropy, 1);
}

export function createStationPlaqueTexture(
  indexLabel: string,
  title: string,
  mode: LightingMode,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 512;
  const h = 144;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const isDark = mode === 'dusk';
  ctx.fillStyle = isDark ? '#141922' : '#ebe6dc';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = isDark ? 'rgba(201,164,92,0.55)' : 'rgba(148,108,38,0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.fillStyle = isDark ? '#c9a45c' : '#8c6520';
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(indexLabel, w / 2, 48);

  ctx.fillStyle = isDark ? '#f4f1ea' : '#17181c';
  ctx.font = '600 34px Georgia, serif';
  ctx.fillText(title, w / 2, 96, w - 52);

  return configureTexture(canvas, true, maxAnisotropy, 1);
}
