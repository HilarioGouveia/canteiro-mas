import React, { useState } from 'react';
import { TopHud } from './components/ui/TopHud';
import { SidePanel } from './components/ui/SidePanel';
import { BottomControls } from './components/ui/BottomControls';
import { ConstructionScene } from './components/scene/ConstructionScene';
import { PanelRightClose, PanelRightOpen } from 'lucide-react';

export default function App() {
  const [showPanel, setShowPanel] = useState(true);

  return (
    <div className="w-screen h-screen flex flex-col bg-[#0d1117] overflow-hidden">
      <TopHud />
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        <section className="flex-1 relative min-h-[45vh]">
          <ConstructionScene />

          {/* Botão flutuante para recolher/abrir Log e Kanban */}
          <button
            onClick={() => setShowPanel((prev) => !prev)}
            className="absolute top-3 right-3 z-20 p-2 rounded-lg bg-slate-900/85 border border-slate-700 text-slate-200 hover:bg-slate-800 backdrop-blur-sm text-xs flex items-center gap-1.5"
            title={showPanel ? 'Recolher painel' : 'Abrir painel'}
          >
            {showPanel ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
            <span className="hidden sm:inline">{showPanel ? 'Ocultar Painel' : 'Painel'}</span>
          </button>
        </section>

        {showPanel && <SidePanel />}
      </main>
      <BottomControls />
    </div>
  );
}