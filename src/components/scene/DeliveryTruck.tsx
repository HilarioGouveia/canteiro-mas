import React from 'react';
import { Html } from '@react-three/drei';
import { useSimulationStore } from '../../store/useSimulationStore';

export const DeliveryTruck: React.FC = () => {
  const truck = useSimulationStore((s) => s.truck);
  if (truck.status === 'OFFSITE') return null;

  const badgeStyle =
    truck.status === 'DELAYED'
      ? 'bg-red-950/90 border-red-500 text-red-200'
      : truck.status === 'UNLOADING'
      ? 'bg-amber-950/90 border-amber-400 text-amber-200'
      : 'bg-emerald-950/90 border-emerald-500 text-emerald-200';

  const statusText =
    truck.status === 'ARRIVING'
      ? 'Chegando...'
      : truck.status === 'UNLOADING'
      ? 'Descarregando'
      : truck.status === 'DELAYED'
      ? `Atrasado (${truck.etaSeconds}s)`
      : 'Saindo...';

  return (
    <group position={truck.position}>
      <Html position={[0, 2.4, 0]} center distanceFactor={14}>
        <div className={`px-2 py-0.5 rounded border text-[10px] font-semibold whitespace-nowrap shadow ${badgeStyle}`}>
          Caminhão · {statusText}
        </div>
      </Html>

      {/* Chassi */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[3.4, 0.22, 1.45]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>

      {/* Cabine (Frente voltada para +X) */}
      <mesh position={[1.15, 1.05, 0]} castShadow>
        <boxGeometry args={[1.05, 1.05, 1.4]} />
        <meshStandardMaterial color="#0284c7" />
      </mesh>
      {/* Para-brisa */}
      <mesh position={[1.68, 1.18, 0]}>
        <boxGeometry args={[0.04, 0.5, 1.18]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.6} />
      </mesh>
      {/* Faróis */}
      <mesh position={[1.69, 0.72, -0.46]}>
        <boxGeometry args={[0.04, 0.14, 0.22]} />
        <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[1.69, 0.72, 0.46]}>
        <boxGeometry args={[0.04, 0.14, 0.22]} />
        <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.2} />
      </mesh>

      {/* Carroceria de madeira aberta */}
      <mesh position={[-0.58, 0.78, 0]} castShadow>
        <boxGeometry args={[2.2, 0.45, 1.48]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>

      {/* Carga visível enquanto não saiu */}
      {(truck.status === 'ARRIVING' || truck.status === 'UNLOADING' || truck.status === 'DELAYED') && (
        <>
          <mesh position={[-0.95, 1.22, 0]} castShadow>
            <boxGeometry args={[0.95, 0.55, 1.1]} />
            <meshStandardMaterial color="#c2410c" />
          </mesh>
          <mesh position={[0.0, 1.15, 0]} castShadow>
            <boxGeometry args={[0.7, 0.42, 0.95]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
        </>
      )}

      {/* Rodas */}
      {[
        [-1.05, 0.28, -0.74],
        [-1.05, 0.28, 0.74],
        [1.1, 0.28, -0.74],
        [1.1, 0.28, 0.74]
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 0.2, 16]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      ))}
    </group>
  );
};
