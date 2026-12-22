import React, { useState } from 'react';
import { Terminal, KanbanSquare, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';

type SidePanelProps = {
  isOpen: boolean;
  onToggle: () => void;
};

export const SidePanel: React.FC<SidePanelProps> = ({ isOpen, onToggle }) => {
  const [tab, setTab] = useState<'log' | 'kanban'>('log');
  const { logs, tasks, agents, zones } = useSimulationStore();

  const logColor = (type: string) => {
    if (type === 'error') return 'border-red-500/60 bg-red-950/30';
    if (type === 'warn') return 'border-amber-500/60 bg-amber-950/30';
    if (type === 'success') return 'border-emerald-500/60 bg-emerald-950/30';
    if (type === 'purchase') return 'border-green-500/60 bg-green-950/30';
    return 'border-slate-700 bg-slate-900/60';
  };

  const statusBadge = (status: string) => {
    if (status === 'done') return 'bg-emerald-500/20 text-emerald-300';
    if (status === 'doing') return 'bg-amber-500/20 text-amber-300';
    if (status === 'blocked') return 'bg-red-500/20 text-red-300';
    return 'bg-slate-700/60 text-slate-300';
  };

  return (
    <aside className={`${isOpen ? 'w-full h-56 md:h-auto md:w-80 lg:w-96 border-t md:border-t-0 md:border-l' : 'absolute top-2 right-2 z-50'} min-h-0 bg-[#111827] border-slate-800 flex flex-col overflow-hidden shrink-0`}>
      <div className="flex justify-end px-2 py-1 border-b border-slate-800">
        <button
          type="button"
          onClick={onToggle}
          className="px-2 py-1 rounded-md border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs flex items-center gap-1.5"
          title={isOpen ? 'Fechar painel lateral' : 'Abrir painel lateral'}
          aria-label={isOpen ? 'Fechar painel lateral' : 'Abrir painel lateral'}
          aria-expanded={isOpen}
        >
          {isOpen ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
          <span className="hidden sm:inline">{isOpen ? 'Fechar Painel' : 'Abrir Painel'}</span>
        </button>
      </div>
      {isOpen && <>
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setTab('log')}
          className={`flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition ${
            tab === 'log' ? 'border-amber-500 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Terminal size={14} /> Log de Agentes
        </button>
        <button
          onClick={() => setTab('kanban')}
          className={`flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition ${
            tab === 'kanban' ? 'border-amber-500 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <KanbanSquare size={14} /> Kanban
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {tab === 'log' ? (
          logs.map((log) => (
            <div key={log.id} className={`p-2.5 rounded border-l-2 text-xs ${logColor(log.type)}`}>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-slate-100">
                  {agents[log.agentId]?.role}
                  {agents[log.agentId]?.badge ? ` ${agents[log.agentId].badge}` : ''}
                </span>
                <span className="font-mono text-[10px] text-slate-400">{log.timestamp}</span>
              </div>
              <p className="text-slate-300 leading-snug">{log.message}</p>
              {log.toolCall && (
                <code className="inline-block mt-1 px-1.5 py-0.5 rounded bg-slate-950 text-[10px] text-sky-400">
                  {log.toolCall}
                </code>
              )}
            </div>
          ))
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 mb-2">
              {(['zona_a', 'zona_b'] as const).map((zid) => (
                <div key={zid} className="p-2 rounded bg-slate-900 border border-slate-800 text-[11px]">
                  <div className="font-semibold text-slate-200">{zones[zid].label}</div>
                  <div className="text-amber-400 font-mono">{zones[zid].rowCount}/10 fiadas</div>
                  <div className="text-[10px] text-slate-400">
                    Lock: {zones[zid].lockedBy ?? 'livre'}
                  </div>
                </div>
              ))}
            </div>
            {tasks.map((task) => (
              <div key={task.id} className="p-2.5 rounded bg-slate-900 border border-slate-800 text-xs">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-medium text-slate-100">{task.title}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase ${statusBadge(task.status)}`}>
                    {task.status}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">
                  Resp.: {agents[task.owner]?.role}
                  {agents[task.owner]?.badge ? ` ${agents[task.owner].badge}` : ''}
                </span>
              </div>
            ))}
          </>
        )}
      </div>
      </>}
    </aside>
  );
};
