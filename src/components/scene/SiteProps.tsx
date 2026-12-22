import React from 'react';
import { Html } from '@react-three/drei';
import { useSimulationStore } from '../../store/useSimulationStore';

export const SiteProps: React.FC = () => {
  const { bricks, cement, truck } = useSimulationStore();
  const brickHeight = Math.max(0.1, (bricks / 64) * 1.1);
  const cementHeight = Math.max(0.08, (cement / 32) * 0.7);

  return (
    <group>
      {/* Depósito de Materiais */}
      <group position={[-5.2, 0, 2.0]}>
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[2.2, 0.08, 1.8]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
        {bricks > 0 && (
          <mesh position={[-0.5, brickHeight / 2 + 0.08, 0]} castShadow>
            <boxGeometry args={[0.9, brickHeight, 1.2]} />
            <meshStandardMaterial color="#c2410c" />
          </mesh>
        )}
        {cement > 0 && (
          <mesh position={[0.55, cementHeight / 2 + 0.08, 0]} castShadow>
            <boxGeometry args={[0.7, cementHeight, 0.9]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
        )}
        <Html position={[0, 1.65, 0]} center distanceFactor={14}>
          <div className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-[10px] text-slate-200 whitespace-nowrap">
            Depósito · Tij.: {bricks} | Cim.: {cement}
            {truck.status !== 'OFFSITE' && (
              <span className="ml-1 text-emerald-400 font-bold">({truck.status})</span>
            )}
          </div>
        </Html>
      </group>

      {/* Estação do Comprador */}
      <group position={[5.4, 0, -2.8]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.6, 0.9, 0.85]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0, 1.15, -0.1]} castShadow>
          <boxGeometry args={[0.7, 0.42, 0.06]} />
          <meshStandardMaterial color="#0f172a" emissive="#16a34a" emissiveIntensity={0.35} />
        </mesh>
        <Html position={[0, 1.8, 0]} center distanceFactor={14}>
          <div className="px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-600 text-[10px] text-emerald-200 whitespace-nowrap">
            Estação de Compras
          </div>
        </Html>
      </group>
    </group>
  );
};
