import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Grid, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useSimulationStore } from '../../store/useSimulationStore';
import { WorkerAvatar } from './WorkerAvatar';
import { BuildingRoom } from './BuildingRoom';
import { SiteProps } from './SiteProps';
import { DeliveryTruck } from './DeliveryTruck';
import { AgentId } from '../../types/simulation';

import { RainEffect } from './RainEffect';

const SimulationLoop: React.FC = () => {
  const tick = useSimulationStore((s) => s.tick);
  useFrame((_, delta) => tick(Math.min(delta, 0.1)));
  return null;
};

const CameraController: React.FC = () => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const preset = useSimulationStore((s) => s.cameraPreset);

  useEffect(() => {
    const presets = {
      iso: { pos: [9.5, 7.8, 9.5] as [number, number, number], target: [-0.8, 0.8, 0] as [number, number, number] },
      top: { pos: [-0.5, 16, 0.1] as [number, number, number], target: [-0.5, 0, 0] as [number, number, number] },
      work: { pos: [4.5, 4.0, 5.5] as [number, number, number], target: [0, 1, 0] as [number, number, number] },
      compras: { pos: [8.5, 4.2, 1.5] as [number, number, number], target: [5.4, 1, -2.6] as [number, number, number] }
    };
    const p = presets[preset];
    camera.position.set(...p.pos);
    if (controlsRef.current) {
      controlsRef.current.target.set(...p.target);
      controlsRef.current.update();
    }
  }, [preset, camera]);

  return <OrbitControls ref={controlsRef} enableDamping maxPolarAngle={Math.PI / 2 - 0.05} />;
};

export const ConstructionScene: React.FC = () => {
  const agents = useSimulationStore((s) => s.agents);
  const isRaining = useSimulationStore((s) => s.isRaining);

  return (
    <Canvas shadows camera={{ position: [9.5, 7.8, 9.5], fov: 42 }}>
      <color attach="background" args={[isRaining ? '#0b1220' : '#0f172a']} />
      <ambientLight intensity={isRaining ? 0.35 : 0.6} />
      <directionalLight
        position={[10, 14, 8]}
        intensity={isRaining ? 0.55 : 1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      <SimulationLoop />
      <CameraController />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[48, 40]} />
        <meshStandardMaterial color="#1e293b" roughness={1} />
      </mesh>
      <Grid args={[28, 24]} cellColor="#334155" sectionColor="#475569" position={[0, 0.005, 0]} />

      <BuildingRoom />
      <SiteProps />
      <DeliveryTruck />

      <RainEffect />

      {(Object.keys(agents) as AgentId[]).map((id) => (
        <WorkerAvatar key={id} agent={agents[id]} />
      ))}
    </Canvas>
  );
};
