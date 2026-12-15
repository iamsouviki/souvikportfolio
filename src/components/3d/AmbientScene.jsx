import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function StarField() {
  const ref = useRef();
  const count = 420;

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const crimson = new THREE.Color('#e11d48');
    const silver = new THREE.Color('#9ca3af');

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;

      const c = Math.random() > 0.82 ? crimson : silver;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return [pos, col];
  }, []);

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.015;
    ref.current.rotation.x += (state.pointer.y * 0.06 - ref.current.rotation.x) * 0.03;
    ref.current.rotation.z += (state.pointer.x * 0.04 - ref.current.rotation.z) * 0.03;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.032}
        vertexColors
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export default function AmbientScene() {
  const [enableWebGL, setEnableWebGL] = useState(false);

  useEffect(() => {
    // Only mount WebGL on desktop viewports to prevent iOS/mobile WebKit GPU stalls
    const check = () => setEnableWebGL(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      {enableWebGL && (
        <Canvas
          camera={{ position: [0, 0, 6], fov: 50 }}
          dpr={[1, 1.5]}
          gl={{ antialias: false, alpha: true }}
        >
          <StarField />
        </Canvas>
      )}
      <div
        className="absolute -bottom-40 left-1/2 -translate-x-1/2 w-[900px] h-[420px] opacity-30"
        style={{ background: 'radial-gradient(ellipse at center, rgba(159, 18, 57, 0.45) 0%, transparent 70%)' }}
      />
    </div>
  );
}
