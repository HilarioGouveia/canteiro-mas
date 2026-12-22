
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationStore } from '../../store/useSimulationStore';

const DROP_COUNT = 600;

export const RainEffect: React.FC = () => {
  const isRaining = useSimulationStore((s) => s.isRaining);
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(DROP_COUNT * 3);
    for (let i = 0; i < DROP_COUNT; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 26;     // X
      arr[i * 3 + 1] = Math.random() * 14;         // Y (altura)
      arr[i * 3 + 2] = (Math.random() - 0.5) * 22; // Z
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (!isRaining || !pointsRef.current) return;
    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const array = posAttr.array as Float32Array;
    const fallSpeed = 14 * delta;

    for (let i = 0; i < DROP_COUNT; i++) {
      const yIdx = i * 3 + 1;
      array[yIdx] -= fallSpeed;
      if (array[yIdx] < 0) {
        array[yIdx] = 14;
      }
    }
    posAttr.needsUpdate = true;
  });

  if (!isRaining) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={DROP_COUNT}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#93c5fd"
        size={0.14}
        transparent
        opacity={0.75}
        sizeAttenuation
      />
    </points>
  );
};