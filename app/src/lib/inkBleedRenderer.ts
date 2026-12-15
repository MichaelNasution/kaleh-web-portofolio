export interface InkBleedFrame {
  progress: number;
  opacity: number;
  isMobile: boolean;
}

const VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;

void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform sampler2D uTex;
uniform float uProgress;
uniform float uOpacity;
uniform float uMobile;
uniform float uAspect;

varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.45);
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
  float amp = 0.55;
  for (int i = 0; i < 3; i++) {
    value += amp * valueNoise(p);
    p = p * 2.07 + vec2(11.3, -7.9);
    amp *= 0.5;
  }
  return value;
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float blotDist(vec2 uv, vec2 center, float startP, float p, float noise, float aspect) {
  float local = clamp((p - startP) / (0.88 - startP), 0.0, 1.0);
  float eased = local * local * (3.0 - 2.0 * local);
  float radius = eased * 0.94;
  float dist = length((uv - center) * vec2(aspect, 1.0));
  float activeBias = mix(0.36, 0.0, smoothstep(0.0, 0.08, local));
  return dist + (noise - 0.5) * 0.24 + activeBias - radius;
}

void main() {
  if (uProgress <= 0.002) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec4 tex = texture2D(uTex, vUv);
  if (tex.a <= 0.01) {
    gl_FragColor = vec4(0.0);
    return;
  }

  // Isolasi titik halftone gelap agar highlight kertas tetap transparan alami.
  float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
  float ink = smoothstep(0.05, 0.82, 1.0 - luma) * tex.a;
  if (ink <= 0.004) {
    gl_FragColor = vec4(0.0);
    return;
  }

  // uv.y = 0 di atas (mahkota rambut), uv.y = 1 di bawah (tepi jas).
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);

  float n1 = fbm(uv * 5.2 + vec2(1.7, 3.1));
  float n2 = fbm(uv * 22.0 + vec2(n1 * 2.4, -n1 * 1.9));
  float paperNoise = n1 * 0.68 + n2 * 0.32;

  float d = blotDist(uv, vec2(0.50, 0.14), 0.00, uProgress, paperNoise, uAspect);
  d = smin(d, blotDist(uv, vec2(0.49, 0.32), 0.10, uProgress, paperNoise, uAspect), 0.22);
  d = smin(d, blotDist(uv, vec2(0.24, 0.66), 0.20, uProgress, paperNoise, uAspect), 0.22);
  d = smin(d, blotDist(uv, vec2(0.72, 0.68), 0.28, uProgress, paperNoise, uAspect), 0.22);
  d = smin(d, blotDist(uv, vec2(0.46, 0.85), 0.36, uProgress, paperNoise, uAspect), 0.22);

  // Goresan paling gelap menyerap tinta sedikit lebih awal.
  d -= ink * 0.09;

  float bleedMask = (1.0 - smoothstep(-0.04, 0.08, d)) * smoothstep(0.0, 0.05, uProgress);
  bleedMask = mix(bleedMask, 1.0, smoothstep(0.92, 0.99, uProgress));

  // Tepi basah cerulean (#669bbc) di garis muka resapan, mengering ke tinta utama (#003049).
  float frontier = smoothstep(0.02, 0.35, bleedMask) * (1.0 - smoothstep(0.45, 0.92, bleedMask));
  float wetRim = frontier * (1.0 - smoothstep(0.86, 0.99, uProgress));
  vec3 dryInk = vec3(0.0, 0.188, 0.286);
  vec3 wetInk = vec3(0.400, 0.608, 0.737);
  vec3 finalRgb = mix(dryInk, wetInk, clamp(wetRim * 1.15, 0.0, 0.92));

  // Pemudaran lembut di tepi bawah & kiri demi keterbacaan teks email/judul.
  float edgeFade;
  if (uMobile >= 0.5) {
    float bottomFade = smoothstep(1.0, 0.48, uv.y);
    float leftFade = smoothstep(0.0, 0.28, uv.x);
    edgeFade = bottomFade * (0.28 + 0.72 * leftFade);
  } else {
    float bottomFade = smoothstep(1.0, 0.58, uv.y);
    float leftFade = smoothstep(0.0, 0.18, uv.x);
    edgeFade = bottomFade * (0.35 + 0.65 * leftFade);
  }

  float alpha = clamp(ink * bleedMask * edgeFade * uOpacity, 0.0, 1.0);
  gl_FragColor = vec4(finalRgb * alpha, alpha);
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

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(start: number, end: number, value: number): number {
  if (end === start) return value >= end ? 1 : 0;
  const t = clamp01((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

interface BlotSeed {
  x: number;
  y: number;
  start: number;
  phase: number;
}

const BLOT_SEEDS: BlotSeed[] = [
  { x: 0.5, y: 0.14, start: 0.0, phase: 0.4 },
  { x: 0.49, y: 0.32, start: 0.1, phase: 1.7 },
  { x: 0.24, y: 0.66, start: 0.2, phase: 2.9 },
  { x: 0.72, y: 0.68, start: 0.28, phase: 4.1 },
  { x: 0.46, y: 0.85, start: 0.36, phase: 5.3 },
];

/**
 * Menggambar potret halftone dengan animasi resapan tinta organik multi-titik
 * menggunakan WebGL shader dan fallback 2D Canvas otomatis.
 */
export class InkBleedRenderer {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private ctx2d: CanvasRenderingContext2D | null = null;
  private program: WebGLProgram | null = null;
  private vbo: WebGLBuffer | null = null;
  private texture: WebGLTexture | null = null;
  private hasImage = false;
  private widthCss = 0;
  private heightCss = 0;
  private disposed = false;

  private dryBitmap: HTMLCanvasElement | null = null;
  private wetBitmap: HTMLCanvasElement | null = null;
  private maskCanvas: HTMLCanvasElement | null = null;
  private workCanvas: HTMLCanvasElement | null = null;

  private uniforms: {
    uTex: WebGLUniformLocation | null;
    uProgress: WebGLUniformLocation | null;
    uOpacity: WebGLUniformLocation | null;
    uMobile: WebGLUniformLocation | null;
    uAspect: WebGLUniformLocation | null;
  } | null = null;

  private lastFrame: InkBleedFrame | null = null;

  private readonly onContextLost = (event: Event) => {
    event.preventDefault();
    this.gl = null;
    this.program = null;
    this.vbo = null;
    this.texture = null;
    this.uniforms = null;
    if (!this.disposed) {
      this.ctx2d = this.canvas.getContext('2d');
      if (this.lastFrame && this.hasImage) {
        this.render(this.lastFrame);
      }
    }
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.canvas.addEventListener('webglcontextlost', this.onContextLost);

    const gl =
      (canvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        powerPreference: 'high-performance',
      }) as WebGLRenderingContext | null) ??
      (canvas.getContext('webgl', {
        alpha: true,
        antialias: true,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        powerPreference: 'high-performance',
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
      uTex: gl.getUniformLocation(program, 'uTex'),
      uProgress: gl.getUniformLocation(program, 'uProgress'),
      uOpacity: gl.getUniformLocation(program, 'uOpacity'),
      uMobile: gl.getUniformLocation(program, 'uMobile'),
      uAspect: gl.getUniformLocation(program, 'uAspect'),
    };
    return true;
  }

  setImage(img: HTMLImageElement): void {
    if (this.disposed || !img.naturalWidth || !img.naturalHeight) return;

    this.prepareFallbackBitmaps(img);

    if (this.gl && !this.gl.isContextLost()) {
      const gl = this.gl;
      if (!this.texture) {
        this.texture = gl.createTexture();
      }
      if (this.texture) {
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      }
    }

    this.hasImage = true;
    if (this.lastFrame) {
      this.render(this.lastFrame);
    }
  }

  private prepareFallbackBitmaps(img: HTMLImageElement): void {
    const maxW = 768;
    const scale = Math.min(1, maxW / img.naturalWidth);
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = w;
    srcCanvas.height = h;
    const srcCtx = srcCanvas.getContext('2d');
    if (!srcCtx) return;
    srcCtx.drawImage(img, 0, 0, w, h);
    const srcData = srcCtx.getImageData(0, 0, w, h);

    const dry = document.createElement('canvas');
    dry.width = w;
    dry.height = h;
    const dryCtx = dry.getContext('2d');

    const wet = document.createElement('canvas');
    wet.width = w;
    wet.height = h;
    const wetCtx = wet.getContext('2d');

    if (!dryCtx || !wetCtx) return;

    const dryImg = dryCtx.createImageData(w, h);
    const wetImg = wetCtx.createImageData(w, h);
    const px = srcData.data;
    const dOut = dryImg.data;
    const wOut = wetImg.data;

    for (let i = 0; i < px.length; i += 4) {
      const a = px[i + 3] / 255;
      if (a <= 0.01) continue;
      const luma = (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
      const ink = smoothstep(0.05, 0.82, 1 - luma) * a;
      const outAlpha = Math.round(ink * 255);
      if (outAlpha === 0) continue;

      dOut[i] = 0;
      dOut[i + 1] = 48;
      dOut[i + 2] = 73;
      dOut[i + 3] = outAlpha;

      wOut[i] = 102;
      wOut[i + 1] = 155;
      wOut[i + 2] = 188;
      wOut[i + 3] = outAlpha;
    }

    dryCtx.putImageData(dryImg, 0, 0);
    wetCtx.putImageData(wetImg, 0, 0);
    this.dryBitmap = dry;
    this.wetBitmap = wet;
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

  render(frame: InkBleedFrame): void {
    if (this.disposed) return;
    this.lastFrame = frame;

    if (!this.hasImage || this.widthCss <= 0 || this.heightCss <= 0) return;

    if (
      this.gl &&
      this.program &&
      this.uniforms &&
      this.texture &&
      !this.gl.isContextLost()
    ) {
      const gl = this.gl;
      const u = this.uniforms;

      gl.useProgram(this.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.uniform1i(u.uTex, 0);
      gl.uniform1f(u.uProgress, clamp01(frame.progress));
      gl.uniform1f(u.uOpacity, frame.opacity);
      gl.uniform1f(u.uMobile, frame.isMobile ? 1.0 : 0.0);
      gl.uniform1f(u.uAspect, this.widthCss / Math.max(1, this.heightCss));

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return;
    }

    if (this.ctx2d) {
      this.render2D(frame);
    }
  }

  private ensure2DBuffers(pxW: number, pxH: number): {
    maskCtx: CanvasRenderingContext2D;
    workCtx: CanvasRenderingContext2D;
  } | null {
    if (!this.maskCanvas) this.maskCanvas = document.createElement('canvas');
    if (!this.workCanvas) this.workCanvas = document.createElement('canvas');

    if (this.maskCanvas.width !== pxW || this.maskCanvas.height !== pxH) {
      this.maskCanvas.width = pxW;
      this.maskCanvas.height = pxH;
    }
    if (this.workCanvas.width !== pxW || this.workCanvas.height !== pxH) {
      this.workCanvas.width = pxW;
      this.workCanvas.height = pxH;
    }

    const maskCtx = this.maskCanvas.getContext('2d');
    const workCtx = this.workCanvas.getContext('2d');
    if (!maskCtx || !workCtx) return null;
    return { maskCtx, workCtx };
  }

  private drawOrganicBlot(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    baseRadius: number,
    phase: number
  ): void {
    const steps = 28;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const wobble =
        1 +
        0.13 * Math.sin(angle * 3 + phase) +
        0.08 * Math.cos(angle * 5 - phase * 1.4);
      const r = baseRadius * wobble;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    const grad = ctx.createRadialGradient(
      cx,
      cy,
      baseRadius * 0.15,
      cx,
      cy,
      baseRadius * 1.15
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
    grad.addColorStop(0.76, 'rgba(0, 0, 0, 0.96)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fill();
  }

  private render2D(frame: InkBleedFrame): void {
    const ctx = this.ctx2d;
    const dry = this.dryBitmap;
    const wet = this.wetBitmap;
    if (!ctx || !dry || !wet) return;

    const pxW = this.canvas.width;
    const pxH = this.canvas.height;
    ctx.clearRect(0, 0, pxW, pxH);

    const p = clamp01(frame.progress);
    if (p <= 0.002) return;

    const buffers = this.ensure2DBuffers(pxW, pxH);
    if (!buffers || !this.maskCanvas || !this.workCanvas) return;
    const { maskCtx, workCtx } = buffers;

    maskCtx.clearRect(0, 0, pxW, pxH);
    if (p >= 0.985) {
      maskCtx.fillStyle = '#000';
      maskCtx.fillRect(0, 0, pxW, pxH);
    } else {
      const diag = Math.hypot(pxW, pxH);
      for (const seed of BLOT_SEEDS) {
        const local = clamp01((p - seed.start) / (0.88 - seed.start));
        if (local <= 0) continue;
        const eased = local * local * (3 - 2 * local);
        const r = Math.max(4, eased * diag * 0.46);
        this.drawOrganicBlot(
          maskCtx,
          seed.x * pxW,
          seed.y * pxH,
          r,
          seed.phase
        );
      }
      if (p > 0.9) {
        maskCtx.globalAlpha = smoothstep(0.9, 0.985, p);
        maskCtx.fillStyle = '#000';
        maskCtx.fillRect(0, 0, pxW, pxH);
        maskCtx.globalAlpha = 1;
      }
    }

    workCtx.clearRect(0, 0, pxW, pxH);
    workCtx.globalCompositeOperation = 'source-over';
    workCtx.drawImage(this.maskCanvas, 0, 0);

    workCtx.globalCompositeOperation = 'source-in';
    workCtx.drawImage(dry, 0, 0, pxW, pxH);

    const wetStrength = (1 - smoothstep(0.84, 0.98, p)) * smoothstep(0.02, 0.2, p);
    if (wetStrength > 0.02) {
      workCtx.globalCompositeOperation = 'source-atop';
      workCtx.globalAlpha = wetStrength * 0.45;
      workCtx.drawImage(wet, 0, 0, pxW, pxH);
      workCtx.globalAlpha = 1;
    }

    // Pemudaran tepi bawah dan kiri mengikuti profil desktop vs mobile.
    workCtx.globalCompositeOperation = 'destination-in';
    const vFade = workCtx.createLinearGradient(0, pxH * (frame.isMobile ? 0.48 : 0.58), 0, pxH);
    vFade.addColorStop(0, 'rgba(0,0,0,1)');
    vFade.addColorStop(1, 'rgba(0,0,0,0)');
    workCtx.fillStyle = vFade;
    workCtx.fillRect(0, 0, pxW, pxH);

    const hFade = workCtx.createLinearGradient(0, 0, pxW * (frame.isMobile ? 0.28 : 0.18), 0);
    hFade.addColorStop(0, `rgba(0,0,0,${frame.isMobile ? 0.28 : 0.35})`);
    hFade.addColorStop(1, 'rgba(0,0,0,1)');
    workCtx.fillStyle = hFade;
    workCtx.fillRect(0, 0, pxW, pxH);

    workCtx.globalCompositeOperation = 'source-over';

    ctx.save();
    ctx.globalAlpha = frame.opacity;
    ctx.drawImage(this.workCanvas, 0, 0);
    ctx.restore();
  }

  destroy(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost);
    if (this.gl) {
      if (this.texture) this.gl.deleteTexture(this.texture);
      if (this.program) this.gl.deleteProgram(this.program);
      if (this.vbo) this.gl.deleteBuffer(this.vbo);
    }
    this.gl = null;
    this.ctx2d = null;
    this.texture = null;
    this.program = null;
    this.vbo = null;
    this.uniforms = null;
    this.dryBitmap = null;
    this.wetBitmap = null;
    this.maskCanvas = null;
    this.workCanvas = null;
  }
}
