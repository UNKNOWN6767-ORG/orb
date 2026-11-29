"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { MathUtils, ShaderMaterial, Vector2 } from "three";
import {
  coronaFragment,
  diskFraction,
  orbVertex,
  surfaceFragment,
} from "../lib/orb-shaders";

type SceneProps = {
  paused: boolean;
  view: number;
  onReady: () => void;
};
function Eclipse({ paused, view, onReady }: SceneProps) {
  const { viewport, invalidate, gl } = useThree();
  const gazeTarget = useRef(new Vector2());
  useEffect(() => {
    const canvas = gl.domElement;
    function track(event: PointerEvent) {
      const bounds = canvas.getBoundingClientRect();
      gazeTarget.current.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        1 - ((event.clientY - bounds.top) / bounds.height) * 2,
      ).clampLength(0, 1);
    }
    function recenter() {
      gazeTarget.current.set(0, 0);
    }
    canvas.addEventListener("pointermove", track);
    canvas.addEventListener("pointerleave", recenter);
    canvas.addEventListener("pointercancel", recenter);
    return () => {
      canvas.removeEventListener("pointermove", track);
      canvas.removeEventListener("pointerleave", recenter);
      canvas.removeEventListener("pointercancel", recenter);
    };
  }, [gl]);
  const radius = Math.min(viewport.width, viewport.height) * diskFraction * 0.5;
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uView: { value: 0 },
      uPointer: { value: new Vector2() },
    }),
    [],
  );
  const surface = useRef<ShaderMaterial>(null);
  const corona = useRef<ShaderMaterial>(null);
  const drawn = useRef(false);
  useEffect(() => {
    invalidate();
  }, [view, paused, invalidate]);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!paused) {
      uniforms.uTime.value += dt;
      uniforms.uPointer.value.lerp(gazeTarget.current, 1 - Math.exp(-8 * dt));
    }
    uniforms.uView.value = paused
      ? view * 0.65
      : MathUtils.damp(uniforms.uView.value, view * 0.65, 5, dt);
    for (const material of [surface.current, corona.current]) {
      if (!material) continue;
      material.uniforms.uTime.value = uniforms.uTime.value;
      material.uniforms.uView.value = uniforms.uView.value;
      material.uniforms.uPointer.value.copy(uniforms.uPointer.value);
    }
    if (!drawn.current) {
      drawn.current = true;
      onReady();
    }
  });
  return (
    <group scale={radius}>
      <mesh position-z={-1.01}>
        <planeGeometry args={[2 / diskFraction, 2 / diskFraction]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          toneMapped={false}
          uniforms={uniforms}
          vertexShader={orbVertex}
          ref={corona}
          fragmentShader={coronaFragment}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[1, 80, 56]} />
        <shaderMaterial
          toneMapped={false}
          uniforms={uniforms}
          vertexShader={orbVertex}
          ref={surface}
          fragmentShader={surfaceFragment}
        />
      </mesh>
    </group>
  );
}
export default function OrbCanvas(props: SceneProps) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 5], zoom: 100, near: 0.01, far: 100 }}
      dpr={[1, 1.5]}
      frameloop={props.paused ? "demand" : "always"}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
    >
      <Suspense fallback={null}>
        <Eclipse {...props} />
      </Suspense>
    </Canvas>
  );
}
