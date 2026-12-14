/**
 * Interactive Mosaic Block Shader untuk ScrollRuler (`Violet Blocks` pattern, palet aksen web).
 * Digerakkan oleh satu jam Anime.js (zero duplicate rAF loop) dengan WebGL sebagai mesin utama
 * dan fallback 2D Canvas otomatis apabila WebGL tidak tersedia atau konteks terputus.
 */

export interface BlockShaderFrame {
  time: number;
  revealPx: number;
  zoomP: number;
  scrollProgress: number;
  velocity: number;
  needleNormY: number;
  pointerNormY: number;
  pointerActive: number;
  footerNormTop: number;
}

const VERTEX_SHADER = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform vec2 uResolution;
uniform float uDpr;
uniform float uTime;
uniform float uRevealW;
uniform float uZoomP;
uniform float uScrollProgress;
uniform float uVelocity;
uniform float uNeedleY;
uniform float uPointerY;
uniform float uPointerActive;
uniform float uFooterTop;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.63;
  for (int i = 0; i < 2; i++) {
    value += amp * valueNoise(p);
    p = p * 2.04 + vec2(13.7, -9.2);
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  float fromRight = uResolution.x - px.x;

  float cellPx = 8.0 * uDpr;
  vec2 gridCoord = vec2(fromRight, px.y) / cellPx;
  vec2 cellId = floor(gridCoord);
  vec2 cellUv = fract(gridCoord);

  // Bentuk balok persegi dengan sudut halus & celah grid antar blok
  vec2 q = abs(cellUv - 0.5) - vec2(0.35);
  float blockDist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.065;
  float blockMask = 1.0 - smoothstep(-0.045, 0.045, blockDist);
  if (blockMask <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 cellCenterPx = (cellId + 0.5) * cellPx;
  float cellNormY = clamp(cellCenterPx.y / max(1.0, uResolution.y), 0.0, 1.0);

  // Aliran domain-warped mengikuti progres scroll + kecepatan scroll + kursor
  vec2 scrollAdv = vec2(0.0, uScrollProgress * 2.2);
  vec2 baseCoord = cellId * 0.105 + scrollAdv;

  vec2 warp = vec2(
    fbm(baseCoord + vec2(0.0, uTime * 0.42)),
    fbm(baseCoord + vec2(5.2, 1.3 - uTime * 0.34))
  );
  float field = fbm(baseCoord + warp * 0.8 + vec2(uTime * 0.18, -uTime * 0.24));

  // Reaksi magnetik di sekitar jarum aktif & posisi hover kursor
  float needleDist = abs(cellNormY - uNeedleY) / 0.085;
  float needleGlow = exp(-needleDist * needleDist) * 0.16;
  float ptrDist = abs(cellNormY - uPointerY);
  float ptrGlow = exp(-ptrDist * 13.0) * 0.22 * uPointerActive;
  float ptrRipple =
    sin(ptrDist * 20.0 - uTime * 9.0) *
    0.035 *
    uPointerActive *
    exp(-ptrDist * 8.5);
  float velSurge = uVelocity * needleGlow * 0.45;

  float energy = clamp(field * 1.18 - 0.08 + needleGlow + ptrGlow + ptrRipple + velSurge, 0.0, 1.0);

  // Kuantisasi bertingkat ala <ShaderVioletBlocks /> (4 langkah intensitas tegas)
  float s1 = smoothstep(0.20, 0.33, energy);
  float s2 = smoothstep(0.45, 0.58, energy);
  float s3 = smoothstep(0.69, 0.82, energy);

  // Zona terang (#FDF0D5 Cream -> #669BBC Cerulean -> #1B5A7D Deep Accent)
  vec4 lightCol = vec4(0.992, 0.941, 0.835, 0.0);
  lightCol = mix(lightCol, vec4(0.843, 0.890, 0.910, 0.36), s1);
  lightCol = mix(lightCol, vec4(0.400, 0.608, 0.737, 0.50), s2);
  lightCol = mix(lightCol, vec4(0.106, 0.353, 0.490, 0.56), s3);

  // Zona footer gelap (#003049 Ink -> #0C4363 -> #669BBC -> #FDF0D5 Highlight)
  vec4 darkCol = vec4(0.0, 0.188, 0.286, 0.0);
  darkCol = mix(darkCol, vec4(0.047, 0.263, 0.388, 0.62), s1);
  darkCol = mix(darkCol, vec4(0.400, 0.608, 0.737, 0.80), s2);
  darkCol = mix(darkCol, vec4(0.992, 0.941, 0.835, 0.44), s3);

  float darkZone = smoothstep(uFooterTop - 0.008, uFooterTop + 0.008, cellNormY);
  vec4 tileCol = mix(lightCol, darkCol, darkZone);

  // Smooth morphing horizontal (uRevealW) + dissolve fade per balok agar sisi kiri menyatu alami
  float fadeStart = (26.0 + 6.0 * uZoomP) * uDpr;
  float hFade = 1.0 - smoothstep(fadeStart, uRevealW, cellCenterPx.x);
  hFade *= 1.0 - smoothstep(uRevealW - 2.0 * uDpr, uRevealW, fromRight);
  float vFade =
    smoothstep(0.0, 32.0 * uDpr, cellCenterPx.y) *
    smoothstep(0.0, 32.0 * uDpr, uResolution.y - cellCenterPx.y);

  // Jaga keterbacaan angka tick di sisi paling kanan saat diam
  float restLegibility = mix(0.82, 1.0, uZoomP);
  float finalAlpha = clamp(tileCol.a * blockMask * hFade * vFade * restLegibility, 0.0, 1.0);

  gl_FragColor = vec4(tileCol.rgb * finalAlpha, finalAlpha);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function smoothstep(start: number, end: number, value: number): number {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// Hitung transisi warna sekali agar Canvas 2D tidak meracik ulang warna tiap sel.
function tilePalette(low: number[], mid: number[], high: number[]) {
  return Array.from({ length: 256 }, (_, index) => {
    const energy = index / 255;
    const s2 = smoothstep(0.45, 0.58, energy);
    const s3 = smoothstep(0.69, 0.82, energy);
    const mix = (i: number) => low[i] + (mid[i] - low[i]) * s2 + (high[i] - mid[i]) * s3;
    return {
      color: `rgb(${Math.round(mix(0))}, ${Math.round(mix(1))}, ${Math.round(mix(2))})`,
      alpha: mix(3) * smoothstep(0.2, 0.33, energy),
    };
  });
}

const LIGHT_TILES = tilePalette([215, 227, 232, 0.36], [102, 155, 188, 0.5], [27, 90, 125, 0.56]);
const DARK_TILES = tilePalette([12, 67, 99, 0.62], [102, 155, 188, 0.8], [253, 240, 213, 0.44]);

/**
 * Pengelola shader balok interaktif untuk latar scrollbar.
 * Otomatis memakai WebGL jika didukung atau jatuh kembali ke 2D Canvas dengan tampilan serupa.
 */
export class BlockShaderRenderer {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private ctx2d: CanvasRenderingContext2D | null = null;
  private program: WebGLProgram | null = null;
  private vbo: WebGLBuffer | null = null;
  private widthCss = 0;
  private heightCss = 600;
  private dpr = 1;
  private disposed = false;

  private uniforms: {
    uResolution: WebGLUniformLocation | null;
    uDpr: WebGLUniformLocation | null;
    uTime: WebGLUniformLocation | null;
    uRevealW: WebGLUniformLocation | null;
    uZoomP: WebGLUniformLocation | null;
    uScrollProgress: WebGLUniformLocation | null;
    uVelocity: WebGLUniformLocation | null;
    uNeedleY: WebGLUniformLocation | null;
    uPointerY: WebGLUniformLocation | null;
    uPointerActive: WebGLUniformLocation | null;
    uFooterTop: WebGLUniformLocation | null;
  } | null = null;

  private readonly onContextLost = (event: Event) => {
    event.preventDefault();
    this.gl = null;
    this.program = null;
    this.vbo = null;
    this.uniforms = null;
    if (!this.disposed) {
      this.ctx2d = this.canvas.getContext('2d');
    }
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.canvas.addEventListener('webglcontextlost', this.onContextLost);

    const gl =
      (canvas.getContext('webgl2', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        powerPreference: 'low-power',
      }) as WebGLRenderingContext | null) ??
      (canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        powerPreference: 'low-power',
      }) as WebGLRenderingContext | null);

    if (gl && this.initWebGL(gl)) {
      this.gl = gl;
    } else {
      this.ctx2d = canvas.getContext('2d');
    }
  }

  private initWebGL(gl: WebGLRenderingContext): boolean {
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return false;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return false;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return false;
    }

    const vbo = gl.createBuffer();
    if (!vbo) {
      gl.deleteProgram(program);
      return false;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.useProgram(program);

    this.program = program;
    this.vbo = vbo;
    this.uniforms = {
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uDpr: gl.getUniformLocation(program, 'uDpr'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uRevealW: gl.getUniformLocation(program, 'uRevealW'),
      uZoomP: gl.getUniformLocation(program, 'uZoomP'),
      uScrollProgress: gl.getUniformLocation(program, 'uScrollProgress'),
      uVelocity: gl.getUniformLocation(program, 'uVelocity'),
      uNeedleY: gl.getUniformLocation(program, 'uNeedleY'),
      uPointerY: gl.getUniformLocation(program, 'uPointerY'),
      uPointerActive: gl.getUniformLocation(program, 'uPointerActive'),
      uFooterTop: gl.getUniformLocation(program, 'uFooterTop'),
    };
    return true;
  }

  resize(widthCss: number, heightCss: number, dpr: number): void {
    if (this.disposed) return;
    const safeDpr = Math.max(1, Math.min(2, dpr || 1));
    const nextW = Math.max(1, Math.round(widthCss));
    const nextH = Math.max(1, Math.round(heightCss));
    const pxW = Math.max(1, Math.round(nextW * safeDpr));
    const pxH = Math.max(1, Math.round(nextH * safeDpr));

    this.widthCss = nextW;
    this.heightCss = nextH;
    this.dpr = safeDpr;

    if (this.canvas.width !== pxW || this.canvas.height !== pxH) {
      this.canvas.width = pxW;
      this.canvas.height = pxH;
    }

    if (this.gl) {
      this.gl.viewport(0, 0, pxW, pxH);
    }
  }

  getEngineKind(): 'webgl' | '2d' {
    return this.gl && this.program && this.uniforms ? 'webgl' : '2d';
  }

  render(frame: BlockShaderFrame): void {
    if (this.disposed) return;

    if (this.gl && this.program && this.uniforms && !this.gl.isContextLost()) {
      const gl = this.gl;
      const u = this.uniforms;
      const pxW = this.canvas.width;
      const pxH = this.canvas.height;

      gl.useProgram(this.program);
      gl.uniform2f(u.uResolution, pxW, pxH);
      gl.uniform1f(u.uDpr, this.dpr);
      gl.uniform1f(u.uTime, frame.time);
      gl.uniform1f(u.uRevealW, frame.revealPx * this.dpr);
      gl.uniform1f(u.uZoomP, frame.zoomP);
      gl.uniform1f(u.uScrollProgress, frame.scrollProgress);
      gl.uniform1f(u.uVelocity, frame.velocity);
      gl.uniform1f(u.uNeedleY, frame.needleNormY);
      gl.uniform1f(u.uPointerY, frame.pointerNormY);
      gl.uniform1f(u.uPointerActive, frame.pointerActive);
      gl.uniform1f(u.uFooterTop, frame.footerNormTop);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return;
    }

    if (this.ctx2d) {
      this.render2D(frame);
    }
  }

  private render2D(frame: BlockShaderFrame): void {
    const ctx = this.ctx2d;
    if (!ctx) return;

    const w = this.widthCss;
    const h = this.heightCss;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cellSize = 8;
    const blockSize = 6.2;
    const cols = Math.ceil(frame.revealPx / cellSize);
    const rows = Math.ceil(h / cellSize);
    const t = frame.time;
    const fadeStart = 26 + 6 * frame.zoomP;
    const restGain = 0.82 + frame.zoomP * 0.18;
    ctx.beginPath();
    ctx.rect(w - frame.revealPx, 0, frame.revealPx, h);
    ctx.clip();

    for (let row = 0; row < rows; row++) {
      const cy = (row + 0.5) * cellSize;
      const normY = cy / Math.max(1, h);
      const tiles = normY >= frame.footerNormTop ? DARK_TILES : LIGHT_TILES;
      const vFade =
        Math.min(1, cy / 32) * Math.min(1, Math.max(0, h - cy) / 32);
      if (vFade <= 0.02) continue;

      const needleGlow =
        Math.exp(-Math.pow((normY - frame.needleNormY) / 0.085, 2)) * 0.16;
      const ptrDist = Math.abs(normY - frame.pointerNormY);
      const ptrGlow =
        Math.exp(-ptrDist * 13) * 0.22 * frame.pointerActive;
      const rowPhase = row * 0.16 + frame.scrollProgress * 4;

      for (let col = 0; col < cols; col++) {
        const fromRight = (col + 0.5) * cellSize;
        if (fromRight >= frame.revealPx) break;

        // Dua gelombang kontinu menjaga pola tetap stabil saat scroll berubah arah.
        const wave =
          0.5 +
          0.23 * Math.sin(col * 0.27 + rowPhase - t) +
          0.12 * Math.sin(col * 0.43 - rowPhase * 1.7 + t * 0.6);
        const energy = wave + needleGlow * (1 + frame.velocity * 0.45) + ptrGlow;
        if (energy <= 0.2) continue;

        const hFade = 1 - smoothstep(fadeStart, frame.revealPx, fromRight);
        const tile = tiles[Math.min(255, Math.round(energy * 255))];
        ctx.globalAlpha = tile.alpha * hFade * vFade * restGain;
        ctx.fillStyle = tile.color;
        const x = w - (col + 1) * cellSize + (cellSize - blockSize) * 0.5;
        const y = row * cellSize + (cellSize - blockSize) * 0.5;
        ctx.fillRect(x, y, blockSize, blockSize);
      }
    }

    ctx.restore();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost);
    if (this.gl) {
      if (this.program) this.gl.deleteProgram(this.program);
      if (this.vbo) this.gl.deleteBuffer(this.vbo);
    }
    this.gl = null;
    this.ctx2d = null;
    this.program = null;
    this.vbo = null;
    this.uniforms = null;
  }
}
