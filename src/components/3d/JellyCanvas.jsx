import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

const VERTEX_SHADER = `
  out vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const SHAPE_COUNT = 11;

const buildFragmentShader = (steps) => `
  precision highp float;

  in vec2 vUv;
  out vec4 fragColor;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform float uShape;
  uniform float uShapeWeights[${SHAPE_COUNT}];
  uniform float uSplit;
  uniform float uSquish;
  uniform vec2 uPull;
  uniform float uGrip;
  uniform float uVisibility;
  uniform vec2 uGripOrigin;
  uniform vec2 uOffset;
  uniform float uScale;
  uniform vec3 uJellyColor;
  uniform vec3 uRimColor;

  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  float sdSphere(vec3 p, float r) {
    return length(p) - r;
  }

  float sdRoundBox(vec3 p, vec3 b, float r) {
    vec3 q = abs(p) - b;
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
  }

  float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
    vec3 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h) - r;
  }

  float sdCylinder(vec3 p, float r, float h) {
    vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
    return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
  }

  mat2 rot2d(float a) {
    float s = sin(a), c = cos(a);
    return mat2(c, -s, s, c);
  }

  vec3 wobble(vec3 p, float t, float sq) {
    float w = sin(t * 2.8 + p.y * 2.6) * 0.065;
    return p * vec3(1.0 + w - sq * 0.2, 1.0 - w + sq * 0.35, 1.0 - sq * 0.08);
  }

  // Shape 0: GenAI / Mascot Blob + orbiting neural droplets
  float shapeMascot(vec3 p, float t, float sq) {
    vec3 q = wobble(p, t, sq);
    q.xz *= rot2d(sin(t * 0.7) * 0.25 + uMouse.x * 0.42);
    q.yz *= rot2d(uMouse.y * 0.3);

    float body = sdSphere(q, 0.74);
    float earL = sdSphere(q - vec3(-0.38, 0.5, 0.02), 0.26);
    float earR = sdSphere(q - vec3(0.38, 0.5, 0.02), 0.26);
    float d = smin(body, earL, 0.24);
    d = smin(d, earR, 0.24);

    // Orbiting jelly droplets
    float drop1 = sdSphere(q - vec3(1.06 * cos(t * 1.1), 0.48 + 0.18 * sin(t * 1.7), 0.22 * sin(t)), 0.13);
    float drop2 = sdSphere(q - vec3(-1.02 * cos(t * 0.9 + 1.5), -0.36 + 0.18 * cos(t * 1.4), 0.16), 0.11);
    float drop3 = sdSphere(q - vec3(0.48 * sin(t * 1.3), -0.92 + 0.14 * sin(t * 2.1), -0.15), 0.09);
    d = smin(d, drop1, 0.15);
    d = smin(d, drop2, 0.15);
    d = smin(d, drop3, 0.13);
    return d;
  }

  // Shape 1: GenAI Multi-Node Core
  float shapeGenAI(vec3 p, float t, float sq) {
    vec3 q = wobble(p, t, sq);
    q.xz *= rot2d(t * 0.4 + uMouse.x * 0.42);
    q.yz *= rot2d(uMouse.y * 0.3);

    float core = sdSphere(q, 0.56);
    float n1 = sdSphere(q - vec3(0.82 * cos(t * 1.4), 0.42 * sin(t * 1.4), 0.35 * sin(t * 1.1)), 0.24);
    float n2 = sdSphere(q - vec3(-0.82 * cos(t * 1.2 + 2.0), -0.42 * sin(t * 1.5), 0.35 * cos(t * 1.2)), 0.24);
    float n3 = sdSphere(q - vec3(0.2 * sin(t * 1.6), 0.8 * cos(t * 1.1), -0.3 * sin(t)), 0.22);

    float d = smin(core, n1, 0.3);
    d = smin(d, n2, 0.3);
    d = smin(d, n3, 0.3);
    return d;
  }

  // Shape 2: Backend / Database Cylinder Stack
  float shapeBackend(vec3 p, float t, float sq) {
    vec3 q = wobble(p, t, sq);
    q.xz *= rot2d(sin(t * 0.6) * 0.3 + uMouse.x * 0.4);
    q.yz *= rot2d(uMouse.y * 0.25 + 0.15);

    float c1 = sdCylinder(q - vec3(0.0, 0.44 + 0.04 * sin(t * 2.0), 0.0), 0.56, 0.14) - 0.08;
    float c2 = sdCylinder(q, 0.6, 0.15) - 0.08;
    float c3 = sdCylinder(q - vec3(0.0, -0.44 - 0.04 * sin(t * 2.0), 0.0), 0.56, 0.14) - 0.08;

    float d = smin(c1, c2, 0.18);
    d = smin(d, c3, 0.18);
    return d;
  }

  // Shape 3: Full-Stack / Rounded Screen + Floating UI Pill
  float shapeFullstack(vec3 p, float t, float sq) {
    vec3 q = wobble(p, t, sq);
    q.xz *= rot2d(sin(t * 0.65) * 0.28 + uMouse.x * 0.42);
    q.yz *= rot2d(uMouse.y * 0.25);

    float frame = sdRoundBox(q, vec3(0.72, 0.5, 0.16), 0.14);
    float pill = sdCapsule(q, vec3(-0.36, 0.58 + 0.06 * sin(t * 2.0), 0.22), vec3(0.36, 0.58 + 0.06 * sin(t * 2.0), 0.22), 0.12);
    return smin(frame, pill, 0.18);
  }

  // Shape 4: Split Team (1 blob splits into 4 worker blobs)
  float shapeSplit(vec3 p, float t, float sq, out vec4 blobWeights) {
    vec3 q = wobble(p, t, sq);
    q.xz *= rot2d(uMouse.x * 0.3);
    float sp = clamp(uSplit, 0.0, 1.0);
    float r = mix(0.66, 0.34, sp);
    float spread = sp * 0.74;

    float b1 = sdSphere(q - vec3(-spread, spread * 0.65 + 0.08 * sin(t * 2.1), 0.08 * cos(t)), r);
    float b2 = sdSphere(q - vec3(spread, spread * 0.65 + 0.08 * cos(t * 1.9), -0.08 * sin(t)), r);
    float b3 = sdSphere(q - vec3(-spread * 0.9, -spread * 0.65 + 0.08 * cos(t * 2.3), 0.1), r);
    float b4 = sdSphere(q - vec3(spread * 0.9, -spread * 0.65 + 0.08 * sin(t * 1.7), -0.1), r);

    blobWeights = vec4(
      exp(-max(b1, 0.0) * 6.0),
      exp(-max(b2, 0.0) * 6.0),
      exp(-max(b3, 0.0) * 6.0),
      exp(-max(b4, 0.0) * 6.0)
    );

    float k = mix(0.48, 0.14, sp);
    float d = smin(b1, b2, k);
    d = smin(d, b3, k);
    d = smin(d, b4, k);
    return d;
  }

  // Shape 5: Question Mark (?)
  float shapeQuestion(vec3 p, float t, float sq) {
    vec3 q = wobble(p, t, sq);
    q.xz *= rot2d(sin(t * 0.6) * 0.25 + uMouse.x * 0.35);

    float hook1 = sdCapsule(q, vec3(-0.28, 0.42, 0.0), vec3(0.0, 0.64, 0.0), 0.18);
    float hook2 = sdCapsule(q, vec3(0.0, 0.64, 0.0), vec3(0.3, 0.42, 0.0), 0.18);
    float hook3 = sdCapsule(q, vec3(0.3, 0.42, 0.0), vec3(0.02, 0.06, 0.0), 0.18);
    float stem = sdCapsule(q, vec3(0.02, 0.06, 0.0), vec3(0.0, -0.16, 0.0), 0.17);
    float dot = sdSphere(q - vec3(0.0, -0.56, 0.0), 0.19);

    float d = smin(hook1, hook2, 0.13);
    d = smin(d, hook3, 0.13);
    d = smin(d, stem, 0.13);
    d = min(d, dot);
    return d;
  }

  float shapeCode(vec3 p) {
    vec3 q = wobble(p, uTime, uSquish);
    q.xz *= rot2d(uMouse.x * 0.4 + 0.25);
    q.xy *= rot2d(sin(uTime * 0.8) * 0.12);
    float d = sdSphere(q, 0.43);
    for (int i = 0; i < 2; i++) {
      q.x = -q.x;
      vec3 a = vec3(0.52, 0.52, 0.06);
      vec3 b = vec3(0.95, 0.03, 0.06);
      vec3 c = vec3(0.52, -0.46, 0.06);
      float bracket = smin(sdCapsule(q, a, b, 0.12), sdCapsule(q, b, c, 0.12), 0.12);
      d = smin(d, bracket, 0.13);
    }
    return d;
  }

  float shapeCloud(vec3 p) {
    vec3 q = wobble(p, uTime, uSquish);
    q.xz *= rot2d(uMouse.x * 0.42 + sin(uTime * 0.6) * 0.24);
    float d = sdCapsule(q, vec3(-0.47, -0.14, 0.0), vec3(0.52, -0.14, 0.0), 0.34);
    d = smin(d, sdSphere(q - vec3(-0.19, 0.22, 0.01), 0.48), 0.28);
    d = smin(d, sdSphere(q - vec3(0.37, 0.11, 0.03), 0.33), 0.22);
    return d;
  }

  float shapeArchitecture(vec3 p) {
    vec3 q = wobble(p, uTime, uSquish);
    q.xz *= rot2d(uMouse.x * 0.5 + 0.28);
    q.xy *= rot2d(sin(uTime * 0.65) * 0.12);
    float base = sdRoundBox(q + vec3(0.0, 0.40, 0.0), vec3(0.67, 0.15, 0.26), 0.14);
    float core = sdRoundBox(q - vec3(0.0, 0.01, 0.0), vec3(0.45, 0.30, 0.34), 0.14);
    float top = sdRoundBox(q - vec3(0.0, 0.51, 0.0), vec3(0.24, 0.13, 0.26), 0.13);
    return smin(smin(base, core, 0.17), top, 0.16);
  }

  float shapeServiceRack(vec3 p) {
    vec3 q = wobble(p, uTime, uSquish);
    q.xz *= rot2d(0.32 + sin(uTime * 0.55) * 0.12 + uMouse.x * 0.32);
    float upper = sdRoundBox(q - vec3(0.0, 0.46, 0.0), vec3(0.59, 0.10, 0.24), 0.13);
    float middle = sdRoundBox(q, vec3(0.63, 0.12, 0.26), 0.14);
    float lower = sdRoundBox(q + vec3(0.0, 0.46, 0.0), vec3(0.59, 0.10, 0.24), 0.13);
    return smin(smin(upper, middle, 0.14), lower, 0.14);
  }

  float shapeShield(vec3 p) {
    vec3 q = wobble(p, uTime, uSquish);
    q.xz *= rot2d(0.21 + uMouse.x * 0.28);
    float taper = smoothstep(-0.66, 0.29, q.y);
    q.x /= mix(0.24, 1.0, taper);
    return sdRoundBox(q, vec3(0.51, 0.53, 0.15), 0.16) * 0.76;
  }

  vec3 jellySpace(vec3 p) {
    vec3 q = (p - vec3(uOffset, 0.0)) / max(uScale, 0.025);
    float pull = length(uPull);
    vec2 direction = uPull / max(pull, 0.001);
    q.xy -= uPull * 0.14;
    q.xy -= direction * dot(q.xy, direction) * min(pull * 0.16, 0.22);
    return q;
  }

  float shapeDistance(vec3 q, int shape, out vec4 weights) {
    weights = vec4(0.0);
    if (shape == 0) return shapeMascot(q, uTime, uSquish);
    if (shape == 1) return shapeGenAI(q, uTime, uSquish);
    if (shape == 2) return shapeBackend(q, uTime, uSquish);
    if (shape == 3) return shapeFullstack(q, uTime, uSquish);
    if (shape == 4) return shapeSplit(q, uTime, uSquish, weights);
    if (shape == 5) return shapeQuestion(q, uTime, uSquish);
    if (shape == 6) return shapeCode(q);
    if (shape == 7) return shapeCloud(q);
    if (shape == 8) return shapeArchitecture(q);
    if (shape == 9) return shapeServiceRack(q);
    return shapeShield(q);
  }

  float mapWithWeights(vec3 p, out vec4 blobWeights) {
    vec3 q = jellySpace(p);
    float res = 0.0;
    blobWeights = vec4(0.0);
    for (int shape = 0; shape < ${SHAPE_COUNT}; shape++) {
      float weight = uShapeWeights[shape];
      if (weight > 0.001) {
        vec4 weights;
        res += shapeDistance(q, shape, weights) * weight;
        blobWeights += weights * weight;
      }
    }

    if (uGrip > 0.01) {
      vec2 direction = normalize(uPull + vec2(0.0001));
      vec3 raw = (p - vec3(uOffset, 0.0)) / max(uScale, 0.025);
      vec3 neckStart = vec3(uGripOrigin * 0.58 + uPull * 0.13, -0.06);
      vec3 tip = vec3(uGripOrigin + uPull, -0.10);
      vec3 axis = tip - neckStart;
      float along = clamp(dot(raw - neckStart, axis) / max(dot(axis, axis), 0.001), 0.0, 1.0);
      float neck = length(raw - mix(neckStart, tip, along)) - mix(0.23, 0.036, along) * sqrt(uGrip);
      vec3 budPoint = raw - tip + vec3(direction * 0.06, 0.0);
      float budScale = mix(0.07, 0.36, uGrip);
      float bud = sdSphere(budPoint, budScale * 0.73);
      if (uGrip > 0.36 && length(budPoint) < budScale * 1.15) {
        vec4 budWeights;
        float miniature = shapeDistance(budPoint / budScale, int(round(uShape)), budWeights) * budScale;
        bud = mix(bud, miniature, smoothstep(0.36, 0.76, uGrip));
      }
      res = smin(res, smin(neck, bud, 0.14), 0.20);
    }
    return res * max(uScale, 0.025);
  }

  float map(vec3 p) {
    vec4 dummy;
    return mapWithWeights(p, dummy);
  }

  vec3 calcNormal(vec3 p) {
    float eps = min(0.0025, uScale * 0.008);
    vec2 h = vec2(eps, 0.0);
    return normalize(vec3(
      map(p + h.xyy) - map(p - h.xyy),
      map(p + h.yxy) - map(p - h.yxy),
      map(p + h.yyx) - map(p - h.yyx)
    ));
  }

  vec4 over(vec4 front, vec4 back) {
    return front + back * (1.0 - front.a);
  }

  vec4 premultiply(vec4 layer) {
    return vec4(layer.rgb * layer.a, layer.a);
  }

  float lightPanel(vec3 reflection, vec3 normal, vec2 size, float softness) {
    vec3 horizontal = normalize(cross(vec3(0.0, 1.0, 0.0), normal));
    vec3 vertical = cross(normal, horizontal);
    vec2 panel = abs(vec2(dot(reflection, horizontal), dot(reflection, vertical)));
    vec2 mask = 1.0 - smoothstep(size - softness, size + softness, panel);
    return mask.x * mask.y * smoothstep(0.05, 0.4, dot(reflection, normal));
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution.xy) / min(uResolution.x, uResolution.y);

    vec3 ro = vec3(0.0, 0.0, -3.2);
    vec3 rd = normalize(vec3(uv, 1.35));

    vec3 center = vec3(uOffset, 0.0) - ro;
    float nearest = dot(center, rd);
    float radius = uScale * (1.65 + length(uPull) * 2.0);
    float discriminant = radius * radius - dot(center, center) + nearest * nearest;
    if (discriminant < 0.0) {
      fragColor = vec4(0.0);
      return;
    }
    float extent = sqrt(discriminant);
    float t = max(0.0, nearest - extent);
    float maxDist = nearest + extent;
    bool hit = false;

    for (int i = 0; i < ${steps}; i++) {
      vec3 p = ro + rd * t;
      float d = map(p);
      if (d < 0.002) {
        hit = true;
        break;
      }
      if (t > maxDist) break;
      t += d * 0.74;
    }

    if (!hit) {
      fragColor = vec4(0.0);
      return;
    }

    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec4 bw;
    mapWithWeights(p, bw);

    float facing = max(dot(-rd, n), 0.0);
    float reflectedEdge = pow(1.0 - facing, 3.3);
    vec3 reflection = reflect(rd, n);
    vec3 key = normalize(vec3(-0.46 + uMouse.x * 0.13, 0.86, -0.67));
    vec3 fill = normalize(vec3(0.76, -0.36 + uMouse.y * 0.1, -0.61));
    float windowlight = lightPanel(reflection, key, vec2(0.47, 0.075), 0.042);
    float bounceLight = lightPanel(reflection, fill, vec2(0.26, 0.12), 0.07);
    float rim = reflectedEdge * (0.29 + 0.58 * smoothstep(-0.5, 0.8, n.y - n.x));
    float shine = max(windowlight * 0.98, max(bounceLight * 0.56, rim));

    vec3 incoming = refract(rd, n, 1.0 / 1.36);
    float thickness = uScale * clamp(facing * 1.35, 0.08, 1.35);

    vec3 baseCol = uJellyColor;
    // Multi-color gummy blobs when split
    if (uShape > 3.2 && uShape < 4.8 && uSplit > 0.25) {
      float sumW = max(bw.x + bw.y + bw.z + bw.w, 0.001);
      vec3 multiCol = (
        vec3(1.0, 0.48, 0.18) * bw.x +
        vec3(0.16, 0.6, 1.0) * bw.y +
        vec3(0.58, 0.32, 1.0) * bw.z +
        vec3(1.0, 0.31, 0.55) * bw.w
      ) / sumW;
      baseCol = mix(baseCol, multiCol, smoothstep(0.25, 0.75, uSplit));
    }

    vec3 dye = sqrt(baseCol);
    float absorption = 1.0 - exp(-thickness / max(uScale, 0.025) * 0.30);
    float darkEdge = (1.0 - smoothstep(0.0, 0.18, facing)) * (1.0 - shine);
    vec3 tint = mix(dye, dye * 0.40, darkEdge * 0.72 + max(-n.y, 0.0) * 0.17);
    float internalLight = pow(max(1.0 - abs(incoming.y + 0.22) * 5.0, 0.0), 4.0) * 0.22;
    vec4 body = premultiply(vec4(tint, absorption * 0.66 + darkEdge * 0.50 + 0.045));
    vec4 highlight = premultiply(vec4(mix(sqrt(uRimColor), vec3(1.0), 0.66), max(shine, internalLight)));
    vec4 surface = over(highlight, body);

    // Cute blinking eyes on all main shapes
    vec3 localP = wobble(jellySpace(p), uTime, uSquish);
    float blink = smoothstep(0.0, 0.08, abs(sin(uTime * 0.78)));
    float eyeY = (uShape > 4.6 && uShape < 5.4) ? 0.32 : 0.1;
    float eyeX = 0.17;
    vec2 eL = (localP.xy - vec2(-eyeX, eyeY)) * vec2(1.0, mix(4.0, 1.0, blink));
    vec2 eR = (localP.xy - vec2(eyeX, eyeY)) * vec2(1.0, mix(4.0, 1.0, blink));
    float dEye = min(length(eL), length(eR));
    bool eye = localP.z < -0.08 && dEye < 0.075 && !(uShape > 3.4 && uShape < 4.5 && uSplit > 0.4);
    if (eye) {
      float glint = length(localP.xy - vec2(eyeX - 0.02, eyeY + 0.02)) < 0.022 ||
                    length(localP.xy - vec2(-eyeX - 0.02, eyeY + 0.02)) < 0.022 ? 1.0 : 0.0;
      surface = vec4(mix(vec3(0.08, 0.04, 0.02), vec3(1.0), glint), 1.0);
    }

    fragColor = vec4(surface.rgb / max(surface.a, 0.001), surface.a * uVisibility);
  }
