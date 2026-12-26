import { useEffect, useRef, useState } from 'react';

export type SceneKind =
  | 'living-chemistry' | 'linear' | 'atom' | 'newton' | 'friction' | 'cell' | 'mole'
  | 'life' | 'resultant' | 'bond' | 'moment' | 'equilibrium' | 'continuity'
  | 'pressure' | 'matter' | 'reaction' | 'tissue' | 'photosynthesis' | 'separation'
  | 'waves' | 'optics' | 'human' | 'excretion' | 'reproduction' | 'virus'
  | 'food-tests' | 'sodium' | 'fungus' | 'plant-propagation' | 'flower' | 'germination' | 'buoyancy' | 'conductivity' | 'plant-response' | 'phototropism' | 'plant-growth';

type Vec3 = [number, number, number];
type Shape = 'sphere' | 'box' | 'cylinder' | 'cone' | 'torus';
type DrawItem = {
  shape: Shape;
  position: Vec3;
  scale: Vec3;
  rotation: Vec3;
  color: number;
  opacity: number;
};
type Props = { kind: SceneKind; value: number; running: boolean; speed: number; className?: string; hint?: string; ariaLabel?: string };

type Geometry = { vertices: Float32Array; normals: Float32Array; indices: Uint16Array };
type GpuGeometry = { vertex: WebGLBuffer; normal: WebGLBuffer; index: WebGLBuffer; count: number };

const VERTEX_SHADER = `
attribute vec3 a_position;
attribute vec3 a_normal;
uniform mat4 u_viewProjection;
uniform mat4 u_model;
uniform mat3 u_normalMatrix;
varying vec3 v_normal;
varying vec3 v_worldPosition;
void main() {
  vec4 world = u_model * vec4(a_position, 1.0);
  v_worldPosition = world.xyz;
  v_normal = normalize(u_normalMatrix * a_normal);
  gl_Position = u_viewProjection * world;
}`;
const FRAGMENT_SHADER = `
precision mediump float;
uniform vec4 u_color;
uniform vec3 u_camera;
varying vec3 v_normal;
varying vec3 v_worldPosition;
void main() {
  vec3 n = normalize(v_normal);
  vec3 lightDirection = normalize(vec3(-0.45, 0.88, 0.62));
  float diffuse = max(dot(n, lightDirection), 0.0);
  vec3 viewDirection = normalize(u_camera - v_worldPosition);
  vec3 halfDirection = normalize(lightDirection + viewDirection);
  float specular = pow(max(dot(n, halfDirection), 0.0), 30.0) * 0.32;
  float rim = pow(1.0 - max(dot(n, viewDirection), 0.0), 2.0) * 0.12;
  float lighting = 0.43 + diffuse * 0.72;
  vec3 color = u_color.rgb * lighting + vec3(specular + rim);
  gl_FragColor = vec4(color, u_color.a);
}`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to create WebGL shader.');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || 'Shader compilation failed.';
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!program) throw new Error('Unable to create WebGL program.');
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) || 'WebGL program linking failed.';
    gl.deleteProgram(program);
    throw new Error(message);
  }
  return program;
}

