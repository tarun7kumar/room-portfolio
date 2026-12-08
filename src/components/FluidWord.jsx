import { useEffect, useRef, useState } from 'react';

const TRAIL_LENGTH = 12;
const NOISE_SIZE = 256;
const OVERFLOW_PADDING = 24;

// Deterministic 2D gradient noise texture (Park-Miller LCG, matching FluidImage)
function generateNoiseTexture() {
  const data = new Uint8Array(NOISE_SIZE * NOISE_SIZE * 4);
  let seed = 48271;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < NOISE_SIZE; y++) {
    for (let x = 0; x < NOISE_SIZE; x++) {
      const idx = (y * NOISE_SIZE + x) * 4;
      const angle = rand() * Math.PI * 2;
      data[idx] = ((Math.cos(angle) * 0.5 + 0.5) * 255) | 0;
      data[idx + 1] = ((Math.sin(angle) * 0.5 + 0.5) * 255) | 0;
      data[idx + 2] = (rand() * 255) | 0;
      data[idx + 3] = 255;
    }
  }
  return data;
}

const NOISE_DATA = generateNoiseTexture();

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uPointerActive;
uniform float uTime;
uniform sampler2D uTexture;
uniform sampler2D uNoiseTex;
uniform vec3 uBaseColor;
uniform vec3 uDeepColor;
uniform vec3 uWarmColor;
uniform float uRadius;
uniform vec2 uTrail[${TRAIL_LENGTH}];
uniform vec2 uTrailVelocities[${TRAIL_LENGTH}];
uniform float uTrailStrengths[${TRAIL_LENGTH}];

float sampleGlyphAlpha(vec2 uv) {
  vec2 clampedUv = clamp(uv, 0.0, 1.0);
  float a = texture2D(uTexture, clampedUv).a;
  float inBounds =
    step(0.0, uv.x) *
    step(uv.x, 1.0) *
    step(0.0, uv.y) *
    step(uv.y, 1.0);
  return a * inBounds;
}

vec2 noiseTexCoord(vec2 i) {
  return (floor(mod(i, 256.0)) + 0.5) / 256.0;
}

float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 g00 = texture2D(uNoiseTex, noiseTexCoord(i)).rg * 2.0 - 1.0;
  vec2 g10 = texture2D(uNoiseTex, noiseTexCoord(i + vec2(1.0, 0.0))).rg * 2.0 - 1.0;
  vec2 g01 = texture2D(uNoiseTex, noiseTexCoord(i + vec2(0.0, 1.0))).rg * 2.0 - 1.0;
  vec2 g11 = texture2D(uNoiseTex, noiseTexCoord(i + vec2(1.0, 1.0))).rg * 2.0 - 1.0;
  return mix(
    mix(dot(g00, f - vec2(0.0, 0.0)), dot(g10, f - vec2(1.0, 0.0)), u.x),
    mix(dot(g01, f - vec2(0.0, 1.0)), dot(g11, f - vec2(1.0, 1.0)), u.x),
    u.y
  );
}

mat2 rot(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 r = rot(0.37);
  for (int i = 0; i < 4; i++) {
    v += a * gnoise(p);
    p = r * p * 2.0 + vec2(13.7, 31.5);
    a *= 0.5;
  }
  return v;
}

vec2 curlNoise(vec2 p) {
  float eps = 0.1;
  float n1 = gnoise(p + vec2(0.0, eps));
  float n2 = gnoise(p - vec2(0.0, eps));
  float n3 = gnoise(p + vec2(eps, 0.0));
  float n4 = gnoise(p - vec2(eps, 0.0));
  return vec2((n1 - n2) / (2.0 * eps), -(n3 - n4) / (2.0 * eps));
}

