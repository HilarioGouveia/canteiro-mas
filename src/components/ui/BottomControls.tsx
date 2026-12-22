import React from 'react';
import { Play, Pause, RotateCcw, Zap, Camera } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { CameraPreset, ChaosType } from '../../types/simulation';

export const BottomControls: React.FC = () => {
  const { isPlaying, speed, cameraPreset, togglePlay, setSpeed, setCameraPreset, injectChaos, reset } =
    useSimulationStore();

  const chaosButtons: { type: ChaosType; label: string }[] = [
    { type: 'RAIN', label: 'Chuva' },
    { type: 'NO_BRICKS', label: 'Falta Tijolo' },
    { type: 'FREIGHT_DELAY', label: 'Atraso Frete' },
    { type: 'PRICE_HIKE', label: 'Alta Preço' },
    { type: 'WRONG_MATERIAL', label: 'Material Errado' },
    { type: 'OUT_OF_PLUMB', label: 'Erro Zona B' }
  ];

  const cameras: { id: CameraPreset; label: string }[] = [
    { id: 'iso', label: 'Iso' },
    { id: 'top', label: 'Topo' },
    { id: 'work', label: 'Obra' },
    { id: 'compras', label: 'Compras' }
  ];

  return (
    <footer className="fixed inset-x-0 bottom-0 z-40 h-14 min-h-14 w-full px-4 bg-[#111827] border-t border-slate-800 flex items-center justify-between gap-3 overflow-x-auto overscroll-x-contain">
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={togglePlay}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
            isPlaying ? 'bg-amber-500 text-slate-950 hover:bg-amber-400' : 'bg-emerald-600 text-white hover:bg-emerald-500'
          }`}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          {isPlaying ? 'Pausar' : 'Play'}
        </button>

        <button
          onClick={reset}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
          title="Reiniciar"
        >
          <RotateCcw size={14} />
        </button>

        <div className="flex items-center bg-slate-900 rounded-lg p-0.5 border border-slate-800">
          {[1, 2, 5].map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`px-2 py-1 rounded text-[11px] font-mono ${
                speed === s ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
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
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <Camera size={13} className="text-slate-400 mr-1" />
        {cameras.map((c) => (
          <button
            key={c.id}
            onClick={() => setCameraPreset(c.id)}
            className={`px-2 py-1 rounded text-[11px] ${
              cameraPreset === c.id ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
    </footer>
  );
};
