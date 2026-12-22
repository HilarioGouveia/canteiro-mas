import React, { useState } from 'react';
import { TopHud } from './components/ui/TopHud';
import { SidePanel } from './components/ui/SidePanel';
import { BottomControls } from './components/ui/BottomControls';
import { SimulationSidebar } from './components/ui/SimulationSidebar';
import { ConstructionScene } from './components/scene/ConstructionScene';

export default function App() {
  const [showPanel, setShowPanel] = useState(true);

  return (
    <div className="w-screen h-screen h-[100dvh] min-h-0 flex flex-col bg-[#0d1117] overflow-hidden">
      <TopHud />
      <main className="flex-1 min-h-0 min-w-0 pb-14 flex flex-col md:flex-row overflow-hidden relative">
        <SimulationSidebar />
        <section className="flex-1 min-h-0 min-w-0 relative">
          <ConstructionScene />
        </section>

        <SidePanel isOpen={showPanel} onToggle={() => setShowPanel((open) => !open)} />
      </main>
      <BottomControls />
    </div>
  );
}
