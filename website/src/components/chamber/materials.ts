"use client";

import * as THREE from "three";

/**
 * Deterministic pseudo-random generator for reproducible procedural textures.
 */
function createSeededRng(seedValue: number) {
  let seed = seedValue;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * Generates multi-scale honed architectural basalt/slate textures (color + roughness + bump)
 * for concentric floor slabs and curved charcoal walls without external assets.
 */
export function createArchitecturalStoneMaps(
  baseHex: string,
  variance = 16,
  size = 512,
  repeat = 4
): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = roughCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = roughCanvas.height = bumpCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d");
  const rCtx = roughCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  if (cCtx && rCtx && bCtx) {
    const base = new THREE.Color(baseHex);
    const r0 = Math.round(base.r * 255);
    const g0 = Math.round(base.g * 255);
    const b0 = Math.round(base.b * 255);

    const rand = createSeededRng(1337);
    // Build a coarse tileable grid for natural mineral clouding
    const gridN = 32;
    const coarse = new Float32Array(gridN * gridN);
    for (let i = 0; i < coarse.length; i++) coarse[i] = rand();

    const sampleCoarse = (u: number, v: number, freq: number) => {
      const gx = ((u * freq) % gridN + gridN) % gridN;
      const gy = ((v * freq) % gridN + gridN) % gridN;
      const x0 = Math.floor(gx);
      const y0 = Math.floor(gy);
      const x1 = (x0 + 1) % gridN;
      const y1 = (y0 + 1) % gridN;
      const fx = gx - x0;
      const fy = gy - y0;
      const sx = fx * fx * (3 - 2 * fx);
      const sy = fy * fy * (3 - 2 * fy);
      const a = coarse[y0 * gridN + x0];
      const b = coarse[y0 * gridN + x1];
      const c = coarse[y1 * gridN + x0];
      const d = coarse[y1 * gridN + x1];
      return (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy;
    };

    const cImg = cCtx.createImageData(size, size);
    const rImg = rCtx.createImageData(size, size);
    const bImg = bCtx.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      const v = y / size;
      for (let x = 0; x < size; x++) {
        const u = x / size;
        const idx = (y * size + x) * 4;

        const cloud = sampleCoarse(u, v, 8) * 0.65 + sampleCoarse(u, v, 24) * 0.35 - 0.5;
        const fleck = rand() > 0.985 ? (rand() - 0.3) * 14 : 0;
        const micro = (rand() - 0.5) * 6;
        const delta = cloud * variance * 2.1 + fleck + micro;

        cImg.data[idx] = Math.max(0, Math.min(255, r0 + delta));
        cImg.data[idx + 1] = Math.max(0, Math.min(255, g0 + delta));
        cImg.data[idx + 2] = Math.max(0, Math.min(255, b0 + delta + 1));
        cImg.data[idx + 3] = 255;

        const roughVal = Math.max(168, Math.min(242, Math.round(206 - cloud * 38 + micro * 1.4)));
        rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = roughVal;
        rImg.data[idx + 3] = 255;

        const bumpVal = Math.max(0, Math.min(255, Math.round(128 + cloud * 58 + micro * 2)));
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bumpVal;
        bImg.data[idx + 3] = 255;
      }
    }

    cCtx.putImageData(cImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  [map, roughnessMap, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.anisotropy = 8;
    t.needsUpdate = true;
  });
  map.colorSpace = THREE.SRGBColorSpace;

  return { map, roughnessMap, bumpMap };
}

/**
 * Generates a soft architectural radial diffuser texture for the circular ceiling oculus
 * so light falls off smoothly toward the perimeter cove without harsh blown-out white clipping.
 */
export function createOculusDiffuserTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 24, 256, 256, 256);
    grad.addColorStop(0.0, "#cad4df");
    grad.addColorStop(0.55, "#b7c3d0");
    grad.addColorStop(0.86, "#96a4b3");
    grad.addColorStop(1.0, "#6c7988");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a minimalist visual placeholder texture for a contemporary printed newspaper.
 * Contains abstract typographic layout blocks and rules only (no actual article content).
 */