`;

export default function JellyCanvas({
  heroStageRef,
  sceneRootRef,
  anchorRef,
  onDetach,
  onMovePiece,
  onDockPiece,
  shape = 0,
  split = 0,
  squishPulse = 0,
  offset = [0, 0],
  scale = 1,
  jellyColor = '#ff7a2f',
  rimColor = '#ffd8a8',
  paused = false,
}) {
  const containerRef = useRef(null);
  const controlsRef = useRef({ paused, anchorRef, onDetach, onMovePiece, onDockPiece });

  useEffect(() => {
    controlsRef.current = { paused, anchorRef, onDetach, onMovePiece, onDockPiece };
  }, [paused, anchorRef, onDetach, onMovePiece, onDockPiece]);

  const uniformsRef = useRef({
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uShape: { value: shape },
    uShapeWeights: { value: Array.from({ length: SHAPE_COUNT }, (_, index) => Number(index === shape)) },
    uSplit: { value: split },
    uSquish: { value: 0 },
    uPull: { value: new THREE.Vector2() },
    uGrip: { value: 0 },
    uVisibility: { value: 1 },
    uGripOrigin: { value: new THREE.Vector2() },
    uOffset: { value: new THREE.Vector2(offset[0], offset[1]) },
    uScale: { value: scale },
    uJellyColor: { value: new THREE.Color(jellyColor) },
    uRimColor: { value: new THREE.Color(rimColor) },
  });

  useEffect(() => {
    if (!squishPulse || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const u = uniformsRef.current;
    gsap.killTweensOf(u.uSquish);
    u.uSquish.value = 1.0;
    const rebound = gsap.to(u.uSquish, { value: 0, duration: 0.54, ease: 'power3.out' });
    return () => {
      rebound.kill();
      u.uSquish.value = 0;
    };
  }, [paused, squishPulse]);

  useEffect(() => {
    const u = uniformsRef.current;
    const motion = gsap.context(() => {
      const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.58;
      const targetWeights = u.uShapeWeights.value.map((_, index) => Number(index === shape));
      gsap.to(u.uShapeWeights.value, { endArray: targetWeights, duration, ease: 'sine.inOut' });
      gsap.to(u.uShape, { value: shape, duration, ease: 'sine.inOut' });
      gsap.to(u.uSplit, { value: split, duration: 0.75, ease: 'power2.inOut' });
      gsap.to(u.uOffset.value, { x: offset[0], y: offset[1], duration: 0.85, ease: 'power3.out' });
      gsap.to(u.uScale, { value: scale, duration: 0.75, ease: 'power3.out' });

      const targetJelly = new THREE.Color(jellyColor);
      const targetRim = new THREE.Color(rimColor);
      gsap.to(u.uJellyColor.value, {
        r: targetJelly.r,
        g: targetJelly.g,
        b: targetJelly.b,
        duration,
        ease: 'power2.out',
      });
      gsap.to(u.uRimColor.value, {
        r: targetRim.r,
        g: targetRim.g,
        b: targetRim.b,
        duration,
        ease: 'power2.out',
      });
    });
    return () => motion.kill();
  }, [shape, split, offset, scale, jellyColor, rimColor]);

  useEffect(() => {
    const container = containerRef.current;
    const stage = heroStageRef.current;
    const root = sceneRootRef.current;
    if (!container || !stage || !root) return;

    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const uniforms = uniformsRef.current;
    const sceneUniforms = {
      ...uniforms,
      uOffset: { value: new THREE.Vector2().copy(uniforms.uOffset.value) },
      uScale: { value: uniforms.uScale.value },
      uPull: { value: new THREE.Vector2() },
      uGrip: { value: 0 },
    };

    let renderer;
    let webglReady = false;
    let shaderFailed = false;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        powerPreference: isMobile ? 'default' : 'high-performance',
      });
      renderer.debug.onShaderError = () => {
        shaderFailed = true;
        delete root.dataset.webgl;
      };
      renderer.autoClear = false;
      container.appendChild(renderer.domElement);
    } catch {
      // The stage's CSS jelly remains available on devices without WebGL.
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: sceneUniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: buildFragmentShader(isMobile ? 44 : 64),
      transparent: true,
      depthWrite: false,
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    scene.add(quad);

    const onPointerMove = (e) => {
      if (controlsRef.current.paused || reducedMotion.matches || e.pointerType === 'touch') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      gsap.to(uniforms.uMouse.value, {
        x: nx,
        y: ny,
        duration: 0.6,
        ease: 'power2.out',
        overwrite: true,
      });
    };

    let drag;
    let deformingSource;
    let suppressedClickSource;
    const pull = uniforms.uPull.value;
    const resetPull = (split = false) => {
      gsap.to(pull, { x: 0, y: 0, duration: split ? 0.25 : 0.32, ease: 'power3.out', overwrite: true });
      gsap.to(uniforms.uGrip, { value: 0, duration: split ? 0.16 : 0.26, ease: 'power2.out', overwrite: true });
    };

    const suppressDragClick = (event) => {
      if (event.detail > 0 && suppressedClickSource?.contains(event.target)) event.stopPropagation();
      suppressedClickSource = undefined;
    };

    const onDragStart = (event) => {
      if (drag || event.button !== 0) return;
      suppressedClickSource = undefined;
      const source = event.target.closest('[data-jelly-drag]');
      if (!source || source.disabled) return;

      const model = source.querySelector('.jelly-model-preview') || source;
      const bounds = model.getBoundingClientRect();
      const radius = Math.min(bounds.width, bounds.height) * (model === source ? 0.46 : 0.39);
      if (!radius) return;
      const x = (event.clientX - bounds.left - bounds.width / 2) / radius;
      const y = (bounds.top + bounds.height / 2 - event.clientY) / radius;
      if (Math.hypot(x, y) > 1.35) return;

      const { jellyDrag: label, shape, color: jellyColor, rim: rimColor, split } = source.dataset;
      const copyArea = source.closest('[data-jelly-copy-area]');
      const origin = copyArea?.dataset.jellyCopyArea;
      const area = copyArea?.getBoundingClientRect() || bounds;
      drag = {
        id: event.pointerId, x: event.clientX, y: event.clientY, area, origin, radius, piece: null, source, label,
        theme: { shape: Number(shape), jellyColor, rimColor, split: Number(split) },
      };
      deformingSource = model;
      gsap.killTweensOf([pull, uniforms.uGrip]);
      uniforms.uGrip.value = 0;
      pull.set(0, 0);
      uniforms.uGripOrigin.value.set(x, y).clampLength(0, 1);
      source.setPointerCapture(event.pointerId);
      source.dataset.dragging = '';
    };

    const updatePull = (event) => {
      const { area, radius, origin, label, theme } = drag;
      const dx = (event.clientX - drag.x) / radius;
      const dy = (drag.y - event.clientY) / radius;
      const distance = Math.hypot(dx, dy);
      const x = (event.clientX - area.left) / area.width;
      const y = (event.clientY - area.top) / area.height;

      if (drag.piece !== null) {
        controlsRef.current.onMovePiece?.(drag.piece, x, y);
        return;
      }

      if (!controlsRef.current.paused && !reducedMotion.matches) {
        pull.set(dx, dy).clampLength(0, 1.20);
        uniforms.uGrip.value = THREE.MathUtils.smoothstep(distance, 0.05, 0.98);
      }
      const splitDistance = Math.max(30, Math.min(66, radius * 0.78));
      if (distance * radius < splitDistance) return;
      const piece = controlsRef.current.onDetach?.(label, theme, x, y, origin);
      if (piece != null) {
        drag.piece = piece;
        resetPull(true);
      }
    };

    const onDragMove = (event) => {
      if (drag?.id === event.pointerId) updatePull(event);
    };

    const onDragEnd = (event) => {
      if (drag?.id !== event.pointerId) return;
      const committed = event.type === 'pointerup';
      const travelled = Math.hypot(event.clientX - drag.x, event.clientY - drag.y);
      if (committed && travelled > 8) {
        suppressedClickSource = drag.source;
        if (drag.piece === null) updatePull(event);
      }
      if (drag.piece !== null) {
        const { area, piece } = drag;
        const x = ((committed ? event.clientX : drag.x) - area.left) / area.width;
        const y = ((committed ? event.clientY : drag.y) - area.top) / area.height;
        controlsRef.current.onDockPiece?.(piece, x, y);
      } else {
        resetPull();
      }
      delete drag.source.dataset.dragging;
      drag = undefined;
    };

    const onResize = () => {
      if (!renderer) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const currentMobile = w < 768;
      const currentDpr = Math.min(window.devicePixelRatio || 1, currentMobile ? 1 : 1.25);
      renderer.setPixelRatio(currentDpr);
      renderer.setSize(w, h);
      renderer.getDrawingBufferSize(uniforms.uResolution.value);
    };

    const onContextLost = (e) => {
      e.preventDefault();
      webglReady = false;
      delete root.dataset.webgl;
    };

    renderer?.domElement.addEventListener('webglcontextlost', onContextLost);
    root.addEventListener('pointerdown', onDragStart);
    root.addEventListener('pointermove', onDragMove);
    root.addEventListener('pointerup', onDragEnd);
    root.addEventListener('pointercancel', onDragEnd);
    root.addEventListener('lostpointercapture', onDragEnd);
    root.addEventListener('click', suppressDragClick, true);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);
    onResize();

    let rafId = 0;
    let lastTs = performance.now();

    const anchorPosition = new THREE.Vector2();
    const miniUniforms = {
      uShape: { value: 0 },
      uShapeWeights: { value: Array(SHAPE_COUNT).fill(0) },
      uSplit: { value: 0 },
      uPull: { value: new THREE.Vector2() },
      uGrip: { value: 0 },
      uSquish: { value: 0 },
      uOffset: { value: new THREE.Vector2() },
      uScale: { value: 1 },
      uVisibility: { value: 1 },
      uJellyColor: { value: new THREE.Color() },
      uRimColor: { value: new THREE.Color() },
    };
    const mainUniforms = { ...sceneUniforms };
    const miniatureMotions = new WeakMap();
    const minis = root.getElementsByClassName('jelly-model-preview');
    const positionOnScreen = (center, bounds, projection) => center.set(
      (bounds.left + bounds.width / 2 - window.innerWidth / 2) * projection,
      (window.innerHeight / 2 - bounds.top - bounds.height / 2) * projection,
    );

    const animate = (now) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      const { paused: holding, anchorRef: activeAnchor } = controlsRef.current;
      const still = holding || reducedMotion.matches;
      if (!still) uniforms.uTime.value += dt;

      const anchor = activeAnchor?.current;
      const rect = anchor?.getBoundingClientRect();
      const projection = (3.2 / 1.35) * 2 / Math.min(window.innerWidth, window.innerHeight);
      let targetScale = uniforms.uScale.value;
      if (rect?.width && rect.height) {
        positionOnScreen(anchorPosition, rect, projection);
        targetScale = Math.min(rect.width, rect.height) * (anchor === stage ? 0.46 : 0.44) * projection;
      } else {
        anchorPosition.copy(uniforms.uOffset.value);
      }

      const pullMain = anchor && deformingSource === anchor;
      const follow = anchor === stage || pullMain || reducedMotion.matches ? 1 : 1 - Math.exp(-dt * 10);
      if (pullMain) sceneUniforms.uPull.value.copy(pull);
      else sceneUniforms.uPull.value.set(0, 0);
      sceneUniforms.uGrip.value = pullMain ? uniforms.uGrip.value : 0;
      sceneUniforms.uOffset.value.lerp(anchorPosition, follow);
      sceneUniforms.uScale.value = THREE.MathUtils.lerp(sceneUniforms.uScale.value, targetScale, follow);

      if (renderer && !shaderFailed && !renderer.getContext().isContextLost()) {
        renderer.setScissorTest(false);
        renderer.clear();
        renderer.render(scene, camera);
        for (const mini of minis) {
          const bounds = mini.getBoundingClientRect();
          if (!bounds.width || bounds.bottom < 0 || bounds.top > window.innerHeight) continue;
          const opacity = Number(getComputedStyle(mini).opacity);
          if (opacity <= 0.001) continue;
          const shape = Number(mini.dataset.shape);
          let motion = miniatureMotions.get(mini);
          if (!motion) {
            motion = {
              shape,
              weights: Array.from({ length: SHAPE_COUNT }, (_, index) => Number(index === shape)),
              color: new THREE.Color(mini.dataset.color),
              rimColor: new THREE.Color(mini.dataset.rim),
              targetColor: new THREE.Color(),
              targetRimColor: new THREE.Color(),
            };
            miniatureMotions.set(mini, motion);
          }
          const blend = reducedMotion.matches ? 1 : 1 - Math.exp(-dt * 9);
          motion.shape = THREE.MathUtils.lerp(motion.shape, shape, blend);
          motion.weights.forEach((weight, index) => {
            motion.weights[index] = THREE.MathUtils.lerp(weight, Number(index === shape), blend);
          });
          motion.color.lerp(motion.targetColor.set(mini.dataset.color), blend);
          motion.rimColor.lerp(motion.targetRimColor.set(mini.dataset.rim), blend);
          miniUniforms.uShape.value = motion.shape;
          miniUniforms.uShapeWeights.value = motion.weights;
          miniUniforms.uSplit.value = Number(mini.dataset.split || 0);
          miniUniforms.uVisibility.value = opacity;
          miniUniforms.uJellyColor.value.copy(motion.color);
          miniUniforms.uRimColor.value.copy(motion.rimColor);
          miniUniforms.uScale.value = bounds.width * 0.39 * projection;
          positionOnScreen(miniUniforms.uOffset.value, bounds, projection);
          const pullMini = deformingSource === mini;
          if (pullMini) miniUniforms.uPull.value.copy(pull);
          else miniUniforms.uPull.value.set(0, 0);
          miniUniforms.uGrip.value = pullMini ? uniforms.uGrip.value : 0;
          const padding = bounds.width * (pullMini ? 0.8 : 0.26);
          const left = Math.max(bounds.left - padding, 0);
          const top = Math.max(bounds.top - padding, 0);
          const right = Math.min(bounds.right + padding, window.innerWidth);
          const bottom = Math.min(bounds.bottom + padding, window.innerHeight);
          if (right <= left || bottom <= top) continue;
          renderer.setScissor(left, window.innerHeight - bottom, right - left, bottom - top);
          renderer.setScissorTest(true);
          Object.assign(sceneUniforms, miniUniforms);
          material.uniformsNeedUpdate = true;
          renderer.render(scene, camera);
          Object.assign(sceneUniforms, mainUniforms);
          material.uniformsNeedUpdate = true;
        }
        renderer.setScissorTest(false);
        if (!webglReady && !shaderFailed) {
          webglReady = true;
          root.dataset.webgl = '';
        }
      }
      if (!webglReady) {
        stage.style.setProperty('--pull-x', `${pull.x * 26}px`);
        stage.style.setProperty('--pull-y', `${pull.y * -26}px`);
        stage.style.setProperty('--stretch-x', 1 + Math.abs(pull.x) * 0.34 + uniforms.uSquish.value * 0.2);
        stage.style.setProperty('--stretch-y', 1 + Math.abs(pull.y) * 0.34 - uniforms.uSquish.value * 0.25);
      }
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      renderer?.domElement.removeEventListener('webglcontextlost', onContextLost);
      root.removeEventListener('click', suppressDragClick, true);
      root.removeEventListener('pointerdown', onDragStart);
      root.removeEventListener('pointermove', onDragMove);
      root.removeEventListener('pointerup', onDragEnd);
      root.removeEventListener('pointercancel', onDragEnd);
      root.removeEventListener('lostpointercapture', onDragEnd);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      quad.geometry.dispose();
      material.dispose();
      gsap.killTweensOf([pull, uniforms.uGrip, uniforms.uMouse.value]);
      renderer?.dispose();
      renderer?.domElement.remove();
      delete root.dataset.webgl;
    };
  }, [heroStageRef, sceneRootRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none"
    />
  );
}