void main() {
  vec2 uv = vUv;
  float canvasAspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 aspect = vec2(canvasAspect, 1.0);
  vec2 p = uv * aspect;
  float time = uTime * 0.65;

  // Divergence-free curl field in isotropic coordinate space
  vec2 flowField = curlNoise(p * 2.1 + vec2(time * 0.28, -time * 0.2));

  // Hover proximity
  float hoverDist = distance(p, uPointer * aspect);
  float hoverT = 1.0 - smoothstep(0.0, uRadius, hoverDist);
  float hoverInfluence = hoverT * hoverT * hoverT * uPointerActive;

  // Fluid trail: tangential vortex + velocity smudge + curl noise
  float trailInfluence = 0.0;
  vec2 totalSwirl = vec2(0.0);

  for (int i = 0; i < ${TRAIL_LENGTH}; i++) {
    float trailStr = uTrailStrengths[i];
    if (trailStr < 0.001) continue;

    vec2 trailPos = uTrail[i] * aspect;
    vec2 toTrail = p - trailPos;
    float dist = length(toTrail);
    float t = 1.0 - smoothstep(0.0, uRadius, dist);
    float influence = t * t * t * trailStr;

    float noiseMod = gnoise(p * 2.6 + time * 0.45 + float(i) * 1.7) * 0.35;
    influence *= (1.0 + noiseMod);
    trailInfluence += influence;

    vec2 vel = uTrailVelocities[i] * aspect;
    float velMag = length(vel);

    // Perpendicular vortex spin around moving cursor wake
    vec2 tangent = vec2(-toTrail.y, toTrail.x);
    float vortexStr = influence * min(velMag * 2.2, 1.6);
    totalSwirl += (tangent / max(dist, 0.04)) * vortexStr * 0.055;

    // Directional stretch along pointer trajectory
    if (velMag > 0.001) {
      totalSwirl += vel * influence * 0.32;
    }

    // Organic curl drift
    totalSwirl += flowField * influence * 0.022;
  }

  trailInfluence = clamp(trailInfluence, 0.0, 1.0) * uPointerActive;

  // Gentle organic ripple while cursor rests over letters
  vec2 swirlIso = totalSwirl * uPointerActive + flowField * hoverInfluence * 0.016;

  // Soft-saturate displacement magnitude so letters remain readable and never break apart
  float dispLen = length(swirlIso);
  float maxDisp = 0.085;
  if (dispLen > 0.0001) {
    float clampedLen = dispLen / (1.0 + dispLen / maxDisp);
    swirlIso = (swirlIso / dispLen) * clampedLen;
  }

  // Convert isotropic displacement back into canvas UVs
  vec2 swirlUv = swirlIso / aspect;
  float alpha = sampleGlyphAlpha(uv - swirlUv);

  // Subtle tonal ink depth strictly within the burnt-orange spectrum (no neon/rainbow/glow)
  float combined = clamp(hoverInfluence * 0.55 + trailInfluence * 0.85, 0.0, 1.0);
  float rippleBand = fbm(p * 3.2 - swirlIso * 10.0 + time * 0.25);
  float tonalShift = clamp(rippleBand * 0.5 + 0.5, 0.0, 1.0);

  vec3 inkColor = uBaseColor;
  vec3 liquidShade = mix(uDeepColor, uWarmColor, tonalShift);
  inkColor = mix(inkColor, liquidShade, combined * 0.24);

  gl_FragColor = vec4(inkColor, clamp(alpha, 0.0, 1.0));
}
`;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Could not create shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || 'Shader compile error';
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

function createProgram(gl, fragmentSource) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!program) throw new Error('Could not create shader program');
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program) || 'Program link error';
    gl.deleteProgram(program);
    throw new Error(info);
  }
  return program;
}

/**
 * Interactive WebGL fluid-distortion text word.
 * Adapts the cursor-tracked curl-noise & vortex trail mechanics from FluidImage
 * exclusively onto a high-DPI glyph alpha texture so the text bends and flows
 * strictly within the word's contours and burnt-orange palette.
 *
 * Gracefully renders plain crisp DOM typography on touch devices,
 * reduced-motion environments, or when WebGL is unavailable.
 */
export default function FluidWord({ text, className = '', children }) {
  const hostRef = useRef(null);
  const textRef = useRef(null);
  const probeRef = useRef(null);
  const [glReady, setGlReady] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const motionMq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const finePointerMq = window.matchMedia?.('(hover: hover) and (pointer: fine)');

    if (motionMq?.matches || (finePointerMq && !finePointerMq.matches)) {
      setGlReady(false);
      return undefined;
    }

    const host = hostRef.current;
    const textEl = textRef.current;
    const probeEl = probeRef.current;
    if (!host || !textEl || !probeEl) return undefined;

    let cancelled = false;
    let raf = 0;
    let rafRunning = false;

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.position = 'absolute';
    canvas.style.left = `-${OVERFLOW_PADDING}px`;
    canvas.style.top = `-${OVERFLOW_PADDING}px`;
    canvas.style.pointerEvents = 'none';
    canvas.style.display = 'block';
    canvas.style.zIndex = '0';
    host.appendChild(canvas);

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      if (canvas.parentElement === host) host.removeChild(canvas);
      setGlReady(false);
      return undefined;
    }

    const glyphCanvas = document.createElement('canvas');
    const glyphCtx = glyphCanvas.getContext('2d');
    if (!glyphCtx) {
      if (canvas.parentElement === host) host.removeChild(canvas);
      setGlReady(false);
      return undefined;
    }

    let program = null;
    let buffer = null;
    let texture = null;
    let noiseTex = null;
    let loc = null;

    let cw = 1;
    let ch = 1;
    let lastPw = 0;
    let lastPh = 0;
    let textureValid = false;

    function initGL() {
      program = createProgram(gl, FRAGMENT_SHADER);
      gl.useProgram(program);

      const vertices = new Float32Array([-1, -1, 3, -1, -1, 3]);
      buffer = gl.createBuffer();
      if (!buffer) throw new Error('Could not create vertex buffer');
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

      const posLoc = gl.getAttribLocation(program, 'aPosition');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      loc = {
        uResolution: gl.getUniformLocation(program, 'uResolution'),
        uPointer: gl.getUniformLocation(program, 'uPointer'),
        uPointerActive: gl.getUniformLocation(program, 'uPointerActive'),
        uTime: gl.getUniformLocation(program, 'uTime'),
        uTexture: gl.getUniformLocation(program, 'uTexture'),
        uNoiseTex: gl.getUniformLocation(program, 'uNoiseTex'),
        uBaseColor: gl.getUniformLocation(program, 'uBaseColor'),
        uDeepColor: gl.getUniformLocation(program, 'uDeepColor'),
        uWarmColor: gl.getUniformLocation(program, 'uWarmColor'),
        uRadius: gl.getUniformLocation(program, 'uRadius'),
        uTrail: gl.getUniformLocation(program, 'uTrail'),
        uTrailVelocities: gl.getUniformLocation(program, 'uTrailVelocities'),
        uTrailStrengths: gl.getUniformLocation(program, 'uTrailStrengths'),
      };

      texture = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      noiseTex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        NOISE_SIZE,
        NOISE_SIZE,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        NOISE_DATA
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

      gl.activeTexture(gl.TEXTURE0);
    }

    function syncGlyphTexture() {
      if (cancelled || !gl || !texture) return;

      const hostRect = host.getBoundingClientRect();
      const textRect = textEl.getBoundingClientRect();
      const probeRect = probeEl.getBoundingClientRect();
      if (textRect.width < 2 || textRect.height < 2) return;

      cw = textRect.width;
      ch = textRect.height;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const canvasW = cw + OVERFLOW_PADDING * 2;
      const canvasH = ch + OVERFLOW_PADDING * 2;
      const pw = Math.max(1, Math.round(canvasW * dpr));
      const ph = Math.max(1, Math.round(canvasH * dpr));

      canvas.style.left = `${textRect.left - hostRect.left - OVERFLOW_PADDING}px`;
      canvas.style.top = `${textRect.top - hostRect.top - OVERFLOW_PADDING}px`;
      canvas.style.width = `${canvasW}px`;
      canvas.style.height = `${canvasH}px`;

      if (pw !== lastPw || ph !== lastPh) {
        canvas.width = pw;
        canvas.height = ph;
        gl.viewport(0, 0, pw, ph);
        lastPw = pw;
        lastPh = ph;
      }

      glyphCanvas.width = pw;
      glyphCanvas.height = ph;

      const cs = window.getComputedStyle(textEl);
      const baselineOffsetY = probeRect.bottom - textRect.top;

      glyphCtx.clearRect(0, 0, pw, ph);
      glyphCtx.save();
      glyphCtx.scale(dpr, dpr);
      glyphCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      if (
        'letterSpacing' in glyphCtx &&
        cs.letterSpacing &&
        cs.letterSpacing !== 'normal'
      ) {
        glyphCtx.letterSpacing = cs.letterSpacing;
      }
      glyphCtx.textBaseline = 'alphabetic';
      glyphCtx.textAlign = 'left';
      glyphCtx.fillStyle = '#D95B35';
      glyphCtx.fillText(text, OVERFLOW_PADDING, OVERFLOW_PADDING + baselineOffsetY);
      glyphCtx.restore();

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        glyphCanvas
      );
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);

      textureValid = true;
      setGlReady(true);
      drawFrame(performance.now(), 0);
    }

    try {
      initGL();
    } catch {
      const loseCtx = gl.getExtension('WEBGL_lose_context');
      if (loseCtx) loseCtx.loseContext();
      if (canvas.parentElement === host) host.removeChild(canvas);
      setGlReady(false);
      return undefined;
    }

    // Pointer and trail state
    let targetPointer = { x: 0.5, y: 0.5 };
    let smoothPointer = { x: 0.5, y: 0.5 };
    let prevSmooth = { x: 0.5, y: 0.5 };
    let pointerVelocity = { x: 0, y: 0 };
    let pointerInside = false;
    let pointerActiveFade = 0;

    const trail = Array.from({ length: TRAIL_LENGTH }, () => ({
      x: -1,
      y: -1,
      vx: 0,
      vy: 0,
      strength: 0,
    }));
    const trailFlat = new Float32Array(TRAIL_LENGTH * 2);
    const trailVelFlat = new Float32Array(TRAIL_LENGTH * 2);
    const trailStrengths = new Float32Array(TRAIL_LENGTH);

    const start = performance.now();
    let lastFrameTime = start;

    function drawFrame(now, dt) {
      if (cancelled || !loc || !textureValid) return;

      const dtScale = dt * 60;

      // Smooth pointer interpolation
      const smoothK = 1 - Math.pow(1 - 0.14, dtScale);
      prevSmooth.x = smoothPointer.x;
      prevSmooth.y = smoothPointer.y;
      smoothPointer.x += (targetPointer.x - smoothPointer.x) * smoothK;
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * smoothK;

      // Velocity estimation & exponential damping
      const rawVx = dt > 0 ? (smoothPointer.x - prevSmooth.x) / dt : 0;
      const rawVy = dt > 0 ? (smoothPointer.y - prevSmooth.y) / dt : 0;
      const velDecay = Math.pow(0.55, dtScale);
      pointerVelocity.x = pointerVelocity.x * velDecay + rawVx * (1 - velDecay);
      pointerVelocity.y = pointerVelocity.y * velDecay + rawVy * (1 - velDecay);

      // Smooth enter / leave envelope
      const fadeTarget = pointerInside ? 1 : 0;
      const fadeK = 1 - Math.pow(1 - 0.11, dtScale);
      pointerActiveFade += (fadeTarget - pointerActiveFade) * fadeK;

      // Trail persistence decay
      const trailDecay = Math.pow(0.945, dtScale);
      for (let i = 0; i < TRAIL_LENGTH; i++) {
        trail[i].strength *= trailDecay;
      }

      const dx = smoothPointer.x - trail[0].x;
      const dy = smoothPointer.y - trail[0].y;
      if (pointerInside && dx * dx + dy * dy > 4e-5) {
        for (let i = TRAIL_LENGTH - 1; i > 0; i--) {
          trail[i].x = trail[i - 1].x;
          trail[i].y = trail[i - 1].y;
          trail[i].vx = trail[i - 1].vx;
          trail[i].vy = trail[i - 1].vy;
          trail[i].strength = trail[i - 1].strength;
        }
        trail[0].x = smoothPointer.x;
        trail[0].y = smoothPointer.y;
        trail[0].vx = pointerVelocity.x * dt;
        trail[0].vy = pointerVelocity.y * dt;
        trail[0].strength = 1;
      } else if (pointerInside) {
        trail[0].x = smoothPointer.x;
        trail[0].y = smoothPointer.y;
        trail[0].vx = pointerVelocity.x * dt;
        trail[0].vy = pointerVelocity.y * dt;
        trail[0].strength = 1;
      }

      const canvasW = cw + OVERFLOW_PADDING * 2;
      const canvasH = ch + OVERFLOW_PADDING * 2;
      const padNormX = canvasW > 0 ? OVERFLOW_PADDING / canvasW : 0;
      const padNormY = canvasH > 0 ? OVERFLOW_PADDING / canvasH : 0;
      const scaleX = 1 - 2 * padNormX;
      const scaleY = 1 - 2 * padNormY;

      for (let i = 0; i < TRAIL_LENGTH; i++) {
        trailFlat[i * 2] = trail[i].x * scaleX + padNormX;
        trailFlat[i * 2 + 1] = trail[i].y * scaleY + padNormY;
        trailVelFlat[i * 2] = trail[i].vx * scaleX;
        trailVelFlat[i * 2 + 1] = trail[i].vy * scaleY;
        trailStrengths[i] = trail[i].strength;
      }

      gl.useProgram(program);
      gl.uniform2f(loc.uResolution, lastPw, lastPh);
      gl.uniform2f(
        loc.uPointer,
        smoothPointer.x * scaleX + padNormX,
        smoothPointer.y * scaleY + padNormY
      );
      gl.uniform1f(loc.uPointerActive, pointerActiveFade);
      gl.uniform1f(loc.uTime, (now - start) * 0.001);
      gl.uniform1i(loc.uTexture, 0);
      gl.uniform1i(loc.uNoiseTex, 1);

      // Burnt orange (#D95B35) base with subtle terracotta/amber fluid depth
      gl.uniform3f(loc.uBaseColor, 217 / 255, 91 / 255, 53 / 255);
      gl.uniform3f(loc.uDeepColor, 178 / 255, 62 / 255, 32 / 255);
      gl.uniform3f(loc.uWarmColor, 236 / 255, 114 / 255, 72 / 255);
      gl.uniform1f(loc.uRadius, 0.56);

      gl.uniform2fv(loc.uTrail, trailFlat);
      gl.uniform2fv(loc.uTrailVelocities, trailVelFlat);
      gl.uniform1fv(loc.uTrailStrengths, trailStrengths);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function ensureRAF() {
      if (!rafRunning && !cancelled) {
        rafRunning = true;
        lastFrameTime = performance.now();
        raf = window.requestAnimationFrame(render);
      }
    }

    function render(now) {
      if (cancelled) {
        rafRunning = false;
        return;
      }

      const dt = Math.min((now - lastFrameTime) / 1000, 0.1);
      lastFrameTime = now;

      drawFrame(now, dt);

      let allDecayed = pointerActiveFade < 0.002;
      if (allDecayed) {
        for (let i = 0; i < TRAIL_LENGTH; i++) {
          if (trailStrengths[i] > 0.002) {
            allDecayed = false;
            break;
          }
        }
      }

      if (!pointerInside && allDecayed) {
        pointerActiveFade = 0;
        drawFrame(now, 0);
        rafRunning = false;
        return;
      }

      raf = window.requestAnimationFrame(render);
    }

    const updatePointerFromEvent = (event) => {
      if (event.pointerType === 'touch') return;
      const rect = textEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      const ny = clamp(1 - (event.clientY - rect.top) / rect.height, 0, 1);

      if (!pointerInside) {
        smoothPointer.x = nx;
        smoothPointer.y = ny;
        prevSmooth.x = nx;
        prevSmooth.y = ny;
        pointerVelocity.x = 0;
        pointerVelocity.y = 0;
      }

      targetPointer.x = nx;
      targetPointer.y = ny;
      pointerInside = true;
      ensureRAF();
    };

    const onPointerLeave = () => {
      pointerInside = false;
      ensureRAF();
    };

    host.addEventListener('pointerenter', updatePointerFromEvent);
    host.addEventListener('pointermove', updatePointerFromEvent);
    host.addEventListener('pointerleave', onPointerLeave);

    const onMotionChange = (e) => {
      if (e.matches) {
        pointerInside = false;
        pointerActiveFade = 0;
        setGlReady(false);
      } else {
        syncGlyphTexture();
      }
    };
    motionMq?.addEventListener?.('change', onMotionChange);

    const onContextLost = (e) => {
      e.preventDefault();
      window.cancelAnimationFrame(raf);
      rafRunning = false;
      setGlReady(false);
    };
    const onContextRestored = () => {
      try {
        initGL();
        syncGlyphTexture();
      } catch {
        setGlReady(false);
      }
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const ro = new ResizeObserver(() => {
      syncGlyphTexture();
    });
    ro.observe(textEl);

    const onFontsLoadingDone = () => {
      if (!cancelled) syncGlyphTexture();
    };
    document.fonts?.addEventListener?.('loadingdone', onFontsLoadingDone);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) syncGlyphTexture();
      });
    } else {
      syncGlyphTexture();
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      rafRunning = false;
      ro.disconnect();
      document.fonts?.removeEventListener?.('loadingdone', onFontsLoadingDone);
      motionMq?.removeEventListener?.('change', onMotionChange);
      host.removeEventListener('pointerenter', updatePointerFromEvent);
      host.removeEventListener('pointermove', updatePointerFromEvent);
      host.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      if (texture) gl.deleteTexture(texture);
      if (noiseTex) gl.deleteTexture(noiseTex);
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      const loseCtx = gl.getExtension('WEBGL_lose_context');
      if (loseCtx) loseCtx.loseContext();
      if (canvas.parentElement === host) host.removeChild(canvas);
    };
  }, [text]);

  return (
    <span
      ref={hostRef}
      className={`relative inline-block whitespace-nowrap ${className}`}
    >
      <span
        ref={probeRef}
        aria-hidden="true"
        className="inline-block w-0 h-0 align-baseline pointer-events-none select-none"
      />
      <span
        ref={textRef}
        className={`relative inline-block ${
          glReady ? 'text-transparent selection:text-surface' : ''
        }`}
      >
        {text}
      </span>
      {children}
    </span>
  );
}
