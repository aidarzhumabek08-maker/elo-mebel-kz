'use client';

import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ModelVariant, ProductSwatch } from '@/data/products';
import { ProceduralFurniture } from './ProceduralFurniture';

interface Product3DViewerProps {
  variant: ModelVariant;
  swatch: ProductSwatch;
  doorsOpen?: boolean;
  exploded?: boolean;
  nightMode?: boolean;
}

function GentleTurntable({
  variant,
  swatch,
  doorsOpen,
  exploded,
  nightMode,
}: {
  variant: ModelVariant;
  swatch: ProductSwatch;
  doorsOpen: boolean;
  exploded: boolean;
  nightMode: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.position.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.02;
    }
  });

  return (
    <group ref={ref}>
      <ProceduralFurniture
        variant={variant}
        primaryColor={swatch.hex}
        frameColor={swatch.frameHex}
        roughness={swatch.roughness}
        metalness={swatch.metalness}
        doorsOpen={doorsOpen}
        exploded={exploded}
        nightMode={nightMode}
        glbPath="procedural"
      />
    </group>
  );
}

export function Product3DViewer({
  variant,
  swatch,
  doorsOpen = false,
  exploded = false,
  nightMode = false,
}: Product3DViewerProps) {
  return (
    <div className="h-full w-full cursor-grab active:cursor-grabbing">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [2.45, 1.5, 3.25], fov: 35 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: nightMode ? 0.85 : 1.08,
        }}
      >
        <ambientLight intensity={nightMode ? 0.2 : 0.5} color={nightMode ? '#DCE6F5' : '#FFFDF9'} />
        <directionalLight
          position={[4.2, 6.0, 4.5]}
          intensity={nightMode ? 0.5 : 1.35}
          color={nightMode ? '#FFD8A8' : '#FFF8EE'}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[-4.5, 3.0, -3.5]} intensity={nightMode ? 0.25 : 0.55} color="#E6EEF9" />

        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={nightMode ? 0.9 : 2.3}
            position={[0, 5, 2]}
            scale={[10, 6, 1]}
            rotation={[Math.PI / 2.2, 0, 0]}
            color="#FFFBF5"
          />
          <Lightformer
            form="rect"
            intensity={nightMode ? 0.5 : 1.3}
            position={[-6, 2, 3]}
            scale={[5, 5, 1]}
            rotation={[0, Math.PI / 2, 0]}
            color="#EAF1FB"
          />
          <Lightformer
            form="rect"
            intensity={nightMode ? 0.65 : 1.2}
            position={[6, 2, -2]}
            scale={[5, 4, 1]}
            rotation={[0, -Math.PI / 2, 0]}
            color="#FDECD6"
          />
        </Environment>

        <GentleTurntable
          variant={variant}
          swatch={swatch}
          doorsOpen={doorsOpen}
          exploded={exploded}
          nightMode={nightMode}
        />

        <ContactShadows
          position={[0, -0.78, 0]}
          opacity={nightMode ? 0.52 : 0.34}
          scale={5.8}
          blur={2.4}
          far={3.5}
          color="#2B2722"
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={!doorsOpen && !exploded}
          autoRotateSpeed={0.85}
          minPolarAngle={Math.PI / 5}
          maxPolarAngle={Math.PI / 2.05}
        />
      </Canvas>
    </div>
  );
}
