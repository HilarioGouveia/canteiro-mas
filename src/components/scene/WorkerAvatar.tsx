import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AgentState } from '../../types/simulation';

interface Props {
  agent: AgentState;
}

export const WorkerAvatar: React.FC<Props> = ({ agent }) => {
  const groupRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const headRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (!groupRef.current) return;

    groupRef.current.position.set(agent.position[0], 0, agent.position[2]);

    const dx = agent.targetPosition[0] - agent.position[0];
    const dz = agent.targetPosition[2] - agent.position[2];
    const isMoving = Math.hypot(dx, dz) > 0.12;

    if (isMoving) {
      groupRef.current.rotation.y = Math.atan2(dx, dz);
    }

    const walk = isMoving ? Math.sin(t * 9) * 0.55 : 0;
    const work = agent.status === 'WORKING' ? Math.sin(t * 10) * 0.6 : 0;
    const negotiate = agent.status === 'NEGOTIATING' ? Math.sin(t * 14) * 0.18 : 0;

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = walk;
      rightLegRef.current.rotation.x = -walk;
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (agent.carrying) {
        leftArmRef.current.rotation.x = -1.1;
        rightArmRef.current.rotation.x = -1.1;
      } else if (agent.status === 'WORKING') {
        leftArmRef.current.rotation.x = -0.35;
        rightArmRef.current.rotation.x = -0.9 + work;
      } else if (agent.status === 'NEGOTIATING') {
        leftArmRef.current.rotation.x = -0.85 + negotiate;
        rightArmRef.current.rotation.x = -0.85 - negotiate;
      } else {
        leftArmRef.current.rotation.x = -walk * 0.8;
        rightArmRef.current.rotation.x = walk * 0.8;
      }
    }

    if (headRef.current) {
      headRef.current.rotation.y = agent.status === 'INSPECTING' ? Math.sin(t * 2.2) * 0.5 : 0;
    }
  });

  const statusColor =
    agent.status === 'BLOCKED'
      ? 'border-red-500 bg-red-950/90 text-red-200'
      : agent.status === 'NEGOTIATING'
      ? 'border-emerald-500 bg-emerald-950/90 text-emerald-200'
      : agent.status === 'WORKING'
      ? 'border-amber-400 bg-slate-900/90 text-amber-200'
      : 'border-slate-600 bg-slate-900/85 text-slate-200';

  return (
    <group ref={groupRef}>
      <Html position={[0, 2.25, 0]} center distanceFactor={12}>
        <div className={`px-2 py-0.5 rounded-full border text-[10px] font-medium whitespace-nowrap shadow-lg backdrop-blur-sm ${statusColor}`}>
          <span className="font-bold mr-1">
            {agent.role}
            {agent.badge ? ` ${agent.badge}` : ''}:
          </span>
          {agent.bubble}
        </div>
      </Html>

      <mesh ref={leftLegRef} position={[-0.14, 0.35, 0]} castShadow>
        <boxGeometry args={[0.18, 0.65, 0.2]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh ref={rightLegRef} position={[0.14, 0.35, 0]} castShadow>
        <boxGeometry args={[0.18, 0.65, 0.2]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      <mesh position={[0, 1.0, 0]} castShadow>
        <boxGeometry args={[0.5, 0.68, 0.28]} />
        <meshStandardMaterial color={agent.vestColor} />
      </mesh>
      <mesh position={[0, 0.9, 0.145]}>
        <boxGeometry args={[0.51, 0.08, 0.02]} />
        <meshStandardMaterial color="#e2e8f0" emissive="#94a3b8" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 1.12, 0.145]}>
        <boxGeometry args={[0.51, 0.06, 0.02]} />
        <meshStandardMaterial color="#e2e8f0" emissive="#94a3b8" emissiveIntensity={0.4} />
      </mesh>

      <mesh ref={leftArmRef} position={[-0.36, 1.05, 0]} castShadow>
        <boxGeometry args={[0.15, 0.56, 0.16]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh ref={rightArmRef} position={[0.36, 1.05, 0]} castShadow>
        <boxGeometry args={[0.15, 0.56, 0.16]} />
        <meshStandardMaterial color="#334155" />
      </mesh>

      {agent.carrying === 'bricks' && (
        <mesh position={[0, 1.02, 0.42]} castShadow>
          <boxGeometry args={[0.42, 0.22, 0.26]} />
          <meshStandardMaterial color="#b45309" />
        </mesh>
      )}
      {agent.carrying === 'cement' && (
        <mesh position={[0, 1.02, 0.42]} castShadow>
          <boxGeometry args={[0.4, 0.28, 0.2]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
      )}

      {agent.id === 'engenheiro' && (
        <mesh position={[0.32, 0.95, 0.28]} rotation={[-0.5, 0, 0]}>
          <boxGeometry args={[0.24, 0.3, 0.03]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
      )}

      <group ref={headRef} position={[0, 1.54, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.34, 0.34, 0.34]} />
          <meshStandardMaterial color="#eab676" />
        </mesh>
        <mesh position={[-0.08, 0.03, 0.175]}>
          <boxGeometry args={[0.05, 0.05, 0.02]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.08, 0.03, 0.175]}>
          <boxGeometry args={[0.05, 0.05, 0.02]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 0.14, 0]} castShadow>
          <sphereGeometry args={[0.21, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={agent.helmetColor} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.14, 0.16]} castShadow>
          <boxGeometry args={[0.36, 0.04, 0.18]} />
          <meshStandardMaterial color={agent.helmetColor} />
        </mesh>
      </group>
    </group>
  );
};
