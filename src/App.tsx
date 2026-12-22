import React from 'react';
import { TopHud } from './components/ui/TopHud';
import { SidePanel } from './components/ui/SidePanel';
import { BottomControls } from './components/ui/BottomControls';
import { ConstructionScene } from './components/scene/ConstructionScene';

export default function App() {
  return (
    <div className="w-screen h-screen flex flex-col bg-[#0d1117] overflow-hidden">
      <TopHud />
      <main className="flex-1 flex overflow-hidden">
        <section className="flex-1 relative">
          <ConstructionScene />
        </section>
        <SidePanel />
      </main>
      <BottomControls />
    </div>
  );
}
