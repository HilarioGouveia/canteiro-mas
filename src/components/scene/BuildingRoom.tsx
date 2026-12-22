import React from 'react';
import { useSimulationStore } from '../../store/useSimulationStore';

export const BuildingRoom: React.FC = () => {
  const { hasFoundation, zones, hasRoof } = useSimulationStore();
  const rowsA = Array.from({ length: zones.zona_a.rowCount }, (_, i) => i);
  const rowsB = Array.from({ length: zones.zona_b.rowCount }, (_, i) => i);

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.4, 3.4]} />
        <meshStandardMaterial color="#334155" opacity={0.45} transparent />
      </mesh>

      {hasFoundation && (
        <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
          <boxGeometry args={[3.3, 0.24, 3.3]} />
          <meshStandardMaterial color="#64748b" roughness={0.9} />
        </mesh>
      )}

      {/* ZONA A: Parede Traseira (Norte) + Esquerda (Oeste) — Pedreiro #1 */}
      {rowsA.map((idx) => {
        const y = 0.34 + idx * 0.21;
        const brickColor = idx % 2 === 0 ? '#c2410c' : '#b45309';
        return (
          <group key={`a-${idx}`} position={[0, y, 0]}>
            <mesh position={[0, 0, -1.5]} castShadow receiveShadow>
              <boxGeometry args={[3.18, 0.19, 0.18]} />
              <meshStandardMaterial color={brickColor} />
            </mesh>
            <mesh position={[-1.5, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.18, 0.19, 3.0]} />
              <meshStandardMaterial color={brickColor} />
            </mesh>
          </group>
        );
      })}

      {/* ZONA B: Parede Frontal (Sul c/ porta) + Direita (Leste c/ janela) — Pedreiro #2 */}
      {rowsB.map((idx) => {
        const y = 0.34 + idx * 0.21;
        const hasDoorGap = idx < 7;
        const hasWindowGap = idx >= 3 && idx <= 6;
        const brickColor = zones.zona_b.hasError
          ? '#dc2626'
          : idx % 2 === 0
          ? '#d97706'
          : '#b45309';

        return (
          <group key={`b-${idx}`} position={[0, y, 0]}>
            {hasWindowGap ? (
              <>
                <mesh position={[1.5, 0, -1.0]} castShadow receiveShadow>
                  <boxGeometry args={[0.18, 0.19, 1.0]} />
                  <meshStandardMaterial color={brickColor} />
                </mesh>
                <mesh position={[1.5, 0, 1.0]} castShadow receiveShadow>
                  <boxGeometry args={[0.18, 0.19, 1.0]} />
                  <meshStandardMaterial color={brickColor} />
                </mesh>
              </>
            ) : (
              <mesh position={[1.5, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.18, 0.19, 3.0]} />
                <meshStandardMaterial color={brickColor} />
              </mesh>
            )}

            {hasDoorGap ? (
              <>
                <mesh position={[-1.0, 0, 1.5]} castShadow receiveShadow>
                  <boxGeometry args={[1.18, 0.19, 0.18]} />
                  <meshStandardMaterial color={brickColor} />
                </mesh>
                <mesh position={[1.0, 0, 1.5]} castShadow receiveShadow>
                  <boxGeometry args={[1.18, 0.19, 0.18]} />
                  <meshStandardMaterial color={brickColor} />
                </mesh>
              </>
            ) : (
              <mesh position={[0, 0, 1.5]} castShadow receiveShadow>
                <boxGeometry args={[3.18, 0.19, 0.18]} />
                <meshStandardMaterial color={brickColor} />
              </mesh>
            )}
          </group>
        );
      })}

      {hasRoof && (
        <mesh position={[0, 2.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.6, 0.22, 3.6]} />
          <meshStandardMaterial color="#475569" roughness={0.85} />
        </mesh>
      )}
    </group>
  );
};
