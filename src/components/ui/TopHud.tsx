import React from 'react';
import { HardHat, Wallet, Boxes, Layers, ShieldCheck, CloudRain, Truck } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';

export const TopHud: React.FC = () => {
  const { phase, zones, hasRoof, budgetSpent, budgetLimit, bricks, cement, isRaining, conflictsAvoided, truck } =
    useSimulationStore();
  const avgRows = (zones.zona_a.rowCount + zones.zona_b.rowCount) / 2;
  const progress = Math.min(100, Math.round((avgRows / 10) * 80 + (phase >= 2 ? 10 : 0) + (hasRoof ? 10 : 0)));
  const phaseNames = ['', 'Planejamento', 'Fundação', 'Alvenaria A/B', 'Vergas & Laje', 'Inspeção', 'Concluída'];

  return (
    <header className="h-14 shrink-0 px-4 bg-[#111827] border-b border-slate-800 flex items-center justify-between gap-3 z-10 overflow-x-auto">
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
          <HardHat size={18} />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-wide text-slate-100 leading-none">CanteiroMAS v1.2</h1>
          <span className="text-[10px] text-slate-400">6 Agentes · Pool A/B</span>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs shrink-0">
        <div className="flex items-center gap-1.5">
          <Layers size={14} className="text-sky-400" />
          <span className="font-semibold text-slate-100">{phaseNames[phase]}</span>
          <span className="text-slate-400 font-mono">
            (A:{zones.zona_a.rowCount}/10 B:{zones.zona_b.rowCount}/10)
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="w-20 h-2 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500 transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
          <span className="font-mono font-semibold text-amber-400">{progress}%</span>
        </div>

        <div className="flex items-center gap-1">
          <Wallet size={14} className="text-emerald-400" />
          <span className="font-mono text-emerald-300">R$ {budgetSpent.toLocaleString('pt-BR')}</span>
          <span className="text-slate-500">/ {budgetLimit.toLocaleString('pt-BR')}</span>
        </div>

        <div className="flex items-center gap-1">
          <Boxes size={14} className="text-orange-400" />
          <span className="font-mono text-slate-200">{bricks}t · {cement}c</span>
        </div>

        <div className="flex items-center gap-1 text-sky-300" title="Conflitos de zona evitados pelo Mestre">
          <ShieldCheck size={14} />
          <span className="font-mono">{conflictsAvoided}</span>
        </div>

        {truck.status !== 'OFFSITE' && (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px]">
            <Truck size={12} /> {truck.status}
          </div>
        )}

        {isRaining && (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-300 text-[11px]">
            <CloudRain size={12} /> Chuva
          </div>
        )}
      </div>
    </header>
  );
};
