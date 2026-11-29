"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, MathUtils, ShaderMaterial, Vector2 } from "three";

const vertex = `
uniform float clockTime, scrollPhase, pixelRatio, heading;
uniform vec2 cursor;
attribute float seed;
varying float brightness;
mat2 rotation(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  vec3 p=position;
  float t=clockTime;
  float longitude=atan(p.z,p.x);
  float ribbon=sin(3.0*longitude+2.7*p.y+.24*t)+.45*sin(8.0*p.y-.29*t);
  p.xz=rotation(.09*t+heading+.17*ribbon+.16*cursor.x)*p.xz;
  p.yz=rotation(.12*sin(.18*t)+.13*cursor.y)*p.yz;
  float distanceToPointer=length(p.xy-cursor*.9);
  float wake=exp(-6.0*distanceToPointer*distanceToPointer)*smoothstep(-.1,.6,p.z);
  float ripple=.045*ribbon+.017*sin(7.0*longitude-t*.43);
  float outward=scrollPhase*(.06+.23*seed*seed);
  p*=1.055+ripple+outward+wake*(.12+.04*sin(t*1.6-9.0*distanceToPointer));
  p.y+=outward*.35*sin(longitude*3.0+t*.4);
  brightness=(.25+.75*seed)*(.44+.50*smoothstep(-.35,.85,ribbon)+.38*wake);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
  gl_PointSize=(.87+1.25*seed+.3*wake)*pixelRatio;
}`;
const fragment = `
varying float brightness;
void main(){
  float d=length(gl_PointCoord-.5)*2.;
  float alpha=1.-smoothstep(.12,1.,d);
  gl_FragColor=vec4(mix(vec3(.46,.58,.73),vec3(.93,.95,1.),brightness),alpha*brightness*.88);
}`;

function streamlines(bands: number, samples: number) {
  const positions = new Float32Array(bands * samples * 3),
    seeds = new Float32Array(bands * samples);
  let randomState = 23911;
  const random = () => {
    randomState = (1664525 * randomState + 1013904223) >>> 0;
    return randomState / 4294967296;
  };
  for (let band = 0; band < bands; band++) {
    const latitude = Math.asin((2 * (band + 0.5)) / bands - 1),
      start = random() * Math.PI * 2;
    for (let k = 0; k < samples; k++) {
      const i = band * samples + k,
        angle = start + (2 * Math.PI * (k + random())) / samples;
      const arc =
        latitude +
        (0.095 * Math.sin(2 * angle + latitude * 3) +
          0.046 * Math.sin(5 * angle - latitude * 4)) *
          Math.cos(latitude) +
        (random() - 0.5) * 0.02;
      positions.set(
        [
          Math.cos(arc) * Math.cos(angle),
          Math.sin(arc),
          Math.cos(arc) * Math.sin(angle),
        ],
        i * 3,
      );
      seeds[i] = random();
    }
  }
  return { positions, seeds };
}

export default function ParticleMantle({
  paused,
  view,
}: {
  paused: boolean;
  view: number;
}) {
  const { gl, size } = useThree(),
    compact = size.width < 450;
  const { positions, seeds } = useMemo(
    () => streamlines(compact ? 56 : 104, compact ? 93 : 151),
    [compact],
  );
  const material = useRef<ShaderMaterial>(null),
    target = useRef({ scroll: 0, pointer: new Vector2() });
  const uniforms = useMemo(
    () => ({
      clockTime: { value: 0 },
      heading: { value: 0 },
      cursor: { value: new Vector2() },
      scrollPhase: { value: 0 },
      pixelRatio: { value: gl.getPixelRatio() },
    }),
    [gl],
  );
  useEffect(() => {
    const section = gl.domElement.closest("section");
    if (!section || paused) return;
    const scroll = () => {
      const bounds = section.getBoundingClientRect();
      target.current.scroll = MathUtils.clamp(
        -bounds.top / bounds.height,
        0,
        1,
      );
    };
    const move = (ev: PointerEvent) => {
      const r = gl.domElement.getBoundingClientRect();
      target.current.pointer.set(
        MathUtils.clamp((2 * (ev.clientX - r.left)) / r.width - 1, -1, 1),
        MathUtils.clamp(1 - (2 * (ev.clientY - r.top)) / r.height, -1, 1),
      );
    };
    const leave = () => target.current.pointer.set(0, 0);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    section.addEventListener("pointermove", move);
    section.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("scroll", scroll);
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", leave);
    };
  }, [gl, paused]);
  useFrame((_, delta) => {
    if (!material.current) return;
    const u = material.current.uniforms,
      dt = Math.min(delta, 0.05);
    u.heading.value = paused
      ? view * 0.65
      : MathUtils.damp(u.heading.value, view * 0.65, 5, dt);
    if (paused) return;
    u.clockTime.value += dt;
    u.cursor.value.lerp(target.current.pointer, 1 - Math.exp(-4 * dt));
    u.scrollPhase.value = MathUtils.damp(
      u.scrollPhase.value,
      target.current.scroll,
      6,
      dt,
    );
  });
  return (
    <points frustumCulled={false} renderOrder={2}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-seed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}