export function createNewspaperTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Matte warm off-white newsprint base
    ctx.fillStyle = "#d9d4c7";
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle paper fiber speckling
    let seed = 9001;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 14000; i++) {
      const x = rand() * 1024;
      const y = rand() * 1024;
      ctx.fillStyle = rand() > 0.5 ? "rgba(60,55,48,0.04)" : "rgba(255,252,245,0.06)";
      ctx.fillRect(x, y, 2, 2);
    }

    // Center fold shadow & crease line (horizontal fold across y = 512)
    const foldGrad = ctx.createLinearGradient(0, 480, 0, 544);
    foldGrad.addColorStop(0, "rgba(0,0,0,0)");
    foldGrad.addColorStop(0.5, "rgba(35,32,28,0.16)");
    foldGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = foldGrad;
    ctx.fillRect(0, 480, 1024, 64);

    const margin = 64;
    const contentW = 1024 - margin * 2;

    // Minimalist masthead bar (abstract horizontal title block, no branding)
    ctx.fillStyle = "#222428";
    ctx.fillRect(margin, 54, contentW, 4);
    ctx.fillRect(margin, 74, 420, 34);
    ctx.fillStyle = "#52565e";
    ctx.fillRect(720, 82, 240, 12);

    ctx.fillStyle = "#222428";
    ctx.fillRect(margin, 128, contentW, 2);
    ctx.fillStyle = "#686c73";
    ctx.fillRect(margin, 140, 180, 10);
    ctx.fillRect(420, 140, 160, 10);
    ctx.fillRect(820, 140, 140, 10);
    ctx.fillStyle = "#222428";
    ctx.fillRect(margin, 160, contentW, 1.5);

    // Lead headline placeholder block
    ctx.fillStyle = "#1c1e22";
    ctx.fillRect(margin, 188, 610, 26);
    ctx.fillRect(margin, 224, 480, 22);
    ctx.fillStyle = "#4d5159";
    ctx.fillRect(margin, 262, 540, 11);

    // Grayscale editorial photo placeholder on upper right
    ctx.fillStyle = "#9aa0a6";
    ctx.fillRect(698, 186, 262, 185);
    ctx.fillStyle = "#7a8087";
    ctx.fillRect(718, 222, 222, 115);
    ctx.fillStyle = "#5c6066";
    ctx.fillRect(698, 382, 210, 8);

    // Column dividers
    const cols = 4;
    const colGap = 24;
    const colW = (contentW - colGap * (cols - 1)) / cols;
    for (let c = 1; c < cols; c++) {
      const rx = margin + c * colW + (c - 0.5) * colGap;
      ctx.fillStyle = "rgba(40,42,46,0.22)";
      ctx.fillRect(rx, 290, 1, 195);
      ctx.fillRect(rx, 548, 1, 410);
    }

    // Abstract body text lines above fold
    for (let c = 0; c < 3; c++) {
      const cx = margin + c * (colW + colGap);
      for (let y = 294; y < 480; y += 14) {
        const lineLen = colW * (0.78 + rand() * 0.22);
        ctx.fillStyle = "rgba(34,36,40,0.62)";
        ctx.fillRect(cx, y, lineLen, 5);
      }
    }
    for (let y = 406; y < 480; y += 14) {
      const cx = margin + 3 * (colW + colGap);
      ctx.fillStyle = "rgba(34,36,40,0.62)";
      ctx.fillRect(cx, y, colW * (0.75 + rand() * 0.24), 5);
    }

    // Lower half columns (below fold)
    ctx.fillStyle = "#222428";
    ctx.fillRect(margin, 536, contentW, 1.5);
    for (let c = 0; c < cols; c++) {
      const cx = margin + c * (colW + colGap);
      // Subheading bar
      ctx.fillStyle = "#202328";
      ctx.fillRect(cx, 558, colW * 0.88, 13);
      ctx.fillRect(cx, 576, colW * 0.65, 11);
      for (let y = 602; y < 948; y += 14) {
        if (y === 742 || y === 756) continue;
        const lineLen = colW * (0.72 + rand() * 0.28);
        ctx.fillStyle = "rgba(36,38,42,0.58)";
        ctx.fillRect(cx, y, lineLen, 5);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a subtle, dark scientific idle interface texture for the central workstation display.
 * No bright colors, no flashy graphics, no simulation previews.
 */
export function createWorkstationScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 540;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Rich dark graphite interface surface with subtle depth vignette
    const bgGrad = ctx.createRadialGradient(640, 270, 60, 640, 270, 680);
    bgGrad.addColorStop(0.0, "#151a23");
    bgGrad.addColorStop(1.0, "#0b0e14");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1280, 540);

    // Subtle fine architectural coordinate grid
    ctx.strokeStyle = "rgba(162, 184, 206, 0.11)";
    ctx.lineWidth = 1;
    for (let x = 40; x < 1280; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 540);
      ctx.stroke();
    }
    for (let y = 40; y < 540; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1280, y);
      ctx.stroke();
    }

    // Crisp outer perimeter frame & L-bracket corner calibration marks
    ctx.strokeStyle = "rgba(196, 212, 228, 0.34)";
    ctx.lineWidth = 1.25;
    ctx.strokeRect(28, 24, 1224, 492);

    ctx.strokeStyle = "rgba(228, 238, 248, 0.72)";
    ctx.lineWidth = 2;
    const corners: Array<[number, number, number, number]> = [
      [28, 24, 1, 1],
      [1252, 24, -1, 1],
      [28, 516, 1, -1],
      [1252, 516, -1, -1],
    ];
    corners.forEach(([x, y, sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(x, y + sy * 18);
      ctx.lineTo(x, y);
      ctx.lineTo(x + sx * 18, y);
      ctx.stroke();
    });

    // Left panel: legible research status & baseline parameter bars
    ctx.fillStyle = "rgba(228, 238, 248, 0.86)";
    ctx.font = "600 15px monospace";
    ctx.fillText("CHAMBER // IDLE STATE", 52, 62);
    ctx.fillStyle = "rgba(182, 200, 218, 0.62)";
    ctx.font = "400 12px monospace";
    ctx.fillText("BASELINE CALIBRATION: NOMINAL", 52, 86);
    ctx.fillText("OBSERVATION MODE: PASSIVE", 52, 106);

    ctx.strokeStyle = "rgba(176, 196, 216, 0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(52, 124);
    ctx.lineTo(290, 124);
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const y = 158 + i * 38;
      ctx.fillStyle = "rgba(165, 186, 208, 0.24)";
      ctx.fillRect(52, y, 228, 2.5);
      const val = 72 + ((i * 47) % 136);
      ctx.fillStyle = "rgba(218, 230, 242, 0.72)";
      ctx.fillRect(52, y, val, 2.5);
      ctx.fillStyle = "rgba(170, 190, 210, 0.52)";
      ctx.fillRect(52 + val - 1.5, y - 3, 3, 8.5);
    }

    // Center scientific orbital diagram & concentric instrumentation rings
    const cx = 640;
    const cy = 270;
    const radii = [54, 102, 152, 192];
    radii.forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle =
        idx === 1
          ? "rgba(226, 236, 246, 0.66)"
          : idx === 2
            ? "rgba(196, 212, 228, 0.44)"
            : "rgba(164, 184, 204, 0.26)";
      ctx.lineWidth = idx === 1 ? 1.8 : 1.1;
      ctx.stroke();
    });

    // Subtle tilted elliptical orbital paths & satellite node markers
    [
      { rx: 176, ry: 68, rot: -0.34, nodeAngle: 0.72 },
      { rx: 176, ry: 68, rot: 0.48, nodeAngle: 3.65 },
    ].forEach((orb) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(orb.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, orb.rx, orb.ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(190, 208, 226, 0.36)";
      ctx.lineWidth = 1.1;
      ctx.stroke();

      const nx = Math.cos(orb.nodeAngle) * orb.rx;
      const ny = Math.sin(orb.nodeAngle) * orb.ry;
      ctx.beginPath();
      ctx.arc(nx, ny, 4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(235, 242, 250, 0.88)";
      ctx.fill();
      ctx.restore();
    });

    // Subtle radial degree calibration ticks
    for (let a = 0; a < 36; a++) {
      const rad = (a * Math.PI * 2) / 36;
      const r1 = a % 3 === 0 ? 140 : 147;
      const r2 = 158;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * r1, cy + Math.sin(rad) * r1);
      ctx.lineTo(cx + Math.cos(rad) * r2, cy + Math.sin(rad) * r2);
      ctx.strokeStyle =
        a % 3 === 0 ? "rgba(224, 234, 244, 0.58)" : "rgba(176, 196, 216, 0.30)";
      ctx.lineWidth = a % 3 === 0 ? 1.5 : 1;
      ctx.stroke();
    }

    // Crisp central reticle crosshair
    ctx.strokeStyle = "rgba(182, 202, 222, 0.34)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 216, cy);
    ctx.lineTo(cx + 216, cy);
    ctx.moveTo(cx, cy - 216);
    ctx.lineTo(cx, cy + 216);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(232, 240, 248, 0.82)";
    ctx.fill();

    // Right panel: harmonic waveform trace & reference baseline readouts
    ctx.fillStyle = "rgba(204, 218, 232, 0.72)";
    ctx.font = "500 13px monospace";
    ctx.fillText("SIGNAL ENVELOPE", 948, 168);

    ctx.strokeStyle = "rgba(220, 232, 244, 0.72)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 0; x <= 264; x += 2) {
      const px = 948 + x;
      const py =
        240 +
        Math.sin(x * 0.045) * 22 * Math.sin(x * 0.012) +
        Math.cos(x * 0.09) * 6;
      if (x === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.strokeStyle = "rgba(165, 186, 208, 0.24)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(948, 240);
    ctx.lineTo(1212, 240);
    ctx.stroke();

    ctx.fillStyle = "rgba(204, 218, 232, 0.72)";
    ctx.font = "400 12px monospace";
    ctx.fillText("COHERENCE INDEX  0.994", 948, 326);
    ctx.fillStyle = "rgba(176, 194, 212, 0.56)";
    ctx.fillText("NO ACTIVE PROJECTION", 948, 348);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a soft circular radial sprite texture for subtle brain particles.
 */
export function createParticleSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 28);
    grad.addColorStop(0.0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.28, "rgba(228, 236, 245, 0.88)");
    grad.addColorStop(0.55, "rgba(182, 200, 218, 0.22)");
    grad.addColorStop(1.0, "rgba(160, 185, 208, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}
