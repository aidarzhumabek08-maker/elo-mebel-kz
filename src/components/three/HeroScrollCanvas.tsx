'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { ModelVariant } from '@/data/products';
import { ProceduralFurniture } from './ProceduralFurniture';

interface HeroScrollCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  variant?: ModelVariant;
  doorsOpen?: boolean;
  exploded?: boolean;
  nightMode?: boolean;
}

const VARIANT_PALETTE: Record<ModelVariant, { primary: string; frame: string }> = {
  'lounge-chair': { primary: '#E9E3D9', frame: '#4E3829' },
  'kitchen-island': { primary: '#CFC6B8', frame: '#5E4431' },
  'wardrobe-glass': { primary: '#8A6B4F', frame: '#1D1C1A' },
  'modular-sofa': { primary: '#ECE7DD', frame: '#49392C' },
  'platform-bed': { primary: '#846955', frame: '#B99268' },
  'vanity-console': { primary: '#BC9468', frame: '#A78752' },
  'tv-monolith': { primary: '#6C4832', frame: '#232322' },
  'dining-table': { primary: '#C09A6D', frame: '#3A322A' },
};

function StudioRig({
  scrollProgressRef,
  isMobile,
  variant,
  doorsOpen,
  exploded,
  nightMode,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  variant: ModelVariant;
  doorsOpen: boolean;
  exploded: boolean;
  nightMode: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;

    const p = scrollProgressRef.current;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const specProgress = THREE.MathUtils.clamp((p - 0.35) / 0.35, 0, 1);
    const exitProgress = THREE.MathUtils.clamp((p - 0.7) / 0.3, 0, 1);

    const smoothSpec = THREE.MathUtils.smoothstep(specProgress, 0, 1);
    const smoothExit = THREE.MathUtils.smoothstep(exitProgress, 0, 1);

    const variantFactor = variant === 'lounge-chair' ? 1 : 0.86;
    const baseScale = (isMobile ? 0.56 : 0.74) * variantFactor;
    const targetScale =
      baseScale * (1 - smoothSpec * 0.08) * (1 - smoothExit * 0.32);

    const bob = Math.sin(t * 1.35) * (isMobile ? 0.02 : 0.035) * (1 - smoothExit);
    const targetY =
      (isMobile ? -0.14 : -0.18) +
      bob +
      smoothSpec * (isMobile ? 0.14 : 0.16) +
      smoothExit * (isMobile ? 1.25 : 1.75);

    const maxTilt = isMobile ? 0 : 0.105;
    const tiltFactor = 1 - smoothExit;
    const pointerY = pointerRef.current.x * maxTilt * tiltFactor;
    const pointerX = pointerRef.current.y * (maxTilt * 0.75) * tiltFactor;

    const targetRotY = -0.42 + smoothSpec * Math.PI + pointerY + Math.sin(t * 0.45) * 0.04;
    const targetRotX = 0.1 + smoothSpec * 0.04 + pointerX;

    const lerpAmt = 1 - Math.exp(-7.5 * dt);
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, lerpAmt);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, lerpAmt);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotX, lerpAmt);
    const s = THREE.MathUtils.lerp(g.scale.x, targetScale, lerpAmt);
    g.scale.setScalar(s);
  });

  const pal = VARIANT_PALETTE[variant] || VARIANT_PALETTE['lounge-chair'];

  return (
    <group
      ref={groupRef}
      scale={(isMobile ? 0.56 : 0.74) * (variant === 'lounge-chair' ? 1 : 0.86)}
      position={[0, isMobile ? -0.14 : -0.18, 0]}
    >
      <ProceduralFurniture
        variant={variant}
        primaryColor={pal.primary}
        frameColor={pal.frame}
        roughness={0.38}
        metalness={0.04}
        doorsOpen={doorsOpen}
        exploded={exploded}
        nightMode={nightMode}
        glbPath="procedural"
      />
    </group>
  );
}

export function HeroScrollCanvas({
  scrollProgressRef,
  variant = 'lounge-chair',
  doorsOpen = false,
  exploded = false,
  nightMode = false,
}: HeroScrollCanvasProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return (
    <div className="pointer-events-none h-full w-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          position: [0, 0.78, isMobile ? 4.55 : 4.25],
          fov: isMobile ? 35 : 32,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: nightMode ? 0.86 : 1.08,
        }}
      >
        <ambientLight intensity={nightMode ? 0.2 : 0.48} color={nightMode ? '#DCE6F5' : '#FFFDF9'} />
        <directionalLight
          position={[4.5, 6.2, 4.5]}
          intensity={nightMode ? 0.48 : 1.35}
          color={nightMode ? '#FFD8A8' : '#FFF8EE'}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[-4.5, 3.2, -3.5]} intensity={nightMode ? 0.25 : 0.55} color="#E6EEF9" />
        <directionalLight position={[0.5, 4.0, -5.0]} intensity={0.45} color="#FFE9D2" />

        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={nightMode ? 0.9 : 2.2}
            position={[0, 5, 2]}
            scale={[10, 6, 1]}
            rotation={[Math.PI / 2.2, 0, 0]}
            color="#FFFBF5"
          />
          <Lightformer
            form="rect"
            intensity={nightMode ? 0.5 : 1.4}
            position={[-6, 2, 3]}
            scale={[5, 5, 1]}
            rotation={[0, Math.PI / 2, 0]}
            color="#EAF1FB"
          />
          <Lightformer
            form="rect"
            intensity={nightMode ? 0.7 : 1.3}
            position={[6, 2, -2]}
            scale={[5, 4, 1]}
            rotation={[0, -Math.PI / 2, 0]}
            color="#FDECD6"
          />
        </Environment>

        <StudioRig
          scrollProgressRef={scrollProgressRef}
          isMobile={isMobile}
          variant={variant}
          doorsOpen={doorsOpen}
          exploded={exploded}
          nightMode={nightMode}
        />

        <ContactShadows
          position={[0, -0.78, 0]}
          opacity={nightMode ? 0.5 : 0.34}
          scale={5.4}
          blur={2.4}
          far={3.2}
          color="#2B2722"
        />
      </Canvas>
    </div>
  );
}
