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

export interface WorkstationTerminalRenderState {
  /** Subtle screen illumination level from 0 (idle) to 1 (activated). */
  illumination: number;
  /** Subtle restrained hover emphasis on the idle START prompt (0..1). */
  hoverProgress: number;
  /** Opacity of the minimal idle START prompt. */
  startPromptOpacity: number;
  /** Opacity of the command execution block before transitioning to initialising. */
  commandBlockOpacity: number;
  /** Opacity of the automated command prompt line (`> /start`). */
  promptOpacity: number;
  /** Number of characters of `/start` currently revealed (0..6). */
  typedChars: number;
  /** Opacity of the "COMMAND ACCEPTED" confirmation line. */
  acceptedOpacity: number;
  /** Opacity of the "INITIALISING HUMAN FUTURES ARCHIVE..." state. */
  initialisingOpacity: number;
  /** Subtle hairline indicator progress (0..1) during initialisation. */
  initProgress: number;
  /** Whether the restrained cursor is currently visible during command input. */
  cursorVisible: boolean;
}

export const TERMINAL_CANVAS_WIDTH = 1600;
export const TERMINAL_CANVAS_HEIGHT = 675;

/**
 * Draws the clean dark-graphite workstation monitor surface onto a 2D canvas.
 * Displays the minimal `START` prompt at rest and transitions cleanly through
 * `/start`, `COMMAND ACCEPTED`, and `INITIALISING HUMAN FUTURES ARCHIVE...`
 * without decorative HUD borders, corner brackets, or synthetic telemetry.
 */
