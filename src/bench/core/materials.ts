import * as THREE from 'three';

/** Layer used by glass so it can sample everything behind it (refraction). */
export const GLASS_LAYER = 1;

/** Shared uniforms: the stage fills these each frame. */
export const glassUniforms = {
  uBackground: { value: null as THREE.Texture | null },
  uHasBackground: { value: 0 },
  uResolution: { value: new THREE.Vector2(1, 1) },
};

export function glassMaterial(tint = 0xdff7ff, strength = 1): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { ...glassUniforms, uTint: { value: new THREE.Color(tint) }, uStrength: { value: strength } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uBackground; uniform float uHasBackground; uniform vec2 uResolution;
      uniform vec3 uTint; uniform float uStrength;
      varying vec3 vN; varying vec3 vV;
      void main() {
        vec3 n = normalize(vN); vec3 v = normalize(vV);
        float back = gl_FrontFacing ? 0.0 : 1.0;
        if (back > 0.5) n = -n;
        float fres = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.4);
        vec3 r = reflect(-v, n);
        // two tall soft-boxes (teal left, amber right) and a white window
        float teal  = smoothstep(0.16, 0.0, abs(r.x + 0.62)) * smoothstep(0.95, 0.2, abs(r.y));
        float amber = smoothstep(0.10, 0.0, abs(r.x - 0.72)) * smoothstep(0.95, 0.2, abs(r.y));
        float white = smoothstep(0.07, 0.0, abs(r.x + 0.34)) * smoothstep(0.8, 0.1, abs(r.y));
        vec3 shine = vec3(0.25, 0.95, 0.85) * teal + vec3(1.0, 0.66, 0.25) * amber + vec3(1.0) * white * 1.1;
        shine *= (1.0 - back * 0.7) * uStrength;
        vec3 col = uTint * (0.16 + fres * 0.75);
        float alpha = 0.035 + fres * 0.55;
        if (uHasBackground > 0.5 && back < 0.5) {
          vec2 uv = gl_FragCoord.xy / uResolution - n.xy * (0.006 + fres * 0.028);
          vec3 bg = texture2D(uBackground, uv).rgb * mix(vec3(1.0), uTint, 0.35) * 1.08;
          float mixBg = clamp(0.35 + fres, 0.0, 1.0);
          col = mix(col, bg + uTint * fres * 0.45, mixBg);
          alpha = clamp(0.3 + fres * 0.6, 0.0, 1.0);
        }
        float s = max(shine.r, max(shine.g, shine.b));
        col = mix(col, shine, clamp(s, 0.0, 1.0));
        alpha = clamp(alpha + s * 0.75, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }`,
  });
}

function streakTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#8d8d8d';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const v = 90 + Math.random() * 130;
    g.fillStyle = `rgba(${v},${v},${v},.35)`;
    g.fillRect(Math.random() * 256 - 60, Math.random() * 256, 30 + Math.random() * 150, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

let streaks: THREE.CanvasTexture | null = null;
export function steelMaterial(color = 0xaab8bd, roughness = 0.34): THREE.MeshStandardMaterial {
  streaks ??= streakTexture();
  return new THREE.MeshStandardMaterial({ color, metalness: 0.92, roughness: roughness * 1.6, roughnessMap: streaks });
}
export function plasticMaterial(color: number, roughness = 0.4): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.05, roughness });
}
