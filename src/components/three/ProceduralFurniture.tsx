'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ModelVariant } from '@/data/products';

export interface FurnitureModelProps {
  variant?: ModelVariant;
  primaryColor?: string;
  frameColor?: string;
  roughness?: number;
  metalness?: number;
  doorsOpen?: boolean;
  exploded?: boolean;
  nightMode?: boolean;
  /**
   * Set to a `.glb` URL (e.g. "/models/monolith-lounge.glb") to swap
   * the procedural geometry with a real GLTF asset in 1 line.
   */
  glbPath?: 'procedural' | string;
}

function LoadedGLTFModel({ path }: { path: string }) {
  const { scene } = useGLTF(path);
  return <primitive object={scene} />;
}

/**
 * Animated structural part: smoothly lerps position & rotation for both
 * "Open doors / drawers / gas-lift" and "3D CNC Exploded View".
 */
function AnimatedPart({
  basePos = [0, 0, 0],
  openOffset = [0, 0, 0],
  openRot = [0, 0, 0],
  explodeOffset = [0, 0, 0],
  doorsOpen = false,
  exploded = false,
  children,
}: {
  basePos?: [number, number, number];
  openOffset?: [number, number, number];
  openRot?: [number, number, number];
  explodeOffset?: [number, number, number];
  doorsOpen?: boolean;
  exploded?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const openT = useRef(0);
  const expT = useRef(0);

  useFrame((_, delta) => {
    const g = ref.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    const speed = 1 - Math.exp(-7.5 * dt);

    openT.current = THREE.MathUtils.lerp(openT.current, doorsOpen ? 1 : 0, speed);
    expT.current = THREE.MathUtils.lerp(expT.current, exploded ? 1 : 0, speed);

    const o = openT.current;
    const e = expT.current;

    g.position.set(
      basePos[0] + openOffset[0] * o + explodeOffset[0] * e,
      basePos[1] + openOffset[1] * o + explodeOffset[1] * e,
      basePos[2] + openOffset[2] * o + explodeOffset[2] * e
    );
    g.rotation.set(openRot[0] * o, openRot[1] * o, openRot[2] * o);
  });

  return (
    <group ref={ref} position={basePos}>
      {children}
    </group>
  );
}

/** Glowing architectural CNC alignment pins visible in Exploded View */
function CncGuides({
  exploded,
  positions,
}: {
  exploded: boolean;
  positions: [number, number, number][];
}) {
  const groupRef = useRef<THREE.Group>(null);
  const scaleT = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    scaleT.current = THREE.MathUtils.lerp(
      scaleT.current,
      exploded ? 1 : 0,
      1 - Math.exp(-8 * Math.min(delta, 0.05))
    );
    groupRef.current.visible = scaleT.current > 0.02;
    groupRef.current.scale.setScalar(Math.max(0.01, scaleT.current));
  });

  return (
    <group ref={groupRef} visible={false}>
      {positions.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <cylinderGeometry args={[0.008, 0.008, 0.42, 10]} />
          <meshStandardMaterial color="#FF5500" emissive="#FF5500" emissiveIntensity={1.4} />
        </mesh>
      ))}
    </group>
  );
}

