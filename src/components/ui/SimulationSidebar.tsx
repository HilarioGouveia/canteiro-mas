import React from 'react';
import { Camera, Pause, Play, RotateCcw } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { CameraPreset } from '../../types/simulation';

const cameraOptions: { id: CameraPreset; label: string }[] = [
  { id: 'iso', label: 'Iso' },
  { id: 'top', label: 'Topo' },
  { id: 'work', label: 'Obra' },
  { id: 'compras', label: 'Compras' }
];

const itemClass = 'min-w-[3.5rem] md:min-w-0 md:w-full px-2 py-2 rounded-lg flex flex-col items-center justify-center gap-1 text-[10px] text-slate-300 hover:bg-slate-800 transition';

export const SimulationSidebar: React.FC = () => {
  const isPlaying = useSimulationStore((s) => s.isPlaying);
  const speed = useSimulationStore((s) => s.speed);
  const cameraPreset = useSimulationStore((s) => s.cameraPreset);
  const togglePlay = useSimulationStore((s) => s.togglePlay);
  const setSpeed = useSimulationStore((s) => s.setSpeed);
  const setCameraPreset = useSimulationStore((s) => s.setCameraPreset);
  const reset = useSimulationStore((s) => s.reset);

  return (
    <nav aria-label="Controles da simulação" className="w-full h-14 md:w-16 md:h-full shrink-0 bg-[#111827] border-b md:border-b-0 md:border-r border-slate-800 flex flex-row md:flex-col items-center gap-1 px-2 md:px-1 py-1 overflow-x-auto md:overflow-x-hidden md:overflow-y-auto overscroll-x-contain">
      <div className="flex flex-row md:flex-col items-center gap-1 shrink-0 md:w-full md:pb-2 md:border-b border-slate-800">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pausar simulação' : 'Iniciar simulação'}
          title={isPlaying ? 'Pausar' : 'Play'}
          className={`${itemClass} ${isPlaying ? 'text-amber-300' : 'text-emerald-300'}`}
        >
          {isPlaying ? <Pause size={17} /> : <Play size={17} />}
          <span>{isPlaying ? 'Pausar' : 'Play'}</span>
        </button>
        <button type="button" onClick={reset} aria-label="Reiniciar simulação" title="Reiniciar" className={itemClass}>
          <RotateCcw size={17} />
          <span>Reiniciar</span>
        </button>
      </div>

      <div role="group" aria-label="Velocidade da simulação" className="flex flex-row md:flex-col items-center gap-1 shrink-0 md:w-full md:py-2 md:border-b border-slate-800">
        {[1, 2, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setSpeed(value)}
            aria-pressed={speed === value}
            className={`${itemClass} font-mono ${speed === value ? 'bg-slate-700 text-white' : ''}`}
          >
            <span className="text-xs font-semibold">{value}x</span>
          </button>
        ))}
      </div>

      <div role="group" aria-label="Câmeras" className="flex flex-row md:flex-col items-center gap-1 shrink-0 md:w-full md:py-2">
        {cameraOptions.map((camera) => (
          <button
            key={camera.id}
            type="button"
            onClick={() => setCameraPreset(camera.id)}
            aria-pressed={cameraPreset === camera.id}
            title={`Câmera ${camera.label}`}
            className={`${itemClass} ${cameraPreset === camera.id ? 'bg-sky-600 text-white' : ''}`}
          >
            <Camera size={16} />
            <span>{camera.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};