export function drawWorkstationTerminalCanvas(
  ctx: CanvasRenderingContext2D,
  state: WorkstationTerminalRenderState
): void {
  const w = TERMINAL_CANVAS_WIDTH;
  const h = TERMINAL_CANVAS_HEIGHT;
  const illum = Math.max(0, Math.min(1, state.illumination));
  const hover = Math.max(0, Math.min(1, state.hoverProgress));
  const lightBoost = Math.min(1, illum + hover * 0.28);

  // Clean dark-graphite screen surface with subtle depth radial gradient
  const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 48, w * 0.5, h * 0.5, 860);
  const centerR = Math.round(17 + lightBoost * 10);
  const centerG = Math.round(22 + lightBoost * 13);
  const centerB = Math.round(31 + lightBoost * 17);
  const edgeR = Math.round(9 + illum * 4);
  const edgeG = Math.round(12 + illum * 5);
  const edgeB = Math.round(17 + illum * 7);
  bgGrad.addColorStop(0.0, `rgb(${centerR}, ${centerG}, ${centerB})`);
  bgGrad.addColorStop(1.0, `rgb(${edgeR}, ${edgeG}, ${edgeB})`);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft ambient center lift when hovered or active
  if (lightBoost > 0.01) {
    const glowGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 24, w * 0.5, h * 0.5, 460);
    glowGrad.addColorStop(0.0, `rgba(196, 216, 236, ${(0.075 * lightBoost).toFixed(4)})`);
    glowGrad.addColorStop(1.0, "rgba(196, 216, 236, 0)");
    ctx.fillStyle = glowGrad;
    ctx.fillRect(0, 0, w, h);
  }

  const monoFont = '"IBM Plex Mono", "Consolas", "SFMono-Regular", ui-monospace, monospace';
  const labelFont = '"Barlow Semi Condensed", "DM Sans", "Segoe UI", sans-serif';
  const sansFont = '"DM Sans", "Segoe UI", system-ui, sans-serif';

  // Stage 1: Clean minimal interactive START prompt with subtle idle framing text
  if (state.startPromptOpacity > 0.005) {
    const sAlpha = state.startPromptOpacity;
    const cx = w * 0.5;
    const cy = h * 0.5 - 24;
    const btnW = 312;
    const btnH = 86;
    const btnX = cx - btnW * 0.5;
    const btnY = cy - btnH * 0.5;

    ctx.fillStyle = `rgba(22, 27, 36, ${((0.54 + hover * 0.32) * sAlpha).toFixed(4)})`;
    ctx.fillRect(btnX, btnY, btnW, btnH);

    ctx.strokeStyle = `rgba(207, 214, 223, ${((0.36 + hover * 0.44) * sAlpha).toFixed(4)})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(btnX, btnY, btnW, btnH);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = `rgba(238, 241, 244, ${((0.90 + hover * 0.10) * sAlpha).toFixed(4)})`;
    ctx.font = `500 38px ${labelFont}`;
    ctx.fillText("START", cx, cy + 2);

    ctx.fillStyle = `rgba(212, 220, 230, ${(0.82 * sAlpha).toFixed(4)})`;
    ctx.font = `400 28px ${sansFont}`;
    ctx.fillText("Three futures. One is already starting\u2026", cx, cy + 88);

    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
  }

  // Stage 2A: Direct `/start` command reveal & acceptance
  if (state.commandBlockOpacity > 0.005) {
    const blockAlpha = state.commandBlockOpacity;
    const textX = 460;

    if (state.promptOpacity > 0.005) {
      const pAlpha = state.promptOpacity * blockAlpha;
      const cmd = "/start".slice(0, Math.max(0, Math.min(6, Math.round(state.typedChars))));
      const promptStr = `> ${cmd}`;
      ctx.font = `500 30px ${monoFont}`;
      ctx.fillStyle = `rgba(234, 244, 254, ${(0.94 * pAlpha).toFixed(4)})`;
      ctx.fillText(promptStr, textX, 314);

      if (state.cursorVisible && state.acceptedOpacity < 0.35) {
        const pw = ctx.measureText(promptStr).width;
        ctx.fillStyle = `rgba(234, 244, 254, ${(0.88 * pAlpha).toFixed(4)})`;
        ctx.fillRect(textX + pw + 10, 290, 12, 27);
      }
    }

    if (state.acceptedOpacity > 0.005) {
      const aAlpha = state.acceptedOpacity * blockAlpha;
      ctx.fillStyle = `rgba(236, 244, 252, ${(0.95 * aAlpha).toFixed(4)})`;
      ctx.font = `500 26px ${monoFont}`;
      ctx.fillText("COMMAND ACCEPTED", textX, 382);
    }
  }

  // Stage 2B: Smooth transition into archive initialisation
  if (state.initialisingOpacity > 0.005) {
    const iAlpha = state.initialisingOpacity;
    const cx = w * 0.5;

    ctx.textAlign = "center";
    ctx.fillStyle = `rgba(236, 244, 252, ${(0.95 * iAlpha).toFixed(4)})`;
    ctx.font = `500 26px ${monoFont}`;
    ctx.fillText("INITIALISING HUMAN FUTURES ARCHIVE...", cx, 328);

    const barW = 420;
    const barX = cx - barW * 0.5;
    const barY = 364;
    ctx.fillStyle = `rgba(166, 188, 210, ${(0.18 * iAlpha).toFixed(4)})`;
    ctx.fillRect(barX, barY, barW, 2);

    const fillW = barW * Math.max(0.08, Math.min(1, state.initProgress));
    ctx.fillStyle = `rgba(224, 236, 248, ${(0.76 * iAlpha).toFixed(4)})`;
    ctx.fillRect(barX, barY, fillW, 2);

    ctx.textAlign = "left";
  }
}

/**
 * Generates the initial idle workstation display CanvasTexture using default standby state.
 */
export function createWorkstationScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = TERMINAL_CANVAS_WIDTH;
  canvas.height = TERMINAL_CANVAS_HEIGHT;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    drawWorkstationTerminalCanvas(ctx, {
      illumination: 0,
      hoverProgress: 0,
      startPromptOpacity: 1,
      commandBlockOpacity: 0,
      promptOpacity: 0,
      typedChars: 0,
      acceptedOpacity: 0,
      initialisingOpacity: 0,
      initProgress: 0,
      cursorVisible: true,
    });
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

/**
 * Generates deterministic fine brushed-titanium roughness and micro-bump maps
 * for realistic anisotropic-style metallic highlights and subtle surface imperfections.
 */
export function createBrushedMetalMaps(size = 512): {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const roughCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  roughCanvas.width = bumpCanvas.width = size;
  roughCanvas.height = bumpCanvas.height = size;

  const rCtx = roughCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  if (rCtx && bCtx) {
    const rand = createSeededRng(4242);
    const rImg = rCtx.createImageData(size, size);
    const bImg = bCtx.createImageData(size, size);

    // Precompute row-wise brushed metallic streaks + tiny random surface micro-specks
    const rowStreak = new Float32Array(size);
    for (let y = 0; y < size; y++) {
      rowStreak[y] = (rand() - 0.5) * 28 + Math.sin(y * 0.35) * 7;
    }

    for (let y = 0; y < size; y++) {
      const streak = rowStreak[y];
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const fineRipple = Math.sin(x * 0.08 + y * 0.9) * 6 + (rand() - 0.5) * 9;
        const pit = rand() > 0.996 ? -18 : 0;

        const rVal = Math.max(58, Math.min(138, Math.round(92 + streak * 0.7 + fineRipple * 0.6)));
        rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = rVal;
        rImg.data[idx + 3] = 255;

        const bVal = Math.max(40, Math.min(220, Math.round(128 + streak * 1.15 + fineRipple + pit)));
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bVal;
        bImg.data[idx + 3] = 255;
      }
    }

    rCtx.putImageData(rImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  [roughnessMap, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    t.anisotropy = 8;
    t.needsUpdate = true;
  });

  return { roughnessMap, bumpMap };
}

/**
 * Generates subtle optical surface variation and faint perimeter frosted micro-grain
 * for the smoked-glass archive folio leaf.
 */
export function createSmokedGlassMaps(size = 512): {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const roughCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  roughCanvas.width = bumpCanvas.width = size;
  roughCanvas.height = bumpCanvas.height = size;

  const rCtx = roughCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  if (rCtx && bCtx) {
    const rand = createSeededRng(7717);
    const rImg = rCtx.createImageData(size, size);
    const bImg = bCtx.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      const ny = Math.abs((y / size) * 2 - 1);
      for (let x = 0; x < size; x++) {
        const nx = Math.abs((x / size) * 2 - 1);
        const edge = Math.max(nx, ny);
        const edgeFrost = Math.max(0, (edge - 0.84) / 0.16) * 48;
        const micro = (rand() - 0.5) * 6;
        const idx = (y * size + x) * 4;

        const rVal = Math.max(22, Math.min(125, Math.round(34 + edgeFrost + micro)));
        rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = rVal;
        rImg.data[idx + 3] = 255;

        const bVal = Math.max(96, Math.min(160, Math.round(128 + micro * 1.6)));
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bVal;
        bImg.data[idx + 3] = 255;
      }
    }

    rCtx.putImageData(rImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  [roughnessMap, bumpMap].forEach((t) => {
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.anisotropy = 8;
    t.needsUpdate = true;
  });

  return { roughnessMap, bumpMap };
}

/**
 * Generates an understated dark-titanium engraved label plate texture for the 3D archive folder.
 */
export function createFolderEngravingTexture(text = "Three futures, 2035"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, 512, 96);
    ctx.fillStyle = "rgba(28, 34, 44, 0.84)";
    ctx.fillRect(0, 0, 512, 96);

    ctx.strokeStyle = "rgba(207, 214, 223, 0.34)";
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, 508, 92);

    ctx.fillStyle = "rgba(238, 241, 244, 0.92)";
    ctx.font = '500 30px "Barlow Semi Condensed", "DM Sans", system-ui, sans-serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 24, 50);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}