export function ProceduralFurniture({
  variant = 'lounge-chair',
  primaryColor = '#E8E2D8',
  frameColor = '#4E3829',
  roughness = 0.36,
  metalness = 0.08,
  doorsOpen = false,
  exploded = false,
  nightMode = false,
  glbPath = 'procedural',
}: FurnitureModelProps) {
  const ledIntensity = nightMode ? 3.2 : 1.35;

  const matProps = useMemo(
    () => ({
      primary: {
        color: primaryColor,
        roughness: Math.min(0.68, Math.max(0.46, roughness + 0.14)),
        metalness: Math.min(0.04, metalness),
        clearcoat: 0.06,
        clearcoatRoughness: 0.72,
      },
      frame: {
        color: frameColor,
        roughness: 0.34,
        metalness: 0.12,
        clearcoat: 0.32,
        clearcoatRoughness: 0.32,
      },
      inner: {
        color: '#D5CCC0',
        roughness: 0.58,
        metalness: 0.04,
      },
      metal: {
        color: '#C9B38C',
        roughness: 0.24,
        metalness: 0.78,
        clearcoat: 0.45,
        clearcoatRoughness: 0.2,
      },
      glass: {
        color: '#3B3027',
        roughness: 0.14,
        metalness: 0.15,
        transmission: 0.55,
        transparent: true,
        opacity: 0.72,
        clearcoat: 0.8,
      },
      stone: {
        color: '#EFECE6',
        roughness: 0.42,
        metalness: 0.03,
        clearcoat: 0.16,
        clearcoatRoughness: 0.48,
      },
    }),
    [primaryColor, frameColor, roughness, metalness]
  );

  // 1-line swap to real .glb asset when available
  if (glbPath && glbPath !== 'procedural') {
    return <LoadedGLTFModel path={glbPath} />;
  }

  switch (variant) {
    case 'kitchen-island':
      return (
        <group position={[0, -0.35, 0]} scale={0.9}>
          {/* Inner Carcass Body */}
          <RoundedBox args={[2.06, 0.78, 0.88]} radius={0.03} smoothness={4} position={[0, 0.43, 0.23]} castShadow receiveShadow>
            <meshPhysicalMaterial {...matProps.inner} />
          </RoundedBox>
          <mesh position={[0, 0.04, 0.25]} castShadow>
            <boxGeometry args={[1.98, 0.08, 0.84]} />
            <meshPhysicalMaterial color="#1A1918" roughness={0.5} metalness={0.2} />
          </mesh>

          {/* 3 Animated Front Pull-Out Drawers */}
          {[-0.68, 0, 0.68].map((x, idx) => (
            <AnimatedPart
              key={idx}
              basePos={[x, 0.44, 0.69]}
              openOffset={[0, 0, 0.34 + idx * 0.06]}
              explodeOffset={[x * 0.25, -0.05, 0.42]}
              doorsOpen={doorsOpen}
              exploded={exploded}
            >
              {/* Drawer Front Facade */}
              <RoundedBox args={[0.64, 0.74, 0.05]} radius={0.02} smoothness={4} castShadow receiveShadow>
                <meshPhysicalMaterial {...matProps.primary} />
              </RoundedBox>
              {/* Drawer Inner Box Visible When Opened */}
              <mesh position={[0, -0.04, -0.22]} castShadow>
                <boxGeometry args={[0.56, 0.56, 0.42]} />
                <meshPhysicalMaterial {...matProps.inner} />
              </mesh>
              {/* Brushed Gola Rail */}
              <mesh position={[0, 0.35, 0.022]}>
                <boxGeometry args={[0.62, 0.026, 0.02]} />
                <meshPhysicalMaterial {...matProps.metal} />
              </mesh>
            </AnimatedPart>
          ))}

          {/* Quartz Countertop (Lifts up in CNC Exploded View) */}
          <AnimatedPart
            basePos={[0, 0.88, 0.25]}
            explodeOffset={[0, 0.42, 0]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <RoundedBox args={[2.16, 0.07, 1.0]} radius={0.02} smoothness={4} castShadow receiveShadow>
              <meshPhysicalMaterial {...matProps.stone} />
            </RoundedBox>
            {/* Sculptural Brushed Brass Faucet */}
            <mesh position={[0.45, 0.2, -0.05]} castShadow>
              <cylinderGeometry args={[0.02, 0.024, 0.34, 24]} />
              <meshPhysicalMaterial {...matProps.metal} />
            </mesh>
            <mesh position={[0.45, 0.36, 0.03]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[0.08, 0.018, 16, 28, Math.PI]} />
              <meshPhysicalMaterial {...matProps.metal} />
            </mesh>
          </AnimatedPart>

          {/* Back Tall Cabinet Column + Animated Hinged Upper Doors */}
          <AnimatedPart
            basePos={[0, 0.84, -0.68]}
            explodeOffset={[0, 0.14, -0.38]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <RoundedBox args={[2.25, 1.65, 0.38]} radius={0.03} smoothness={4} castShadow receiveShadow>
              <meshPhysicalMaterial {...matProps.frame} />
            </RoundedBox>
            {/* Left Hinged Upper Door (Swings Open!) */}
            <AnimatedPart
              basePos={[-1.06, 0.44, 0.2]}
              openRot={[0, -1.05, 0]}
              explodeOffset={[-0.2, 0.15, 0.25]}
              doorsOpen={doorsOpen}
              exploded={exploded}
            >
              <RoundedBox args={[0.98, 0.68, 0.035]} radius={0.015} smoothness={3} position={[0.49, 0, 0]} castShadow>
                <meshPhysicalMaterial {...matProps.primary} />
              </RoundedBox>
            </AnimatedPart>
            {/* Right Hinged Upper Door (Swings Open!) */}
            <AnimatedPart
              basePos={[1.06, 0.44, 0.2]}
              openRot={[0, 1.05, 0]}
              explodeOffset={[0.2, 0.15, 0.25]}
              doorsOpen={doorsOpen}
              exploded={exploded}
            >
              <RoundedBox args={[0.98, 0.68, 0.035]} radius={0.015} smoothness={3} position={[-0.49, 0, 0]} castShadow>
                <meshPhysicalMaterial {...matProps.primary} />
              </RoundedBox>
            </AnimatedPart>
            {/* Warm Recessed LED Strip */}
            <mesh position={[0, 0.04, 0.205]}>
              <boxGeometry args={[1.98, 0.028, 0.02]} />
              <meshStandardMaterial color="#FFF3DC" emissive="#FFCC80" emissiveIntensity={ledIntensity} />
            </mesh>
            {nightMode && <pointLight position={[0, 0.02, 0.45]} intensity={1.8} distance={3.5} color="#FFC773" />}
          </AnimatedPart>

          <CncGuides
            exploded={exploded}
            positions={[
              [-0.85, 0.92, 0.25],
              [0.85, 0.92, 0.25],
              [0, 0.92, -0.45],
            ]}
          />
        </group>
      );

    case 'wardrobe-glass':
      return (
        <group position={[0, -0.65, 0]} scale={0.85}>
          {/* Outer Timber Carcass */}
          <RoundedBox args={[2.0, 2.05, 0.64]} radius={0.03} smoothness={4} position={[0, 1.02, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial {...matProps.primary} />
          </RoundedBox>
          {/* Interior Shelves + Hanging Rail */}
          {[-0.35, 0.15, 0.65, 1.15].map((y, idx) => (
            <AnimatedPart
              key={idx}
              basePos={[0, y + 0.55, 0.04]}
              explodeOffset={[0, idx * 0.06, 0.12]}
              doorsOpen={doorsOpen}
              exploded={exploded}
            >
              <mesh castShadow>
                <boxGeometry args={[1.86, 0.03, 0.52]} />
                <meshPhysicalMaterial {...matProps.inner} />
              </mesh>
            </AnimatedPart>
          ))}
          {/* Animated Pull-out Internal Velvet Drawer */}
          <AnimatedPart
            basePos={[0, 0.35, 0.12]}
            openOffset={[0, 0, 0.38]}
            explodeOffset={[0, -0.1, 0.48]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <RoundedBox args={[0.88, 0.22, 0.46]} radius={0.02} smoothness={3} castShadow>
              <meshPhysicalMaterial {...matProps.frame} />
            </RoundedBox>
          </AnimatedPart>

          {/* Three Slim Aluminum + Bronze Glass Sliding Doors (Slide Open!) */}
          {[-0.64, 0, 0.64].map((x, idx) => {
            const slideX = idx === 0 ? -0.34 : idx === 2 ? 0.34 : 0.22;
            return (
              <AnimatedPart
                key={idx}
                basePos={[x, 1.02, 0.33 + (idx === 1 ? 0.03 : 0)]}
                openOffset={[slideX, 0, 0]}
                explodeOffset={[x * 0.35, 0, 0.42]}
                doorsOpen={doorsOpen}
                exploded={exploded}
              >
                <mesh castShadow>
                  <boxGeometry args={[0.6, 1.96, 0.025]} />
                  <meshPhysicalMaterial {...matProps.glass} />
                </mesh>
                <mesh position={[-0.3, 0, 0.005]}>
                  <boxGeometry args={[0.025, 1.98, 0.035]} />
                  <meshPhysicalMaterial {...matProps.frame} />
                </mesh>
                <mesh position={[0.3, 0, 0.005]}>
                  <boxGeometry args={[0.025, 1.98, 0.035]} />
                  <meshPhysicalMaterial {...matProps.frame} />
                </mesh>
                <mesh position={[-0.27, 0, -0.02]}>
                  <boxGeometry args={[0.012, 1.88, 0.012]} />
                  <meshStandardMaterial color="#FFF3DC" emissive="#FFCF86" emissiveIntensity={ledIntensity} />
                </mesh>
              </AnimatedPart>
            );
          })}
          {nightMode && <pointLight position={[0, 1.15, 0.35]} intensity={2.0} distance={3.5} color="#FFC773" />}
          <CncGuides
            exploded={exploded}
            positions={[
              [-0.65, 1.0, 0.42],
              [0.65, 1.0, 0.42],
            ]}
          />
        </group>
      );

    case 'modular-sofa':
      return (
        <group position={[0, -0.25, 0]} scale={0.94}>
          {/* Low Architectural Plinth + Internal Storage Box */}
          <RoundedBox args={[2.35, 0.14, 1.02]} radius={0.04} smoothness={4} position={[0, 0.12, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial {...matProps.frame} />
          </RoundedBox>
          <mesh position={[0, 0.22, -0.04]}>
            <boxGeometry args={[2.0, 0.12, 0.72]} />
            <meshPhysicalMaterial {...matProps.inner} />
          </mesh>

          {/* Three Plush Bouclé Seat Modules (Glide Forward in "Tik-Tak" Bed Transform!) */}
          {[-0.76, 0, 0.76].map((x, idx) => (
            <AnimatedPart
              key={idx}
              basePos={[x, 0.35, 0.04]}
              openOffset={[0, 0, 0.44]}
              explodeOffset={[x * 0.28, 0.22, 0.28]}
              doorsOpen={doorsOpen}
              exploded={exploded}
            >
              <RoundedBox args={[0.74, 0.32, 0.96]} radius={0.12} smoothness={5} castShadow receiveShadow>
                <meshPhysicalMaterial {...matProps.primary} />
              </RoundedBox>
            </AnimatedPart>
          ))}

          {/* Sculpted Backrest (Folds flat into bed when opened!) */}
          <AnimatedPart
            basePos={[0, 0.64, -0.34]}
            openOffset={[0, -0.22, -0.05]}
            openRot={[Math.PI / 2.25, 0, 0]}
            explodeOffset={[0, 0.38, -0.32]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <RoundedBox args={[2.28, 0.44, 0.28]} radius={0.11} smoothness={5} castShadow receiveShadow>
              <meshPhysicalMaterial {...matProps.primary} />
            </RoundedBox>
          </AnimatedPart>

          {/* Wide Rounded Armrests */}
          {[-1.12, 1.12].map((x, idx) => (
            <AnimatedPart
              key={idx}
              basePos={[x, 0.44, 0.02]}
              explodeOffset={[x > 0 ? 0.38 : -0.38, 0.08, 0]}
              doorsOpen={doorsOpen}
              exploded={exploded}
            >
              <RoundedBox args={[0.26, 0.48, 0.98]} radius={0.11} smoothness={5} castShadow receiveShadow>
                <meshPhysicalMaterial {...matProps.primary} />
              </RoundedBox>
            </AnimatedPart>
          ))}

          {/* Accent Lumbar Pillows */}
          {[-0.68, 0.68].map((x, idx) => (
            <AnimatedPart
              key={idx}
              basePos={[x, 0.6, -0.14]}
              openOffset={[0, -0.06, -0.18]}
              explodeOffset={[x * 0.22, 0.56, 0.1]}
              doorsOpen={doorsOpen}
              exploded={exploded}
            >
              <RoundedBox
                args={[0.42, 0.28, 0.14]}
                radius={0.06}
                smoothness={4}
                rotation={[-0.22, idx === 0 ? 0.18 : -0.18, 0]}
                castShadow
              >
                <meshPhysicalMaterial {...matProps.stone} />
              </RoundedBox>
            </AnimatedPart>
          ))}
          {nightMode && <pointLight position={[0, 0.06, 0.65]} intensity={1.6} distance={3.2} color="#FFC773" />}
          <CncGuides
            exploded={exploded}
            positions={[
              [-0.85, 0.35, 0],
              [0.85, 0.35, 0],
            ]}
          />
        </group>
      );

    case 'platform-bed':
      return (
        <group position={[0, -0.32, 0]} scale={0.88}>
          {/* Wide Architectural Wall Headboard */}
          <AnimatedPart
            basePos={[0, 0.62, -0.96]}
            explodeOffset={[0, 0.2, -0.36]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <RoundedBox args={[2.55, 1.12, 0.14]} radius={0.05} smoothness={4} castShadow receiveShadow>
              <meshPhysicalMaterial {...matProps.primary} />
            </RoundedBox>
          </AnimatedPart>

          {/* Bed Base Box + Internal Storage Cavity */}
          <RoundedBox args={[1.68, 0.24, 1.96]} radius={0.05} smoothness={4} position={[0, 0.24, 0.04]} castShadow receiveShadow>
            <meshPhysicalMaterial {...matProps.primary} />
          </RoundedBox>
          <mesh position={[0, 0.35, 0.04]}>
            <boxGeometry args={[1.52, 0.04, 1.8]} />
            <meshPhysicalMaterial color="#272420" roughness={0.7} />
          </mesh>

          {/* Gas-Lift Orthopedic Mattress Frame (Lifts Upward at 32° When Opened!) */}
          <AnimatedPart
            basePos={[0, 0.38, -0.84]}
            openRot={[-0.56, 0, 0]}
            explodeOffset={[0, 0.45, 0]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <RoundedBox args={[1.56, 0.24, 1.84]} radius={0.08} smoothness={5} position={[0, 0.12, 0.88]} castShadow receiveShadow>
              <meshPhysicalMaterial {...matProps.stone} />
            </RoundedBox>
            {[-0.36, 0.36].map((x, idx) => (
              <RoundedBox key={idx} args={[0.62, 0.14, 0.38]} radius={0.06} smoothness={4} position={[x, 0.28, 0.22]} rotation={[0.14, 0, 0]} castShadow>
                <meshPhysicalMaterial color="#FFFFFF" roughness={0.5} metalness={0.02} />
              </RoundedBox>
            ))}
          </AnimatedPart>

          {/* Floating Oak Nightstands (Drawers Slide Open) */}
          {[-1.08, 1.08].map((x, idx) => (
            <AnimatedPart
              key={idx}
              basePos={[x, 0.36, -0.72]}
              openOffset={[0, 0, 0.22]}
              explodeOffset={[x > 0 ? 0.34 : -0.34, 0.08, 0]}
              doorsOpen={doorsOpen}
              exploded={exploded}
            >
              <RoundedBox args={[0.38, 0.18, 0.34]} radius={0.03} smoothness={4} castShadow>
                <meshPhysicalMaterial {...matProps.frame} />
              </RoundedBox>
            </AnimatedPart>
          ))}

          {/* Under-bed Floating LED Strip */}
          <mesh position={[0, 0.11, 0.04]}>
            <boxGeometry args={[1.6, 0.018, 1.88]} />
            <meshStandardMaterial color="#FFF3DC" emissive="#FFCC80" emissiveIntensity={ledIntensity} />
          </mesh>
          {nightMode && <pointLight position={[0, 0.12, 0.3]} intensity={2.0} distance={3.5} color="#FFC773" />}
          <CncGuides
            exploded={exploded}
            positions={[
              [-0.75, 0.45, 0.1],
              [0.75, 0.45, 0.1],
            ]}
          />
        </group>
      );

    case 'vanity-console':
      return (
        <group position={[0, -0.5, 0]} scale={0.95}>
          {/* Round Backlit Mirror */}
          <AnimatedPart
            basePos={[0, 1.44, -0.18]}
            explodeOffset={[0, 0.35, -0.2]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <mesh castShadow>
              <cylinderGeometry args={[0.46, 0.46, 0.03, 48]} />
              <meshPhysicalMaterial color="#DFE4E8" roughness={0.08} metalness={0.92} clearcoat={1} />
            </mesh>
            <mesh position={[0, 0, -0.03]}>
              <torusGeometry args={[0.465, 0.015, 16, 48]} />
              <meshStandardMaterial color="#FFF4DE" emissive="#FFD592" emissiveIntensity={ledIntensity} />
            </mesh>
          </AnimatedPart>

          {/* Fluted Drawer Body (Slides Forward Open!) */}
          <AnimatedPart
            basePos={[0, 0.72, 0]}
            openOffset={[0, 0, 0.32]}
            explodeOffset={[0, 0, 0.35]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <RoundedBox args={[1.42, 0.2, 0.48]} radius={0.03} smoothness={4} castShadow receiveShadow>
              <meshPhysicalMaterial {...matProps.primary} />
            </RoundedBox>
            <mesh position={[0, 0.06, -0.02]}>
              <boxGeometry args={[1.3, 0.06, 0.4]} />
              <meshPhysicalMaterial color="#4A3D34" roughness={0.8} />
            </mesh>
          </AnimatedPart>

          {/* Travertine Stone Top */}
          <AnimatedPart
            basePos={[0, 0.85, 0]}
            explodeOffset={[0, 0.3, 0]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <RoundedBox args={[1.48, 0.045, 0.55]} radius={0.015} smoothness={4} castShadow>
              <meshPhysicalMaterial {...matProps.stone} />
            </RoundedBox>
          </AnimatedPart>

          {/* Slim Brass Legs */}
          {[
            [-0.66, -0.2],
            [0.66, -0.2],
            [-0.66, 0.2],
            [0.66, 0.2],
          ].map(([x, z], idx) => (
            <mesh key={idx} position={[x, 0.32, z]} castShadow>
              <cylinderGeometry args={[0.016, 0.016, 0.64, 16]} />
              <meshPhysicalMaterial {...matProps.metal} />
            </mesh>
          ))}

          {/* Sculpted Bouclé Pouf (Glides Out When Drawer Opens) */}
          <AnimatedPart
            basePos={[0, 0.22, 0.16]}
            openOffset={[0, 0, 0.42]}
            explodeOffset={[0, -0.1, 0.45]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.25, 0.24, 0.42, 32]} />
              <meshPhysicalMaterial {...matProps.stone} />
            </mesh>
          </AnimatedPart>
          {nightMode && <pointLight position={[0, 1.4, 0.2]} intensity={1.8} distance={3.2} color="#FFD592" />}
        </group>
      );

    case 'tv-monolith':
      return (
        <group position={[0, -0.45, 0]} scale={0.86}>
          <RoundedBox args={[1.38, 1.72, 0.08]} radius={0.02} smoothness={4} position={[0, 0.92, -0.24]} castShadow receiveShadow>
            <meshPhysicalMaterial {...matProps.frame} />
          </RoundedBox>
          {[-1.08, -0.96, -0.84, 0.84, 0.96, 1.08].map((x, idx) => (
            <AnimatedPart
              key={idx}
              basePos={[x, 0.92, -0.22]}
              explodeOffset={[x > 0 ? 0.28 : -0.28, 0, 0]}
              doorsOpen={doorsOpen}
              exploded={exploded}
            >
              <RoundedBox args={[0.06, 1.72, 0.08]} radius={0.01} smoothness={2} castShadow>
                <meshPhysicalMaterial {...matProps.primary} />
              </RoundedBox>
            </AnimatedPart>
          ))}
          <RoundedBox args={[1.16, 0.66, 0.035]} radius={0.015} smoothness={3} position={[0, 1.02, -0.17]} castShadow>
            <meshPhysicalMaterial color="#121212" roughness={0.16} metalness={0.35} clearcoat={0.7} />
          </RoundedBox>
          {/* Floating Console Base + 3 Animated Drawers */}
          <RoundedBox args={[2.35, 0.26, 0.42]} radius={0.03} smoothness={4} position={[0, 0.34, 0.02]} castShadow receiveShadow>
            <meshPhysicalMaterial {...matProps.inner} />
          </RoundedBox>
          {[-0.76, 0, 0.76].map((x, idx) => (
            <AnimatedPart
              key={idx}
              basePos={[x, 0.34, 0.24]}
              openOffset={[0, 0, 0.32]}
              explodeOffset={[x * 0.22, 0, 0.38]}
              doorsOpen={doorsOpen}
              exploded={exploded}
            >
              <RoundedBox args={[0.72, 0.24, 0.05]} radius={0.02} smoothness={3} castShadow>
                <meshPhysicalMaterial {...matProps.primary} />
              </RoundedBox>
            </AnimatedPart>
          ))}
          {nightMode && <pointLight position={[0, 0.9, 0.1]} intensity={1.8} distance={3.6} color="#FFC773" />}
        </group>
      );

    case 'dining-table':
      return (
        <group position={[0, -0.32, 0]} scale={0.94}>
          {/* Split Extending Tabletop Halves */}
          <AnimatedPart
            basePos={[-0.56, 0.74, 0]}
            openOffset={[-0.28, 0, 0]}
            explodeOffset={[-0.32, 0.34, 0]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <RoundedBox args={[1.12, 0.085, 1.05]} radius={0.035} smoothness={4} castShadow receiveShadow>
              <meshPhysicalMaterial {...matProps.primary} />
            </RoundedBox>
          </AnimatedPart>
          <AnimatedPart
            basePos={[0.56, 0.74, 0]}
            openOffset={[0.28, 0, 0]}
            explodeOffset={[0.32, 0.34, 0]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <RoundedBox args={[1.12, 0.085, 1.05]} radius={0.035} smoothness={4} castShadow receiveShadow>
              <meshPhysicalMaterial {...matProps.primary} />
            </RoundedBox>
          </AnimatedPart>
          {/* Rising Center Butterfly Extension Leaf */}
          <AnimatedPart
            basePos={[0, 0.62, 0]}
            openOffset={[0, 0.12, 0]}
            explodeOffset={[0, 0.52, 0]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <RoundedBox args={[0.52, 0.08, 1.02]} radius={0.025} smoothness={4} castShadow>
              <meshPhysicalMaterial {...matProps.stone} />
            </RoundedBox>
          </AnimatedPart>

          {[-0.68, 0.68].map((x, idx) => (
            <AnimatedPart
              key={idx}
              basePos={[x, 0.36, 0]}
              explodeOffset={[x > 0 ? 0.25 : -0.25, -0.1, 0]}
              doorsOpen={doorsOpen}
              exploded={exploded}
            >
              <mesh castShadow receiveShadow>
                <cylinderGeometry args={[0.16, 0.19, 0.72, 36]} />
                <meshPhysicalMaterial {...matProps.frame} />
              </mesh>
            </AnimatedPart>
          ))}
          <RoundedBox args={[1.36, 0.08, 0.1]} radius={0.02} smoothness={3} position={[0, 0.32, 0]} castShadow>
            <meshPhysicalMaterial {...matProps.frame} />
          </RoundedBox>
        </group>
      );

    case 'lounge-chair':
    default:
      return (
        <group position={[0, -0.45, 0]} scale={1.18}>
          {/* Sculpted Walnut A-Frame Side Runners */}
          {[-0.56, 0.56].map((x, idx) => (
            <AnimatedPart
              key={idx}
              basePos={[x, 0, 0]}
              explodeOffset={[x > 0 ? 0.34 : -0.34, 0, 0]}
              doorsOpen={doorsOpen}
              exploded={exploded}
            >
              <RoundedBox args={[0.075, 0.74, 0.08]} radius={0.028} smoothness={4} position={[0, 0.36, 0.32]} rotation={[0.1, 0, 0]} castShadow receiveShadow>
                <meshPhysicalMaterial {...matProps.frame} />
              </RoundedBox>
              <RoundedBox args={[0.075, 0.76, 0.08]} radius={0.028} smoothness={4} position={[0, 0.36, -0.34]} rotation={[-0.22, 0, 0]} castShadow receiveShadow>
                <meshPhysicalMaterial {...matProps.frame} />
              </RoundedBox>
              <RoundedBox args={[0.095, 0.068, 0.88]} radius={0.03} smoothness={4} position={[0, 0.72, -0.02]} rotation={[-0.04, 0, 0]} castShadow receiveShadow>
                <meshPhysicalMaterial {...matProps.frame} />
              </RoundedBox>
              <RoundedBox args={[0.06, 0.07, 0.74]} radius={0.02} smoothness={3} position={[0, 0.34, -0.02]} rotation={[-0.08, 0, 0]} castShadow>
                <meshPhysicalMaterial {...matProps.frame} />
              </RoundedBox>
              <mesh position={[idx === 0 ? -0.042 : 0.042, 0.72, 0.28]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.015, 0.015, 0.02, 16]} />
                <meshPhysicalMaterial {...matProps.metal} />
              </mesh>
              <mesh position={[idx === 0 ? -0.042 : 0.042, 0.34, 0.28]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.014, 0.014, 0.02, 16]} />
                <meshPhysicalMaterial {...matProps.metal} />
              </mesh>
            </AnimatedPart>
          ))}

          {/* Cross Architectural Stretcher Bars */}
          <RoundedBox args={[1.1, 0.065, 0.07]} radius={0.02} smoothness={3} position={[0, 0.31, 0.25]} castShadow>
            <meshPhysicalMaterial {...matProps.frame} />
          </RoundedBox>
          <RoundedBox args={[1.1, 0.065, 0.07]} radius={0.02} smoothness={3} position={[0, 0.25, -0.28]} castShadow>
            <meshPhysicalMaterial {...matProps.frame} />
          </RoundedBox>

          {/* Ergonomic Suspended Seat Cradle (Lifts & Slides Forward to Reveal CNC Frame!) */}
          <AnimatedPart
            basePos={[0, 0.45, 0.03]}
            openOffset={[0, 0.24, 0.26]}
            openRot={[0.14, 0, 0]}
            explodeOffset={[0, 0.32, 0.24]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <RoundedBox args={[1.02, 0.22, 0.84]} radius={0.095} smoothness={5} rotation={[-0.08, 0, 0]} castShadow receiveShadow>
              <meshPhysicalMaterial {...matProps.primary} />
            </RoundedBox>
          </AnimatedPart>

          {/* Cantilevered Ergonomic Backrest Cushion (Reclines Open!) */}
          <AnimatedPart
            basePos={[0, 0.84, -0.34]}
            openOffset={[0, 0.06, -0.18]}
            openRot={[-0.36, 0, 0]}
            explodeOffset={[0, 0.46, -0.34]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <RoundedBox args={[1.0, 0.56, 0.19]} radius={0.085} smoothness={5} rotation={[-0.26, 0, 0]} castShadow receiveShadow>
              <meshPhysicalMaterial {...matProps.primary} />
            </RoundedBox>
          </AnimatedPart>

          {/* Sculpted Lumbar Accent Bolster */}
          <AnimatedPart
            basePos={[0, 0.62, -0.18]}
            openOffset={[0, 0.32, 0.06]}
            explodeOffset={[0, 0.66, 0.12]}
            doorsOpen={doorsOpen}
            exploded={exploded}
          >
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <capsuleGeometry args={[0.075, 0.64, 12, 24]} />
              <meshPhysicalMaterial {...matProps.stone} />
            </mesh>
          </AnimatedPart>

          <CncGuides
            exploded={exploded}
            positions={[
              [-0.56, 0.52, 0.28],
              [0.56, 0.52, 0.28],
              [-0.56, 0.52, -0.28],
              [0.56, 0.52, -0.28],
            ]}
          />
          {nightMode && <pointLight position={[0, 1.35, 0.6]} intensity={1.9} distance={3.8} color="#FFC773" />}
        </group>
      );
  }
}