function geometryFor(shape: Shape): Geometry {
  const vertices: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  if (shape === 'sphere') {
    const latitudes = 22;
    const longitudes = 30;
    for (let lat = 0; lat <= latitudes; lat++) {
      const theta = lat * Math.PI / latitudes;
      for (let lon = 0; lon <= longitudes; lon++) {
        const phi = lon * Math.PI * 2 / longitudes;
        const x = Math.sin(theta) * Math.cos(phi);
        const y = Math.cos(theta);
        const z = Math.sin(theta) * Math.sin(phi);
        vertices.push(x, y, z);
        normals.push(x, y, z);
      }
    }
    for (let lat = 0; lat < latitudes; lat++) {
      for (let lon = 0; lon < longitudes; lon++) {
        const a = lat * (longitudes + 1) + lon;
        const b = a + longitudes + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  } else if (shape === 'box') {
    const faces: Array<{ n: Vec3; v: Vec3[] }> = [
      { n: [0, 0, 1], v: [[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]] },
      { n: [0, 0, -1], v: [[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]] },
      { n: [1, 0, 0], v: [[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]] },
      { n: [-1, 0, 0], v: [[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]] },
      { n: [0, 1, 0], v: [[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]] },
      { n: [0, -1, 0], v: [[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]] },
    ];
    faces.forEach(({ n, v }) => {
      const base = vertices.length / 3;
      v.forEach((p) => { vertices.push(...p); normals.push(...n); });
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
  } else if (shape === 'cylinder' || shape === 'cone') {
    const sides = 36;
    for (let i = 0; i <= sides; i++) {
      const angle = i * Math.PI * 2 / sides;
      const x = Math.cos(angle);
      const z = Math.sin(angle);
      const topRadius = shape === 'cone' ? 0.025 : 1;
      vertices.push(x, -1, z, x * topRadius, 1, z * topRadius);
      const slope = shape === 'cone' ? 0.5 : 0;
      const len = Math.hypot(x, slope, z);
      normals.push(x / len, slope / len, z / len, x / len, slope / len, z / len);
    }
    for (let i = 0; i < sides; i++) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const bottomCenter = vertices.length / 3;
    vertices.push(0, -1, 0); normals.push(0, -1, 0);
    const bottomRimStart = vertices.length / 3;
    for (let i = 0; i < sides; i++) {
      const angle = i * Math.PI * 2 / sides;
      vertices.push(Math.cos(angle), -1, Math.sin(angle));
      normals.push(0, -1, 0);
    }
    let topCenter = -1;
    let topRimStart = -1;
    if (shape === 'cylinder') {
      topCenter = vertices.length / 3;
      vertices.push(0, 1, 0); normals.push(0, 1, 0);
      topRimStart = vertices.length / 3;
      for (let i = 0; i < sides; i++) {
        const angle = i * Math.PI * 2 / sides;
        vertices.push(Math.cos(angle), 1, Math.sin(angle));
        normals.push(0, 1, 0);
      }
    }
    for (let i = 0; i < sides; i++) {
      const next = (i + 1) % sides;
      indices.push(bottomCenter, bottomRimStart + i, bottomRimStart + next);
      if (shape === 'cylinder') indices.push(topCenter, topRimStart + next, topRimStart + i);
    }
  } else {
    const radial = 10;
    const tubular = 42;
    const majorRadius = 0.82;
    const minorRadius = 0.18;
    for (let i = 0; i <= tubular; i++) {
      const u = i * Math.PI * 2 / tubular;
      for (let j = 0; j <= radial; j++) {
        const v = j * Math.PI * 2 / radial;
        const ring = majorRadius + minorRadius * Math.cos(v);
        const x = ring * Math.cos(u);
        const y = minorRadius * Math.sin(v);
        const z = ring * Math.sin(u);
        vertices.push(x, y, z);
        normals.push(Math.cos(v) * Math.cos(u), Math.sin(v), Math.cos(v) * Math.sin(u));
      }
    }
    for (let i = 0; i < tubular; i++) {
      for (let j = 0; j < radial; j++) {
        const a = i * (radial + 1) + j;
        const b = a + radial + 1;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }
  return { vertices: new Float32Array(vertices), normals: new Float32Array(normals), indices: new Uint16Array(indices) };
}

function perspective(fov: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fov / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function lookAt(eye: Vec3, center: Vec3, up: Vec3 = [0, 1, 0]) {
  let zx = eye[0] - center[0];
  let zy = eye[1] - center[1];
  let zz = eye[2] - center[2];
  let length = Math.hypot(zx, zy, zz) || 1;
  zx /= length; zy /= length; zz /= length;
  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  length = Math.hypot(xx, xy, xz) || 1;
  xx /= length; xy /= length; xz /= length;
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;
  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]), 1,
  ]);
}

function multiply(a: Float32Array, b: Float32Array) {
  const out = new Float32Array(16);
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      out[column * 4 + row] =
        a[row] * b[column * 4] +
        a[4 + row] * b[column * 4 + 1] +
        a[8 + row] * b[column * 4 + 2] +
        a[12 + row] * b[column * 4 + 3];
    }
  }
  return out;
}

function quaternionFromEuler(rotation: Vec3): [number, number, number, number] {
  const [x, y, z] = rotation.map((v) => v / 2) as Vec3;
  const sx = Math.sin(x); const cx = Math.cos(x);
  const sy = Math.sin(y); const cy = Math.cos(y);
  const sz = Math.sin(z); const cz = Math.cos(z);
  return [sx * cy * cz - cx * sy * sz, cx * sy * cz + sx * cy * sz, cx * cy * sz - sx * sy * cz, cx * cy * cz + sx * sy * sz];
}

function modelMatrix(position: Vec3, rotation: Vec3, scale: Vec3) {
  const [x, y, z, w] = quaternionFromEuler(rotation);
  const x2 = x + x; const y2 = y + y; const z2 = z + z;
  const xx = x * x2; const xy = x * y2; const xz = x * z2;
  const yy = y * y2; const yz = y * z2; const zz = z * z2;
  const wx = w * x2; const wy = w * y2; const wz = w * z2;
  return new Float32Array([
    (1 - (yy + zz)) * scale[0], (xy + wz) * scale[0], (xz - wy) * scale[0], 0,
    (xy - wz) * scale[1], (1 - (xx + zz)) * scale[1], (yz + wx) * scale[1], 0,
    (xz + wy) * scale[2], (yz - wx) * scale[2], (1 - (xx + yy)) * scale[2], 0,
    position[0], position[1], position[2], 1,
  ]);
}

function normalMatrix(rotation: Vec3, scale: Vec3) {
  const inverseScale: Vec3 = [1 / scale[0], 1 / scale[1], 1 / scale[2]];
  const matrix = modelMatrix([0, 0, 0], rotation, inverseScale);
  return new Float32Array([matrix[0], matrix[1], matrix[2], matrix[4], matrix[5], matrix[6], matrix[8], matrix[9], matrix[10]]);
}

function hexRgb(hex: number): [number, number, number] {
  return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
}

function makeScene(kind: SceneKind, value: number, t: number): DrawItem[] {
  const out: DrawItem[] = [];
  const add = (shape: Shape, position: Vec3, scale: Vec3, color: number, rotation: Vec3 = [0, 0, 0], opacity = 1) => out.push({ shape, position, scale, color, rotation, opacity });
  const sphere = (p: Vec3, s: Vec3, c: number, r: Vec3 = [0, 0, 0], a = 1) => add('sphere', p, s, c, r, a);
  const box = (p: Vec3, s: Vec3, c: number, r: Vec3 = [0, 0, 0], a = 1) => add('box', p, s, c, r, a);
  const cylinder = (p: Vec3, s: Vec3, c: number, r: Vec3 = [0, 0, 0], a = 1) => add('cylinder', p, s, c, r, a);
  const cone = (p: Vec3, s: Vec3, c: number, r: Vec3 = [0, 0, 0], a = 1) => add('cone', p, s, c, r, a);
  const torus = (p: Vec3, s: Vec3, c: number, r: Vec3 = [0, 0, 0], a = 1) => add('torus', p, s, c, r, a);
  const rod = (a: Vec3, b: Vec3, radius: number, color: number, opacity = 1) => {
    const dx = b[0] - a[0]; const dy = b[1] - a[1]; const dz = b[2] - a[2];
    const length = Math.hypot(dx, dy, dz) || 0.001;
    const nx = dx / length; const ny = dy / length; const nz = dz / length;
    const dot = Math.max(-1, Math.min(1, ny));
    let qx = nz; let qy = 0; let qz = -nx; let qw = 1 + dot;
    if (qw < 0.00001) { qx = 1; qy = 0; qz = 0; qw = 0; }
    const ql = Math.hypot(qx, qy, qz, qw) || 1;
    qx /= ql; qy /= ql; qz /= ql; qw /= ql;
    // Convert the alignment quaternion into Euler angles for the shared primitive transform.
    const rx = Math.atan2(2 * (qw * qx + qy * qz), 1 - 2 * (qx * qx + qy * qy));
    const ry = Math.asin(Math.max(-1, Math.min(1, 2 * (qw * qy - qz * qx))));
    const rz = Math.atan2(2 * (qw * qz + qx * qy), 1 - 2 * (qy * qy + qz * qz));
    cylinder([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [radius, length / 2, radius], color, [rx, ry, rz], opacity);
  };
  const arrow = (a: Vec3, b: Vec3, color: number, radius = 0.035) => {
    const dx = b[0] - a[0]; const dy = b[1] - a[1]; const dz = b[2] - a[2];
    const length = Math.hypot(dx, dy, dz) || 1;
    const tip: Vec3 = [b[0] - dx / length * 0.2, b[1] - dy / length * 0.2, b[2] - dz / length * 0.2];
    rod(a, tip, radius, color);
    const nx = dx / length; const ny = dy / length; const nz = dz / length;
    const dot = Math.max(-1, Math.min(1, ny));
    let qx = nz; let qy = 0; let qz = -nx; let qw = 1 + dot;
    if (qw < 0.00001) { qx = 1; qz = 0; qw = 0; }
    const ql = Math.hypot(qx, qy, qz, qw) || 1;
    qx /= ql; qy /= ql; qz /= ql; qw /= ql;
    const rx = Math.atan2(2 * (qw * qx + qy * qz), 1 - 2 * (qx * qx + qy * qy));
    const ry = Math.asin(Math.max(-1, Math.min(1, 2 * (qw * qy - qz * qx))));
    const rz = Math.atan2(2 * (qw * qz + qx * qy), 1 - 2 * (qy * qy + qz * qz));
    cone(tip, [radius * 3.3, 0.22, radius * 3.3], color, [rx, ry, rz]);
  };
  const floor = () => {
    box([0, -2.04, 0], [4.3, 0.055, 2.7], 0x153747, [0, 0, 0], 1);
    for (let x = -3.7; x <= 3.71; x += 0.45) rod([x, -1.976, -2.2], [x, -1.976, 2.2], 0.006, 0x2a5965, 0.6);
    for (let z = -2.2; z <= 2.21; z += 0.45) rod([-4, -1.976, z], [4, -1.976, z], 0.006, 0x2a5965, 0.6);
  };
  if (kind !== 'living-chemistry') floor();
  if (kind === 'living-chemistry') {
    // Carbohydrate chain, protein-like folded chain and a lipid head/tail.
    const sugarUnits = Math.round(3 + value * 1.5);
    for (let i = 0; i < sugarUnits; i++) {
      const angle = i * Math.PI * 2 / sugarUnits;
      sphere([-2.05 + Math.cos(angle) * 0.58, 0.45 + Math.sin(angle) * 0.48, 0], [0.26, 0.26, 0.26], i % 2 ? 0xf3bb62 : 0x73d8ad);
      if (i > 0) rod([-2.05 + Math.cos((i - 1) * Math.PI * 2 / sugarUnits) * 0.58, 0.45 + Math.sin((i - 1) * Math.PI * 2 / sugarUnits) * 0.48, 0], [-2.05 + Math.cos(angle) * 0.58, 0.45 + Math.sin(angle) * 0.48, 0], 0.045, 0xf4dc9a);
    }
    const chain: Vec3[] = [];
    for (let i = 0; i < Math.round(6 + value * 2); i++) chain.push([Math.sin(i * 0.85) * 0.55, 0.15 + i * 0.18, 0.22 * Math.cos(i * 1.4)]);
    chain.forEach((p, i) => { sphere([p[0], p[1] - 0.2, p[2]], [0.16, 0.16, 0.16], [0xe57883, 0x72c7f2, 0xd7b5ff][i % 3], [0, t * 0.15, 0]); if (i) rod(chain[i - 1], p, 0.055, 0xc3b3da); });
    sphere([1.75, 0.95, 0], [0.32, 0.32, 0.32], 0x8ccfff);
    rod([1.75, 0.64, 0], [1.75, -0.25, 0], 0.08, 0x8ccfff);
    rod([1.75, -0.18, 0], [1.75, -1.1, 0.14], 0.07, 0xe8b96b);
    rod([1.75, -0.18, 0], [1.75, -1.1, -0.14], 0.07, 0xe8b96b);
  } else if (kind === 'linear' || kind === 'newton' || kind === 'friction') {
    box([0, -1.65, 0], [3.6, 0.12, 0.72], kind === 'friction' ? 0x8c7564 : 0x8ba4ae);
    const roughnessCount = Math.round(10 + value * 1.2);
    for (let i = 0; i < (kind === 'friction' ? roughnessCount : 22); i++) {
      const x = -3.35 + i * (kind === 'friction' ? 6.7 / roughnessCount : 0.32);
      if (kind === 'friction') cone([x, -1.42, 0], [0.07, 0.045 + value * 0.009, 0.07], 0xc6a58c, [0, 0, Math.PI]);
      else rod([x, -1.48, -0.52], [x, -1.48, 0.52], 0.012, 0xd0e1e7, 0.75);
    }
    const travel = kind === 'linear' ? Math.sin(t * 0.65 * Math.max(0.3, value / 1.8)) * 1.55 : kind === 'friction' ? Math.sin(t * 0.8) * (0.46 / (1 + value * 0.18)) : Math.sin(t * 0.7) * 0.25;
    const cartX = kind === 'newton' ? -0.4 + Math.max(0, value - 10) / 90 * 1.2 * Math.sin(t * 0.9) : travel;
    box([cartX, -0.78, 0], [0.86, 0.42, 0.55], kind === 'friction' ? 0xd48a58 : 0x5fbfc8, [0, 0, kind === 'friction' ? 0.03 : 0]);
    box([cartX, -0.43, 0], [0.52, 0.08, 0.4], 0xa4edf0);
    [-0.52, 0.52].forEach((x) => {
      torus([cartX + x, -1.18, 0], [0.28, 0.28, 0.28], 0x233a48, [Math.PI / 2, 0, 0]);
      sphere([cartX + x, -1.18, 0], [0.08, 0.08, 0.08], 0xa4c7d0);
    });
    if (kind === 'newton') arrow([cartX - 1.45, -0.8, 0], [cartX - 0.75, -0.8, 0], 0xffcd76, 0.045);
    if (kind === 'friction') {
      arrow([cartX + 0.9, -0.8, 0], [cartX + 0.25, -0.8, 0], 0xf38b78, 0.035);
      arrow([cartX, -0.27, 0], [cartX, 0.35, 0], 0x7ed8ff, 0.035);
      for (let i = 0; i < 8; i++) sphere([cartX + Math.sin(t * 5 + i) * 0.55, -1.35 + Math.sin(t * 6 + i) * 0.08, 0.22], [0.035, 0.035, 0.035], 0xffd783);
    }
    if (kind === 'newton') arrow([cartX, -0.2, 0], [cartX + 0.4 + value / 80, -0.2, 0], 0xffce75, 0.045);
  } else if (kind === 'atom') {
    const shells = Math.round(value);
    sphere([0, 0.05, 0], [0.48, 0.48, 0.48], 0xe18d9d);
    sphere([-0.18, 0.2, 0.17], [0.19, 0.19, 0.19], 0xffdd94);
    sphere([0.18, -0.16, -0.12], [0.19, 0.19, 0.19], 0x89d1ff);
    for (let i = 0; i < shells; i++) {
      const radius = 0.9 + i * 0.43;
      const tilt = 0.32 + i * 0.42;
      torus([0, 0.05, 0], [radius, radius * 0.92, radius], 0x64c8df, [tilt, i * 0.48, i * 0.25], 0.8);
      const angle = t * (1.3 - i * 0.12) + i * 1.8;
      sphere([Math.cos(angle) * radius, 0.05 + Math.sin(angle) * radius * Math.sin(tilt), Math.sin(angle) * radius * Math.cos(tilt)], [0.105, 0.105, 0.105], 0x9af5db, [0, angle, 0]);
    }
  } else if (kind === 'cell') {
    // Plant cell: cell wall, membrane, vacuole, nucleus and chloroplasts.
    const cx = -1.45;
    const corners: Vec3[] = [[cx - .78,-.82,-.55],[cx + .78,-.82,-.55],[cx + .78,.82,-.55],[cx - .78,.82,-.55],[cx - .78,-.82,.55],[cx + .78,-.82,.55],[cx + .78,.82,.55],[cx - .78,.82,.55]];
    [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(([a,b]) => rod(corners[a], corners[b], 0.055, 0x8fd59a));
    box([cx, 0, 0], [0.7, 0.72, 0.46], 0x6ebdd7, [0, 0, 0], 0.24);
    sphere([cx - 0.28, 0.38, 0.08], [0.28, 0.28, 0.28], 0x9a7bd8);
    sphere([cx - 0.22, 0.4, 0.3], [0.105, 0.105, 0.105], 0xdcc7ff);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      sphere([cx + Math.cos(a) * 0.53, Math.sin(a) * 0.48, Math.sin(a * 2) * 0.27], [0.2, 0.11, 0.12], 0x4ea76b, [0, a, 0]);
    }
    // Animal cell on the right for direct comparison.
    sphere([1.45, 0, 0], [0.9, 0.78, 0.78], 0x7fbdd8, [0, 0, 0], 0.16);
    sphere([1.4, 0.1, 0.02], [0.34, 0.34, 0.34], 0x9575d4);
    sphere([1.48, 0.1, 0.28], [0.12, 0.12, 0.12], 0xdcc7ff);
    for (let i = 0; i < 7; i++) {
      const a = i * Math.PI * 2 / 7;
      sphere([1.45 + Math.cos(a) * 0.57, Math.sin(a) * 0.47, Math.sin(a * 2) * 0.35], [0.18, 0.105, 0.1], i % 2 ? 0xe0a16f : 0x66bca4, [0, a, 0]);
    }
  } else if (kind === 'mole') {
    const count = Math.round(10 + value * 8);
    for (let i = 0; i < count; i++) {
      const x = (i % 5 - 2) * 0.47;
      const y = (Math.floor(i / 5) % 4 - 1.4) * 0.43;
      const z = (Math.floor(i / 20) - 0.5) * 0.7;
      sphere([x, y + Math.sin(t * 1.8 + i) * 0.025, z], [0.17, 0.17, 0.17], [0x70c8ed, 0xe6b86a, 0x91d8ae][i % 3], [0, t * 0.12 + i, 0]);
    }
    box([0, 0, -0.86], [1.55, 1.55, 0.035], 0x8cc9d1, [0, 0, 0], 0.25);
    box([0, -1.56, 0], [1.6, 0.035, 0.9], 0x8cc9d1, [0, 0, 0], 0.35);
  } else if (kind === 'life') {
    const growth = 0.55 + value * 0.085;
    cylinder([0, -0.25 + (growth - 1) * 0.62, 0], [0.12, 1.18 * growth, 0.12], 0x8eac5e, [0, 0, 0]);
    rod([0, -1.2, 0], [-0.42, -1.88, 0.18], 0.08, 0x96734e);
    rod([0, -1.2, 0], [0.42, -1.88, -0.18], 0.08, 0x96734e);
    rod([0, -1.2, 0], [0, -1.92, 0], 0.09, 0x96734e);
    for (let i = 0; i < 7; i++) {
      const side = i % 2 ? 1 : -1;
      const y = (-0.75 + Math.floor(i / 2) * 0.42) * growth;
      const x = side * (0.72 + (i % 3) * 0.08) * growth;
      rod([0, y, 0], [x, y + 0.25 * growth, 0], 0.045, 0x7cae60);
      sphere([x, y + 0.34 * growth, 0], [0.56 * growth, 0.15 * growth, 0.32 * growth], 0x4eab69, [0, 0, side * -0.22]);
    }
    sphere([0.12, 1.18 * growth, 0], [0.38, 0.38, 0.38], 0xe7a1a8);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      sphere([0.12 + Math.cos(a) * 0.28, 1.18 * growth + Math.sin(a) * 0.28, 0.14], [0.18, 0.18, 0.18], 0xffd078);
    }
  } else if (kind === 'resultant') {
    const origin: Vec3 = [-1.65, -1.05, 0];
    const angle = value * Math.PI / 180;
    const first: Vec3 = [origin[0] + 2.05, origin[1], 0];
    const second: Vec3 = [origin[0] + 2.05 * Math.cos(angle), origin[1] + 2.05 * Math.sin(angle), 0];
    const resultant: Vec3 = [first[0] + second[0] - origin[0], first[1] + second[1] - origin[1], 0];
    sphere(origin, [0.15, 0.15, 0.15], 0xf4f4f0);
    arrow(origin, first, 0x61d4f1, 0.06);
    arrow(origin, second, 0xffc86d, 0.06);
    arrow(origin, resultant, 0x8be0ac, 0.075);
  } else if (kind === 'bond') {
    // Covalent molecule: two shared-electron bonds and a third atom.
    const bondRadius = 0.045 + value * 0.018;
    sphere([-1.05, 0.15, 0], [0.58, 0.58, 0.58], 0x70c9ec);
    sphere([0.1, 0.15, 0], [0.52, 0.52, 0.52], 0xf1bd6e);
    sphere([1.12, 0.15, 0], [0.42, 0.42, 0.42], 0x82dba4);
    rod([-0.52, 0.15, 0], [-0.36, 0.15, 0], bondRadius, 0xeaf6f1);
    rod([0.55, 0.15, 0], [0.73, 0.15, 0], bondRadius, 0xeaf6f1);
    for (let i = 0; i < 8; i++) {
      const a = t * 1.2 + i * Math.PI / 4;
      sphere([Math.cos(a) * 0.8, 0.72 + Math.sin(a) * 0.12, Math.sin(a) * 0.5], [0.055, 0.055, 0.055], 0xf2efb1);
    }
  } else if (kind === 'moment' || kind === 'equilibrium') {
    const angle = kind === 'moment' ? (value - 50) / 50 * 0.23 : 0;
    const loadScale = 0.25 + value * 0.001;
    cone([0, -1.38, 0], [0.48, 0.55, 0.48], 0xf1bf78);
    box([0, -0.76, 0], [3.05, 0.105, 0.34], 0x75b9d2, [0, 0, -angle]);
    const left = [-2.0, -0.76 + Math.sin(angle) * -2.0 - 0.32, 0] as Vec3;
    const right = [2.0, -0.76 + Math.sin(angle) * 2.0 - 0.32, 0] as Vec3;
    rod([left[0], left[1] + 0.3, 0], [left[0], left[1] - 0.1, 0], 0.05, 0xd5e2e8);
    rod([right[0], right[1] + 0.3, 0], [right[0], right[1] - 0.1, 0], 0.05, 0xd5e2e8);
    if (kind === 'moment') {
      cylinder([right[0], right[1] - 0.45, 0], [0.34, 0.27, 0.34], 0xe6a86c);
      const forceLength = 0.5 + value / 100 * 0.9;
      arrow([right[0], right[1] + forceLength, 0], [right[0], right[1] + 0.3, 0], 0xffc86d, 0.055);
    } else {
      cylinder([left[0], left[1] - 0.45, 0], [loadScale, 0.27, loadScale], 0xe6a86c);
      cylinder([right[0], right[1] - 0.45, 0], [loadScale, 0.27, loadScale], 0xe6a86c);
    }
    sphere([0, -0.64, 0.25], [0.12, 0.12, 0.12], 0xffe3a5);
  } else if (kind === 'continuity') {
    const gap = 0.25 + value * 0.12 + Math.sin(t * 0.7) * 0.08;
    sphere([-gap, 0, 0], [0.72, 0.7, 0.66], 0x78c7ce, [0, 0, 0], 0.2);
    sphere([gap, 0, 0], [0.72, 0.7, 0.66], 0x78c7ce, [0, 0, 0], 0.2);
    for (let i = 0; i < 4; i++) {
      const y = (i - 1.5) * 0.26;
      rod([-gap - 0.24, y, 0], [-gap + 0.24, -y, 0.18], 0.075, i % 2 ? 0xe2a36e : 0x9678cc);
      rod([gap - 0.24, -y, -0.18], [gap + 0.24, y, 0], 0.075, i % 2 ? 0xe2a36e : 0x9678cc);
    }
    torus([-gap, 0, 0], [0.72, 0.72, 0.72], 0x6cc8bb, [Math.PI / 2, 0, 0], 0.4);
    torus([gap, 0, 0], [0.72, 0.72, 0.72], 0x6cc8bb, [Math.PI / 2, 0, 0], 0.4);
  } else if (kind === 'pressure') {
    // Transparent vertical vessel with a liquid column and depth-sensitive arrows.
    box([0, -0.05, 0], [0.88, 1.72, 0.72], 0x75d2ee, [0, 0, 0], 0.13);
    box([0, -1.55, 0], [0.86, 0.16, 0.7], 0x65bde0, [0, 0, 0], 0.8);
    const waterHeight = 1.55;
    cylinder([0, -1.52 + waterHeight, 0], [0.73, waterHeight, 0.58], 0x3baee0, [0, 0, 0], 0.42);
    for (let i = 0; i < 4; i++) {
      const y = 0.85 - i * 0.48;
      const width = 0.2 + i * 0.16;
      arrow([0.82, y, 0], [0.82 + width, y, 0], 0x83d8ff, 0.03 + i * 0.005);
      sphere([0.78, y, 0], [0.055, 0.055, 0.055], 0xeafaff);
    }
    const probeY = 0.85 - (value / 100) * 1.44;
    const selectedPressure = 0.25 + (value / 100) * 0.62;
    rod([-0.96, probeY, 0.02], [0.96, probeY, 0.02], 0.018, 0xffe09a, 0.85);
    sphere([0.82, probeY, 0.04], [0.09, 0.09, 0.09], 0xffe09a);
    arrow([0.98, probeY, 0.04], [0.98 + selectedPressure, probeY, 0.04], 0xffd078, 0.05);
  } else if (kind === 'matter') {
    const centers = [-2.25, 0, 2.25];
    centers.forEach((cx, state) => {
      box([cx, -0.15, 0], [0.92, 1.16, 0.82], 0x8ac9d9, [0, 0, 0], 0.1);
      const thermalMovement = 0.3 + value / 65;
      for (let i = 0; i < 15; i++) {
        let x = (i % 3 - 1) * 0.42;
        let y = (Math.floor(i / 3) % 3 - 1) * 0.42;
        let z = (Math.floor(i / 9) - 0.5) * 0.45;
        if (state === 0) { x *= 0.78; y *= 0.78; z *= 0.78; }
        if (state === 1) { x *= 0.86; y *= 0.76; z *= 0.9; x += Math.sin(t * thermalMovement + i) * 0.06; y += Math.cos(t * thermalMovement * 1.2 + i) * 0.055; }
        if (state === 2) { x = Math.sin(i * 3.1 + t * thermalMovement * 0.55) * 0.72; y = Math.cos(i * 4.7 + t * thermalMovement * 0.72) * 0.93; z = Math.sin(i * 2.4 + t * thermalMovement * 0.6) * 0.72; }
        sphere([cx + x, y - 0.15, z], [0.13, 0.13, 0.13], [0x71c4e9, 0xe8b36d, 0x9ce2b3][state]);
      }
    });
  } else if (kind === 'reaction') {
    const count = 14;
    const thermalSpeed = 0.45 + value / 34;
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? -1 : 1;
      const x = side * (0.95 + Math.sin(t * thermalSpeed + i) * 0.65);
      const y = Math.cos(t * thermalSpeed * 0.92 + i * 1.7) * 0.7;
      const z = Math.sin(t * thermalSpeed * 0.78 + i) * 0.45;
      sphere([x, y, z], [0.17, 0.17, 0.17], i % 2 ? 0x73c6eb : 0xf0bd6a);
      if (i % 3 === 0) sphere([x + side * 0.22, y + 0.16, z], [0.11, 0.11, 0.11], 0xf3e6bc);
    }
    for (let i = 0; i < 9; i++) sphere([Math.sin(t * thermalSpeed * 1.4 + i) * 0.3, Math.cos(t * thermalSpeed + i * 1.2) * 0.35, Math.sin(i * 1.4 + t * thermalSpeed) * 0.35], [0.035, 0.035, 0.035], 0xffdf96);
  } else if (kind === 'tissue') {
    // Meristem cells at the root tip and differentiated tissue strands.
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        const x = (col - 2) * 0.38;
        const y = 0.95 - row * 0.39;
        const z = (col % 2) * 0.12;
        box([x, y, z], [0.17, 0.17, 0.17], row < 2 ? 0xe6c58a : 0x9bd6a2, [0, t * 0.08, 0]);
        sphere([x, y, z + 0.18], [0.075, 0.075, 0.075], 0x9d76c9);
      }
    }
    [-0.62, 0, 0.62].forEach((x, i) => {
      cylinder([x, -0.75, 0], [0.13, 0.72, 0.13], i === 1 ? 0x70aee7 : 0xe19b78);
      torus([x, -0.1, 0], [0.18, 0.18, 0.18], 0xead198, [Math.PI / 2, 0, 0]);
    });
    // Stem diagram marks the three meristem locations shown in the textbook.
    cylinder([1.45, 0.05, 0], [0.17, 1.05, 0.17], 0x8ab66b);
    sphere([1.45, 1.28, 0], [0.23, 0.34, 0.23], 0xeac17d);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      sphere([1.45 + Math.cos(a) * 0.18, 1.25 + Math.sin(a) * 0.19, 0.12], [0.10, 0.13, 0.10], 0xf3dba6);
    }
    torus([1.45, 0.25, 0], [0.25, 0.12, 0.25], 0xe3a56d);
    torus([1.45, -0.28, 0], [0.23, 0.11, 0.23], 0x7fc0e3);
    rod([1.45, -0.82, 0], [1.45, 1.45, 0], 0.035, 0x5d9e77);
    rod([1.45, 0.62, 0], [2.05, 0.88, 0], 0.045, 0x68a963);
    sphere([2.15, 0.93, 0], [0.48, 0.14, 0.23], 0x58a869, [0, 0, -0.2]);
    rod([1.45, 0.05, 0], [0.88, 0.31, 0], 0.04, 0x68a963);
    sphere([0.78, 0.37, 0], [0.42, 0.13, 0.21], 0x58a869, [0, 0, 0.2]);
  } else if (kind === 'photosynthesis') {
    sphere([-2.35, 1.15, 0], [0.42, 0.42, 0.42], 0xffd36d);
    torus([-2.35, 1.15, 0], [0.62, 0.62, 0.62], 0xffd36d, [Math.PI / 2, 0, 0], 0.5);
    sphere([0, 0.05, 0], [2.0, 0.18, 0.85], 0x4fbb72, [0, 0, -0.08]);
    rod([-1.75, -0.03, 0], [1.72, 0.13, 0], 0.035, 0xcaf0a2);
    for (let i = 0; i < 8; i++) {
      const x = -1.4 + i * 0.39;
      const y = Math.sin(i * 0.75) * 0.28;
      rod([0, 0.05, 0], [x, y, (i % 2 ? 0.58 : -0.58)], 0.018, 0xaddc96);
      sphere([x, y, 0.12], [0.085, 0.085, 0.085], 0x287e49);
    }
    const photonCount = Math.round(3 + value / 10);
    for (let i = 0; i < photonCount; i++) {
      const x = -2 + ((t * (0.25 + value / 120) + i * 0.41) % 3.7);
      sphere([x, 0.72 + Math.sin(i * 2 + t) * 0.22, 0.25], [0.065, 0.065, 0.065], 0xffe59a);
    }
    for (let i = 0; i < 6; i++) {
      const x = 0.65 + i * 0.35;
      sphere([x, 0.2 + ((t * 0.6 + i * 0.22) % 1.45), -0.2], [0.08, 0.08, 0.08], 0x9adcf7);
    }
  } else if (kind === 'separation') {
    // Round-bottom flask, vapour neck, water condenser and collection vessel.
    sphere([-1.72, -0.62, 0], [0.72, 0.72, 0.62], 0x62b4dc, [0, 0, 0], 0.34);
    cylinder([-1.72, 0.2, 0], [0.18, 0.52, 0.18], 0x9bd7ea, [0, 0, 0], 0.4);
    cylinder([-1.72, -1.11, 0], [0.32, 0.2, 0.32], 0x4c7684);
    box([-1.72, -1.7, 0], [0.52, 0.12, 0.48], 0x425e70);
    const vapourBubbles = Math.round(2 + value / 13);
    for (let i = 0; i < vapourBubbles; i++) sphere([-1.72 + Math.sin(t * (0.6 + value / 50) + i) * 0.36, -0.75 + Math.cos(t * (0.5 + value / 70) + i) * 0.36, 0.2], [0.045, 0.045, 0.045], 0xe9faff);
    rod([-1.72, 0.65, 0], [-0.95, 1.25, 0], 0.11, 0x89c9dd, 0.55);
    rod([-0.95, 1.25, 0], [0.85, 0.2, 0], 0.17, 0x8bd1e4, 0.28);
    rod([-0.95, 1.25, 0.16], [0.85, 0.2, 0.16], 0.075, 0x4b9fbe, 0.45);
    rod([-0.7, 1.54, -0.2], [0.65, 0.49, -0.2], 0.035, 0x53a8d2);
    rod([-0.7, 1.15, 0.25], [0.65, 0.1, 0.25], 0.035, 0x53a8d2);
    cylinder([1.55, -1.22, 0], [0.44, 0.48, 0.44], 0x8bcfe3, [0, 0, 0], 0.25);
    cylinder([1.55, -1.72, 0], [0.43, 0.12, 0.43], 0x4d9ec7, [0, 0, 0], 0.8);
    rod([0.85, 0.2, 0], [1.55, -0.73, 0], 0.085, 0x95dbef, 0.6);
    const vapourRate = 0.35 + value / 55;
    for (let i = 0; i < 5; i++) {
      const progress = (t * vapourRate * 0.16 + i * 0.2) % 1;
      let x: number; let y: number;
      if (progress < 0.24) {
        const q = progress / 0.24;
        x = -1.72 + 0.77 * q; y = 0.65 + 0.6 * q;
      } else if (progress < 0.72) {
        const q = (progress - 0.24) / 0.48;
        x = -0.95 + 1.8 * q; y = 1.25 - 1.05 * q;
      } else {
        const q = (progress - 0.72) / 0.28;
        x = 0.85 + 0.7 * q; y = 0.2 - 0.93 * q;
      }
      sphere([x, y, 0.22], [0.055, 0.055, 0.055], 0xf0fbff);
    }
  } else if (kind === 'waves') {
    const frequency = 0.65 + value * 0.45;
    const points: Vec3[] = [];
    for (let i = 0; i <= 28; i++) {
      const x = -3.15 + i * 0.225;
      const y = Math.sin((i / 28) * Math.PI * 2 * frequency + t * 1.8) * 0.75;
      points.push([x, y, 0]);
      sphere([x, y, 0], [0.09, 0.09, 0.09], i % 3 ? 0x78d5ea : 0xc5a8f7);
      if (i) rod(points[i - 1], points[i], 0.035, 0x57cbbd);
    }
    rod([-3.2, -1.18, 0], [3.2, -1.18, 0], 0.025, 0x9bb2be);
  } else if (kind === 'optics') {
    const angle = value * Math.PI / 180;
    box([1.25, 0.12, 0], [0.08, 1.55, 0.86], 0xb3c4d3, [0, 0, 0]);
    box([1.12, 0.12, 0], [0.045, 1.48, 0.78], 0xe3f5f5, [0, 0, 0]);
    sphere([-2.4, -0.85, 0], [0.24, 0.24, 0.24], 0xffd36d);
    const hit: Vec3 = [1.12, 0.2, 0];
    const incident: Vec3 = [hit[0] - 2.55 * Math.cos(angle), hit[1] - 2.55 * Math.sin(angle), 0];
    const reflected: Vec3 = [hit[0] + 2.55 * Math.cos(angle), hit[1] - 2.55 * Math.sin(angle), 0];
    arrow(incident, hit, 0xffd16f, 0.055);
    arrow(hit, reflected, 0x7bdcff, 0.055);
    rod([0.35, 0.2, 0], [2.1, 0.2, 0], 0.025, 0xc4d4db);
  } else if (kind === 'reproduction') {
    // Grade 10 reproduction practical: gamete approach, fertilisation and early cleavage.
    const phase = Math.max(0, Math.min(4, value));
    const eggX = 1.55;
    sphere([eggX, 0, 0], [0.92, 0.92, 0.76], 0xe98fb2, [0, 0, 0], 0.34);
    torus([eggX, 0, 0], [0.94, 0.94, 0.78], 0xffc2d6, [Math.PI / 2, 0, 0], 0.72);
    sphere([eggX, 0.04, 0.56], [0.27, 0.27, 0.2], 0x9f79c9);
    const spermX = -2.25 + Math.min(phase, 2.7) * 0.92;
    if (phase < 3) {
      sphere([spermX, 0.18 + Math.sin(t * 3) * 0.08, 0.22], [0.25, 0.16, 0.16], 0x74c8ef);
      sphere([spermX + 0.05, 0.19, 0.33], [0.09, 0.09, 0.08], 0xffe3a0);
      let previous: Vec3 = [spermX - 0.16, 0.18, 0.18];
      for (let i = 1; i <= 9; i++) {
        const u = i / 9;
        const point: Vec3 = [spermX - 0.16 - u * 1.12, 0.18 + Math.sin(t * 5 - u * 9) * (0.07 + u * 0.08), 0.18 + Math.cos(u * 4) * 0.08];
        rod(previous, point, 0.035 * (1 - u * 0.35), 0x8bd9ef);
        previous = point;
      }
    }
    if (phase >= 2) {
      const fusion = Math.min(1, phase - 1.6);
      sphere([eggX - 0.5 * fusion, 0, 0.55], [0.12, 0.12, 0.12], 0xf4dc91);
    }
    if (phase >= 3) {
      sphere([eggX, 0.04, 0.56], [0.34, 0.34, 0.22], 0x9d70c7);
      torus([eggX, 0.02, 0.02], [0.98, 0.98, 0.8], 0xf4b4cb, [Math.PI / 2, 0, 0], 0.58);
    }
    if (phase >= 4) {
      sphere([eggX - 0.23, 0.04, 0.55], [0.31, 0.31, 0.22], 0x9b79ca);
      sphere([eggX + 0.23, 0.04, 0.55], [0.31, 0.31, 0.22], 0xe0a4c5);
      rod([eggX, -0.43, 0.35], [eggX, 0.48, 0.35], 0.045, 0xf4d6e3);
    }
  } else if (kind === 'virus') {
    // Viral capsid and genome entering a host cell, replicating and assembling.
    const phase = Math.max(0, Math.min(4, value));
    sphere([1.15, 0, 0], [1.72, 1.48, 1.15], 0x4b9fb4, [0, 0, 0], 0.16);
    torus([1.15, 0, 0], [1.72, 1.48, 1.15], 0x74d6ca, [Math.PI / 2, 0, 0], 0.34);
    const virus = (x: number, y: number, z: number, scale: number, spin: number) => {
      sphere([x, y, z], [0.22 * scale, 0.22 * scale, 0.22 * scale], 0xe3a05f, [0, spin, 0]);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + spin;
        const end: Vec3 = [x + Math.cos(a) * 0.39 * scale, y + Math.sin(a) * 0.39 * scale, z + Math.sin(a * 2) * 0.11 * scale];
        rod([x, y, z], end, 0.035 * scale, 0xf2c48b);
        sphere(end, [0.055 * scale, 0.055 * scale, 0.055 * scale], 0xf7d69c);
      }
      rod([x - 0.08 * scale, y, z + 0.12 * scale], [x + 0.08 * scale, y + 0.1 * scale, z + 0.14 * scale], 0.045 * scale, 0x9f78c9);
    };
    if (phase < 2) virus(-2.45 + phase * 1.55, 0.1, 0.1, 1, t * 0.25);
    if (phase >= 2) {
      const genomeCount = phase >= 3 ? 5 : 1;
      for (let i = 0; i < genomeCount; i++) {
        const x = 0.2 + (i % 3) * 0.62;
        const y = -0.4 + Math.floor(i / 3) * 0.75;
        rod([x - 0.18, y, 0.45], [x, y + 0.18, 0.5], 0.06, 0xa986d4);
        rod([x, y + 0.18, 0.5], [x + 0.18, y, 0.45], 0.06, 0xa986d4);
      }
    }
    if (phase >= 4) {
      virus(0.25, 0.78, 0.55, 0.52, t * 0.2);
      virus(1.65, -0.65, 0.52, 0.52, t * 0.2 + 1);
      virus(2.05, 0.55, -0.25, 0.52, t * 0.2 + 2);
    }
  } else if (kind === 'excretion') {
    // Human excretory organs; the practical buttons highlight lungs, kidneys or skin.
    const focus = Math.min(2, Math.max(0, Math.round(value / 2)));
    sphere([0, 0, -0.12], [1.22, 1.72, 0.72], focus === 2 ? 0xe4ae91 : 0xd8a78d, [0, 0, 0], 0.24);
    sphere([-0.72, 1.08, 0.16], [0.43, 0.66, 0.31], focus === 0 ? 0x75d8e9 : 0x7dbbd2, [0, 0, -0.08]);
    sphere([0.72, 1.08, 0.16], [0.43, 0.66, 0.31], focus === 0 ? 0x75d8e9 : 0x7dbbd2, [0, 0, 0.08]);
    sphere([-0.63, -0.35, 0.38], [0.29, 0.43, 0.25], focus === 1 ? 0xd75e72 : 0xa94d5d, [0, 0, -0.25]);
    sphere([0.63, -0.35, 0.38], [0.29, 0.43, 0.25], focus === 1 ? 0xd75e72 : 0xa94d5d, [0, 0, 0.25]);
    rod([-0.63, -0.68, 0.4], [-0.22, -1.3, 0.46], 0.055, 0xe6c46f);
    rod([0.63, -0.68, 0.4], [0.22, -1.3, 0.46], 0.055, 0xe6c46f);
    sphere([0, -1.45, 0.48], [0.34, 0.36, 0.29], 0xe3bf70);
    sphere([0, 0.62, 0.56], [0.24, 0.45, 0.18], 0xd75c6b);
    for (let i = 0; i < 5; i++) {
      const y = -0.2 + i * 0.28;
      sphere([Math.sin(t * 1.5 + i) * 0.72, y, 0.65], [0.055, 0.055, 0.055], 0xe5ca7f);
    }
  } else if (kind === 'food-tests') {
    // Four school-lab food-test tubes: starch, protein, lipid and nutrient evidence.
    box([0, -1.42, 0], [3.75, 0.16, 0.78], 0x8c7159);
    box([0, -1.08, 0], [3.5, 0.08, 0.62], 0xc69c72);
    const xs = [-1.35, -0.45, 0.45, 1.35];
    const colors = [0x263f91, 0x9268c7, 0xe57c4a, 0xe6c66f];
    xs.forEach((x, i) => {
      cylinder([x, -0.1, 0], [0.18, 0.94, 0.18], 0xb8e8ef, [0, 0, 0], 0.22);
      cylinder([x, -0.56, 0.02], [0.145, 0.39, 0.145], colors[i], [0, 0, 0], 0.92);
      torus([x, 0.82, 0], [0.18, 0.18, 0.18], 0xd5f5f4, [Math.PI / 2, 0, 0], 0.68);
      if (value >= i) for (let j = 0; j < 3; j++) sphere([x + Math.sin(t * 1.8 + j) * 0.07, -0.2 + j * 0.22, 0.18], [0.035, 0.035, 0.035], 0xf8e8b9);
    });
  } else if (kind === 'sodium') {
    // Teacher-demonstration model: sodium stored beneath oil in a covered jar.
    cylinder([0, -0.18, 0], [0.78, 1.38, 0.72], 0x9bdce7, [0, 0, 0], 0.2);
    cylinder([0, -0.6, 0], [0.7, 0.82, 0.64], 0xd9b45f, [0, 0, 0], 0.35);
    box([0.04, -1.18 + Math.min(0.4, value * 0.08), 0.08], [0.28, 0.2, 0.24], 0xd5dce2, [0.12, t * 0.12, 0.08]);
    rod([-0.7, 1.28, 0], [0.7, 1.28, 0], 0.055, 0x9dc7ce);
    rod([-0.18, 1.28, 0.08], [-0.18, 0.4, 0.08], 0.045, 0x8d9ca4);
    rod([0.18, 1.28, 0.08], [0.18, 0.4, 0.08], 0.045, 0x8d9ca4);
  } else if (kind === 'fungus') {
    // Bread mould: hyphae spread over the substrate and sporangia rise on stalks.
    box([0, -1.55, 0], [3.55, 0.22, 1.35], 0xc99b68);
    for (let i = 0; i < 8; i++) {
      const x = -1.45 + i * 0.4;
      const y = -1.35 + Math.sin(i * 1.7 + t * 0.25) * 0.08;
      rod([x - 0.22, y, 0.24], [x + 0.18, y + 0.12, 0.24], 0.035, 0xdcc28f);
      rod([x, y, 0.24], [x + 0.1, y - 0.18, -0.22], 0.03, 0xdcc28f);
    }
    const growth = 0.45 + value * 0.16;
    for (let i = 0; i < 5; i++) {
      const x = -1.25 + i * 0.62;
      const h = growth * (0.7 + (i % 2) * 0.24);
      rod([x, -1.42, 0], [x + Math.sin(i) * 0.12, -1.42 + h * 1.6, 0], 0.045, 0xe5d6a0);
      sphere([x + Math.sin(i) * 0.12, -1.42 + h * 1.6, 0], [0.19, 0.19, 0.19], 0x66548d);
      for (let j = 0; j < 5; j++) sphere([x + Math.cos(j * 1.25) * 0.19, -1.42 + h * 1.6 + Math.sin(j * 1.25) * 0.19, 0.08], [0.055, 0.055, 0.055], 0x9b82bd);
    }
  } else if (kind === 'plant-propagation') {
    // A parent plant, rooted layering shoot and graft union.
    box([0, -1.78, 0], [4.0, 0.18, 1.45], 0x956f4d);
    cylinder([-1.35, -1.25, 0], [0.12, 0.82, 0.12], 0x6d9d55);
    sphere([-1.35, -0.68, 0], [0.32, 0.44, 0.28], 0x68b56d);
    rod([-1.35, -0.95, 0], [-0.5, -1.7, 0], 0.075, 0x78aa59);
    rod([-0.5, -1.7, 0], [0.1, -1.55, 0], 0.075, 0x78aa59);
    if (value > 1) {
      [-0.58, -0.42, -0.25].forEach((x) => rod([x, -1.62, 0.02], [x - 0.1, -1.92, 0.05], 0.025, 0xe4d0a2));
      sphere([0.12, -1.35, 0], [0.22, 0.22, 0.22], 0x6eaa5d);
    }
    cylinder([1.35, -0.93, 0], [0.1, 0.86, 0.1], 0x6b9952);
    rod([0.75, -0.43, 0], [1.35, -0.1, 0], 0.11, 0x659a55);
    rod([1.35, -0.1, 0], [1.9, 0.28, 0], 0.11, 0x659a55);
    torus([1.35, -0.1, 0.08], [0.17, 0.17, 0.17], 0xf1d59a, [Math.PI / 2, 0, 0]);
    sphere([1.9, 0.45, 0], [0.36, 0.2, 0.25], 0x65b46c);
    sphere([-1.35, -0.15, 0], [0.35, 0.2, 0.25], 0x65b46c);
  } else if (kind === 'flower') {
    // Flower parts are revealed in sequence as the learner dissects the specimen.
    const petalCount = Math.max(2, Math.min(6, Math.round(2 + value)));
    cylinder([0, -1.02, 0], [0.095, 0.78, 0.095], 0x5f9a56);
    sphere([0, -0.25, 0], [0.33, 0.28, 0.28], 0x79b56c);
    for (let i = 0; i < petalCount; i++) {
      const a = i * Math.PI / 3;
      sphere([Math.cos(a) * 0.82, 0.5 + Math.sin(a) * 0.18, Math.sin(a) * 0.45], [0.5, 0.19, 0.31], 0xe78aa9, [0, a + t * 0.015, Math.sin(a) * 0.2]);
      if (value >= 1) {
        rod([Math.cos(a) * 0.24, 0.35, Math.sin(a) * 0.16], [Math.cos(a) * 0.58, 0.92, Math.sin(a) * 0.32], 0.035, 0xd9a84e);
        sphere([Math.cos(a) * 0.58, 0.92, Math.sin(a) * 0.32], [0.095, 0.11, 0.095], 0xf3d16c);
      }
    }
    if (value >= 2) {
      rod([0, 0.25, 0.08], [0, 1.12, 0.08], 0.055, 0x9b73b5);
      sphere([0, 1.18, 0.08], [0.14, 0.12, 0.14], 0xc18ac7);
    }
    if (value >= 3) {
      sphere([0, -0.04, 0.08], [0.26, 0.25, 0.22], 0x80b86a);
      for (let i = 0; i < 4; i++) sphere([(i - 1.5) * 0.1, -0.04, 0.28], [0.045, 0.055, 0.045], 0xf8e5a0);
    }
  } else if (kind === 'germination') {
    // Seed germination sequence: seed coat, radicle, plumule and first leaves.
    const stage = Math.max(0, Math.min(4, value));
    box([0, -1.72, 0], [3.9, 0.2, 1.3], 0x9a754e);
    sphere([0, -0.62, 0], [0.55, 0.35, 0.31], 0xc79b57, [0, 0, -0.2]);
    sphere([0.12, -0.58, 0.12], [0.24, 0.2, 0.2], 0xf1d9a1);
    if (stage >= 1) rod([0.18, -0.72, 0.12], [0.2, -1.35, 0.15], 0.055, 0xe7dbc0);
    if (stage >= 2) {
      rod([0.2, -1.35, 0.15], [0.04, -1.86, 0.15], 0.04, 0xe7dbc0);
      rod([0.18, -0.55, 0.12], [0.2, 0.08, 0.12], 0.06, 0x6e9c58);
    }
    if (stage >= 3) {
      rod([0.2, 0.08, 0.12], [0.17, 0.68, 0.12], 0.06, 0x6e9c58);
      sphere([-0.18, 0.5, 0.12], [0.38, 0.16, 0.22], 0x68b86a, [0, 0, -0.25]);
      sphere([0.48, 0.58, 0.12], [0.38, 0.16, 0.22], 0x68b86a, [0, 0, 0.25]);
    }
    if (stage >= 4) for (let i = 0; i < 3; i++) rod([0.2, -1.3, 0.15], [0.2 + (i - 1) * 0.34, -1.83, 0.2], 0.025, 0xe6dac0);
    for (let i = 0; i < 4; i++) sphere([-1.3 + i * 0.22, 1.02 + Math.sin(t * 2 + i) * 0.08, 0.5], [0.045, 0.045, 0.045], 0x7cc8ea);
  } else if (kind === 'buoyancy') {
    // Archimedes practical: immersed body and the upward buoyant force.
    box([0, -0.28, 0], [2.1, 1.45, 1.15], 0x90d7e7, [0, 0, 0], 0.17);
    box([0, -0.95, 0.03], [1.94, 0.62, 1.0], 0x45addb, [0, 0, 0], 0.45);
    const depth = 0.18 + value * 0.055;
    box([0.08, 0.72 - depth, 0.05], [0.45, 0.45, 0.45], 0xd7a46d, [0.05, t * 0.04, 0.04]);
    rod([0.08, 1.55, 0.05], [0.08, 0.94 - depth, 0.05], 0.045, 0xe1e6e5);
    arrow([0.72, -0.65, 0.08], [0.72, -0.12, 0.08], 0x7de0ba, 0.055);
    arrow([1.25, 0.3, 0.08], [1.25, -0.2, 0.08], 0xffc779, 0.055);
  } else if (kind === 'conductivity') {
    // Compare ionic mobility in salt solution with non-conducting samples.
    const xs = [-1.55, 0, 1.55];
    xs.forEach((x, i) => {
      cylinder([x, -0.5, 0], [0.48, 0.88, 0.48], 0x9bdce8, [0, 0, 0], 0.18);
      cylinder([x, -0.83, 0], [0.42, 0.5, 0.42], i === 1 ? 0x70c8df : 0xb4d8dd, [0, 0, 0], 0.35);
      rod([x - 0.17, 0.95, 0], [x - 0.17, -0.05, 0], 0.045, 0xc1cbd0);
      rod([x + 0.17, 0.95, 0], [x + 0.17, -0.05, 0], 0.045, 0xc1cbd0);
      if (i === 1) for (let j = 0; j < 10; j++) sphere([x + Math.sin(t * 1.7 + j) * 0.27, -0.9 + (j % 5) * 0.2, Math.cos(t * 1.4 + j) * 0.22], [0.065, 0.065, 0.065], j % 2 ? 0x7e9ee0 : 0xe3ae68);
      if (i === 1 && value > 2) sphere([x, 1.32, 0], [0.23 + value * 0.025, 0.23 + value * 0.025, 0.23 + value * 0.025], 0xffdf87);
    });
    rod([-1.55, 1.0, 0], [0, 1.65, 0], 0.04, 0x8caab4);
    rod([0, 1.65, 0], [1.55, 1.0, 0], 0.04, 0x8caab4);
    box([0, 1.72, 0], [0.6, 0.18, 0.42], 0x607c8a);
  } else if (kind === 'plant-response') {
    // Mimosa leaflets fold after touch and reopen on reset.
    const folded = value >= 1;
    cylinder([0, -0.92, 0], [0.1, 0.86, 0.1], 0x6b9e59);
    for (const side of [-1, 1]) {
      const angle = folded ? side * 0.9 : side * 0.25;
      rod([0, -0.3, 0], [side * 0.88, -0.3 + (folded ? -0.42 : 0.24), 0], 0.035, 0x70a85f);
      for (let j = 0; j < 4; j++) {
        const x = side * (0.25 + j * 0.18);
        sphere([x, -0.3 + (folded ? -0.25 - j * 0.04 : 0.08 + j * 0.05), 0.08], [0.22, 0.07, 0.12], 0x58aa68, [0, 0, angle]);
      }
    }
    sphere([0, -1.45, 0], [0.5, 0.22, 0.5], 0xc58c55);
  } else if (kind === 'phototropism') {
    // A plant shoot curves toward a light source moved left or right.
    const bend = (value - 2) * 0.22;
    sphere([bend * 2.2, 1.22, 0], [0.3, 0.3, 0.3], 0xf3c85c);
    rod([0, -1.7, 0], [0, -0.5, 0], 0.075, 0x6b9953);
    rod([0, -0.5, 0], [bend, 0.15, 0], 0.07, 0x6b9953);
    rod([bend, 0.15, 0], [bend * 2.1, 0.83, 0], 0.065, 0x6b9953);
    sphere([bend * 1.4 - 0.36, 0.55, 0], [0.42, 0.14, 0.22], 0x64b16b, [0, 0, -0.25]);
    sphere([bend * 1.4 + 0.32, 0.65, 0], [0.42, 0.14, 0.22], 0x64b16b, [0, 0, 0.25]);
    box([0, -1.82, 0], [1.6, 0.12, 0.7], 0x9b754d);
  } else if (kind === 'plant-growth') {
    // Auxanometer: plant growth moves a pulley and indicator.
    const growth = 0.48 + value * 0.22;
    cylinder([-1.25, -0.7 + growth * 0.42, 0], [0.09, growth, 0.09], 0x6d9c58);
    rod([-1.25, -1.2, 0], [-1.25, -1.85, 0], 0.045, 0x93704b);
    sphere([-1.25, -0.7 + growth * 0.92, 0], [0.27, 0.23, 0.22], 0x66b36c);
    torus([0.05, 0.95, 0], [0.28, 0.28, 0.28], 0xb9cbd0, [Math.PI / 2, 0, 0]);
    rod([-1.25, -0.7 + growth * 0.92, 0], [0.05, 0.95, 0], 0.025, 0xd6e0e1);
    rod([0.33, 0.95, 0], [0.33, -1.3, 0], 0.035, 0x829ba5);
    box([0.2, -1.42, 0], [0.28, 0.32, 0.25], 0xd6aa66);
  } else if (kind === 'human') {
    const pulse = 1 + Math.sin(t * (value / 60 * Math.PI * 2)) * 0.075;
    sphere([0, 0.45, 0], [0.75, 1.25, 0.42], 0xd9a98c, [0, 0, 0], 0.13);
    sphere([0, 1.65, 0], [0.38, 0.4, 0.36], 0xd8aa8c, [0, 0, 0], 0.5);
    sphere([-0.32, 0.55, 0.04], [0.38, 0.6, 0.27], 0xa96c83);
    sphere([0.32, 0.55, 0.04], [0.38, 0.6, 0.27], 0xa96c83);
    sphere([0, 0.25, 0.35], [0.25 * pulse, 0.42 * pulse, 0.27 * pulse], 0xd9566c);
    sphere([-0.52, -0.55, 0], [0.24, 0.38, 0.24], 0x956ab0);
    sphere([0.52, -0.55, 0], [0.24, 0.38, 0.24], 0x956ab0);
    rod([0, 0.42, 0.4], [0, -0.9, 0.4], 0.035, 0x79b9e9);
    sphere([0, 0.25, 0.42], [0.12 * pulse, 0.13 * pulse, 0.12 * pulse], 0xffd0d8);
    rod([-0.28, 0.65, 0], [-0.45, 1.65, 0], 0.14, 0x5c9bc8);
    rod([0.24, 0.63, 0], [0.55, 1.68, 0], 0.13, 0xc95f78);
    rod([-0.55, 1.15, 0], [-1.0, 1.45, 0], 0.12, 0x5d9bc9);
    rod([0.55, 1.18, 0], [1.05, 1.46, 0], 0.12, 0xd35d72);
    for (let i = 0; i < 12; i++) {
      const a = t * (1.15 + value / 250) + i * Math.PI / 6;
      sphere([Math.cos(a) * 0.75, Math.sin(a * 1.4) * 0.48, Math.sin(a) * 0.45], [0.065, 0.065, 0.065], i % 2 ? 0x5db6ee : 0xed6b82);
    }
  }

  return out;
}

