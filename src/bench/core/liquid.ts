import * as THREE from 'three';

/** Inner wall of a vessel: [radius, height] pairs from the floor upwards (local units). */
export type Profile = Array<[number, number]>;

/**
 * A liquid that fills any surface-of-revolution vessel. The full inner volume is drawn
 * and clipped at a world-space level, so the surface stays horizontal when the vessel
 * tilts. Ripples and the swirl vortex are computed in the shader.
 */
export class Liquid {
  readonly mesh: THREE.Mesh;
  readonly height: number;
  private material: THREE.ShaderMaterial;
  private fill = 0;
  private shown = 0;
  private ripple = 0;

  constructor(private profile: Profile, color: THREE.ColorRepresentation, opacity = 0.62) {
    this.height = profile[profile.length - 1][1];
    const pts = [new THREE.Vector2(0.0005, profile[0][1])];
    for (const [r, y] of profile) pts.push(new THREE.Vector2(r, y));
    pts.push(new THREE.Vector2(0.0005, this.height));
    const geometry = new THREE.LatheGeometry(pts, 40);
    this.material = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: opacity },
        uLevel: { value: 0 },
        uRipple: { value: 0 },
        uSwirl: { value: 0 },
        uTime: { value: 0 },
        uCentre: { value: new THREE.Vector3() },
        uRadius: { value: Math.max(...profile.map((p) => p[0])) },
        uPatch: { value: 0 },
        uPatchColor: { value: new THREE.Color(0xe8c52a) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vW; varying vec3 vN;
        void main() {
          vec4 w = modelMatrix * vec4(position, 1.0);
          vW = w.xyz;
          vN = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor, uCentre, uPatchColor; uniform float uOpacity, uLevel, uRipple, uSwirl, uTime, uRadius, uPatch;
        varying vec3 vW; varying vec3 vN;
        float wave(vec2 p) {
          float d = length(p) / uRadius;
          return uRipple * sin(d * 17.0 - uTime * 13.0) * (1.0 - clamp(d, 0.0, 1.0) * 0.5)
               - uSwirl * 0.16 * (1.0 - clamp(d * d, 0.0, 1.0)) + uSwirl * 0.03 * sin(atan(p.y, p.x) * 2.0 - uTime * 11.0);
        }
        void main() {
          vec2 rel = vW.xz - uCentre.xz;
          if (vW.y > uLevel + wave(rel)) discard;
          vec3 v = normalize(cameraPosition - vW);
          vec3 col; float a = uOpacity;
          if (gl_FrontFacing) {
            float facing = abs(dot(normalize(vN), v));
            col = uColor * (0.55 + 0.6 * facing);
            col += vec3(0.35) * pow(1.0 - facing, 3.0);
            col += uColor * 0.5 * smoothstep(0.035, 0.0, uLevel + wave(rel) - vW.y); // meniscus line
          } else {
            // back face seen from above = the liquid surface
            float t = (uLevel - cameraPosition.y) / min(-v.y, -0.001);
            vec3 hit = cameraPosition - v * t;
            vec2 p = hit.xz - uCentre.xz;
            float e = 0.02;
            vec3 n = normalize(vec3(wave(p - vec2(e, 0)) - wave(p + vec2(e, 0)), 2.0 * e, wave(p - vec2(0, e)) - wave(p + vec2(0, e))));
            float spec = pow(max(dot(reflect(-v, n), normalize(vec3(-0.4, 0.8, 0.45))), 0.0), 24.0);
            col = uColor * 1.15 + vec3(spec * 0.8) + vec3(0.09) * (1.0 - n.y) * 8.0;
            a = min(1.0, uOpacity + 0.18);
          }
          // a local cloud of the new colour that swirling disperses
          if (uPatch > 0.001) {
            float ang = atan(rel.y, rel.x) + uTime * (2.0 + uSwirl * 6.0) + (uLevel - vW.y) * 7.0;
            float blob = smoothstep(0.1, 1.0, sin(ang) * 0.5 + 0.5) * smoothstep(0.6, 0.0, uLevel - vW.y);
            col = mix(col, uPatchColor, clamp(blob * uPatch, 0.0, 0.85));
          }
          gl_FragColor = vec4(col, a);
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.renderOrder = 2;
    this.mesh.visible = false;
  }

  /** Fill height in local units (0..height). The visible level eases towards it. */
  setFill(height: number, instant = false) {
    this.fill = Math.max(0, Math.min(this.height, height));
    if (instant) this.shown = this.fill;
  }
  get fillHeight() { return this.shown; }
  get color() { return this.material.uniforms.uColor.value as THREE.Color; }
  set opacity(v: number) { this.material.uniforms.uOpacity.value = v; }
  set swirl(v: number) { this.material.uniforms.uSwirl.value = v; }
  set patch(v: number) { this.material.uniforms.uPatch.value = v; }
  get patch() { return this.material.uniforms.uPatch.value as number; }
  splash(amount = 0.035) { this.ripple = Math.min(0.06, this.ripple + amount); }

  /** World height of the surface, for drops and streams to land on. */
  surfaceY(): number { return this.material.uniforms.uLevel.value as number; }

  /** Radius of the vessel at a given local height. */
  radiusAt(y: number): number {
    const p = this.profile;
    for (let i = 1; i < p.length; i++) {
      if (y <= p[i][1]) {
        const k = (y - p[i - 1][1]) / Math.max(1e-6, p[i][1] - p[i - 1][1]);
        return p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k;
      }
    }
    return p[p.length - 1][0];
  }

  update(dt: number, time: number) {
    this.shown += (this.fill - this.shown) * Math.min(1, dt * 7);
    this.ripple *= Math.exp(-dt * 2.6);
    this.mesh.visible = this.shown > 0.008;
    const u = this.material.uniforms;
    u.uTime.value = time;
    u.uRipple.value = this.ripple;
    this.mesh.updateWorldMatrix(true, false);
    const m = this.mesh.matrixWorld;
    const up = new THREE.Vector3().setFromMatrixColumn(m, 1).normalize();
    const mid = new THREE.Vector3(0, this.height / 2, 0).applyMatrix4(m);
    u.uLevel.value = mid.y + (this.shown - this.height / 2) * Math.max(up.y, 0.35);
    (u.uCentre.value as THREE.Vector3).set(0, this.shown, 0).applyMatrix4(m);
  }
}
