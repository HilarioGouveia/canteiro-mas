import React from 'react';
import { Zap } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { ChaosType } from '../../types/simulation';

export const BottomControls: React.FC = () => {
  const { injectChaos } = useSimulationStore();

  const chaosButtons: { type: ChaosType; label: string }[] = [
    { type: 'RAIN', label: 'Chuva' },
    { type: 'NO_BRICKS', label: 'Falta Tijolo' },
    { type: 'FREIGHT_DELAY', label: 'Atraso Frete' },
    { type: 'PRICE_HIKE', label: 'Alta Preço' },
    { type: 'WRONG_MATERIAL', label: 'Material Errado' },
    { type: 'OUT_OF_PLUMB', label: 'Erro Zona B' }
  ];

  return (
    <footer aria-label="Eventos de caos" className="fixed inset-x-0 bottom-0 z-40 h-14 min-h-14 w-full px-3 bg-[#111827] border-t border-slate-800 flex items-center justify-start gap-1.5 overflow-x-auto overscroll-x-contain">
        <span className="text-[11px] text-red-400 font-semibold flex items-center gap-1 mr-1">
          <Zap size={12} /> Caos:
        </span>
        {chaosButtons.map((b) => (
          <button
            key={b.type}
            onClick={() => injectChaos(b.type)}
            className="px-2 py-1 rounded bg-slate-800 hover:bg-red-900/50 border border-slate-700 hover:border-red-500/60 text-[11px] text-slate-200 transition"
          >
            {b.label}
          </button>
        ))}
    </footer>
  );
};