export default function Science3DScene({ kind, value, running, speed, className, hint, ariaLabel }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const latestRef = useRef({ value, running, speed });
  latestRef.current = { value, running, speed };
  const [error, setError] = useState('');
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let gl: WebGLRenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let frame = 0;
    let disposed = false;
    let lastTime = 0;
    let elapsed = 0;
    let azimuth = -0.5;
    let elevation = 0.24;
    let distance = 8.8;
    let dragging = false;
    let needsRender = true;
    let lastValue = Number.NaN;
    let lastWidth = 0;
    let lastHeight = 0;
    let pointerX = 0;
    let pointerY = 0;
    const geometryCache = new Map<Shape, GpuGeometry>();
    const buffers: WebGLBuffer[] = [];
    let vpLocation: WebGLUniformLocation | null = null;
    let modelLocation: WebGLUniformLocation | null = null;
    let normalMatrixLocation: WebGLUniformLocation | null = null;
    let colorLocation: WebGLUniformLocation | null = null;
    let cameraLocation: WebGLUniformLocation | null = null;
    let positionLocation = -1;
    let normalLocation = -1;
    let resizeObserver: ResizeObserver | null = null;

    try {
      gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'high-performance' });
      if (!gl) throw new Error('WebGL is unavailable on this browser or device.');
      program = createProgram(gl);
      gl.useProgram(program);
      vpLocation = gl.getUniformLocation(program, 'u_viewProjection');
      modelLocation = gl.getUniformLocation(program, 'u_model');
      normalMatrixLocation = gl.getUniformLocation(program, 'u_normalMatrix');
      colorLocation = gl.getUniformLocation(program, 'u_color');
      cameraLocation = gl.getUniformLocation(program, 'u_camera');
      positionLocation = gl.getAttribLocation(program, 'a_position');
      normalLocation = gl.getAttribLocation(program, 'a_normal');
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.clearColor(0, 0, 0, 0);

      const getGeometry = (shape: Shape) => {
        const cached = geometryCache.get(shape);
        if (cached) return cached;
        const geometry = geometryFor(shape);
        const vertex = gl!.createBuffer(); const normal = gl!.createBuffer(); const index = gl!.createBuffer();
        if (!vertex || !normal || !index) throw new Error('Unable to allocate WebGL geometry buffers.');
        buffers.push(vertex, normal, index);
        gl!.bindBuffer(gl!.ARRAY_BUFFER, vertex); gl!.bufferData(gl!.ARRAY_BUFFER, geometry.vertices, gl!.STATIC_DRAW);
        gl!.bindBuffer(gl!.ARRAY_BUFFER, normal); gl!.bufferData(gl!.ARRAY_BUFFER, geometry.normals, gl!.STATIC_DRAW);
        gl!.bindBuffer(gl!.ELEMENT_ARRAY_BUFFER, index); gl!.bufferData(gl!.ELEMENT_ARRAY_BUFFER, geometry.indices, gl!.STATIC_DRAW);
        const gpu = { vertex, normal, index, count: geometry.indices.length };
        geometryCache.set(shape, gpu);
        return gpu;
      };

      const render = (now: number) => {
        if (disposed || !gl || !program) return;
        const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
        lastTime = now;
        const current = latestRef.current;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const animating = current.running && !reducedMotion;
        if (animating) elapsed += dt * current.speed;
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
        const width = Math.max(1, Math.floor(canvas.clientWidth * pixelRatio));
        const height = Math.max(1, Math.floor(canvas.clientHeight * pixelRatio));
        if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; needsRender = true; }
        if (width !== lastWidth || height !== lastHeight || current.value !== lastValue) needsRender = true;
        if (!needsRender && !animating && !dragging) { frame = window.requestAnimationFrame(render); return; }
        needsRender = false; lastValue = current.value; lastWidth = width; lastHeight = height;
        gl.viewport(0, 0, width, height);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(program);
        const aspect = width / height;
        const zoomByMagnification = kind === 'cell' || kind === 'tissue' ? 1 + (current.value - 1) * 0.045 : 1;
        const cameraDistance = Math.max(5.2, distance / zoomByMagnification);
        const eye: Vec3 = [Math.sin(azimuth) * Math.cos(elevation) * cameraDistance, Math.sin(elevation) * cameraDistance, Math.cos(azimuth) * Math.cos(elevation) * cameraDistance];
        const viewProjection = multiply(perspective(0.66, aspect, 0.1, 60), lookAt(eye, [0, 0, 0]));
        if (vpLocation) gl.uniformMatrix4fv(vpLocation, false, viewProjection);
        if (cameraLocation) gl.uniform3fv(cameraLocation, eye);
        const t = elapsed;
        const items = makeScene(kind, current.value, t);
        items.sort((a, b) => b.opacity - a.opacity);
        items.forEach((item) => {
          const gpu = getGeometry(item.shape);
          const model = modelMatrix(item.position, item.rotation, item.scale);
          if (modelLocation) gl!.uniformMatrix4fv(modelLocation, false, model);
          if (normalMatrixLocation) gl!.uniformMatrix3fv(normalMatrixLocation, false, normalMatrix(item.rotation, item.scale));
          const rgb = hexRgb(item.color);
          if (colorLocation) gl!.uniform4f(colorLocation, rgb[0], rgb[1], rgb[2], item.opacity);
          gl!.bindBuffer(gl!.ARRAY_BUFFER, gpu.vertex);
          gl!.enableVertexAttribArray(positionLocation);
          gl!.vertexAttribPointer(positionLocation, 3, gl!.FLOAT, false, 0, 0);
          gl!.bindBuffer(gl!.ARRAY_BUFFER, gpu.normal);
          gl!.enableVertexAttribArray(normalLocation);
          gl!.vertexAttribPointer(normalLocation, 3, gl!.FLOAT, false, 0, 0);
          gl!.bindBuffer(gl!.ELEMENT_ARRAY_BUFFER, gpu.index);
          if (item.opacity < 0.99) { gl!.enable(gl!.BLEND); gl!.blendFunc(gl!.SRC_ALPHA, gl!.ONE_MINUS_SRC_ALPHA); gl!.depthMask(false); }
          else { gl!.disable(gl!.BLEND); gl!.depthMask(true); }
          gl!.drawElements(gl!.TRIANGLES, gpu.count, gl!.UNSIGNED_SHORT, 0);
        });
        gl.depthMask(true);
        frame = window.requestAnimationFrame(render);
      };

      const onPointerDown = (event: PointerEvent) => {
        dragging = true; pointerX = event.clientX; pointerY = event.clientY;
        canvas.setPointerCapture?.(event.pointerId);
        canvas.classList.add('is-rotating');
      };
      const onPointerMove = (event: PointerEvent) => {
        if (!dragging) return;
        const dx = event.clientX - pointerX; const dy = event.clientY - pointerY;
        pointerX = event.clientX; pointerY = event.clientY;
        azimuth += dx * 0.008;
        elevation = Math.max(-0.9, Math.min(0.9, elevation + dy * 0.006));
        needsRender = true;
      };
      const onPointerUp = () => { dragging = false; canvas.classList.remove('is-rotating'); };
      const onWheel = (event: WheelEvent) => { event.preventDefault(); distance = Math.max(5.2, Math.min(14, distance + event.deltaY * 0.009)); needsRender = true; };
      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.style.touchAction = 'none';
      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointercancel', onPointerUp);
      canvas.addEventListener('wheel', onWheel, { passive: false });
      resizeObserver = new ResizeObserver(() => { needsRender = true; });
      resizeObserver.observe(canvas);
      setError('');
      frame = window.requestAnimationFrame(render);

      return () => {
        disposed = true;
        window.cancelAnimationFrame(frame);
        resizeObserver?.disconnect();
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('pointercancel', onPointerUp);
        canvas.removeEventListener('wheel', onWheel);
        buffers.forEach((buffer) => gl?.deleteBuffer(buffer));
        if (program) gl?.deleteProgram(program);
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
      };
    } catch (e) {
      setError(e instanceof Error ? e.message : '3D graphics could not be started.');
      return () => { disposed = true; if (frame) window.cancelAnimationFrame(frame); };
    }
  }, [kind]);

  return (
    <div className={`science-3d-viewport ${className || ''}`}>
      <canvas ref={canvasRef} className="science-3d-canvas" aria-label={ariaLabel || 'Interactive three-dimensional science model. Drag to rotate and use the mouse wheel to zoom.'} />
      {error && <div className="science-3d-error" role="status">{error}<br />The written practical guide remains available below.</div>}
      {hint !== '' && <div className="science-3d-hint" aria-hidden="true">{hint || 'DRAG TO ROTATE · SCROLL TO ZOOM'}</div>}
    </div>
  );
}
