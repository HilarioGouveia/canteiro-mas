import { create } from 'zustand';
import {
  AgentId,
  AgentLog,
  AgentState,
  ChaosType,
  KanbanTask,
  SimulationState,
  TruckState,
  ZoneId,
  ZoneState
} from '../types/simulation';

const nowTime = () => new Date().toTimeString().slice(0, 8);

const createInitialZones = (): Record<ZoneId, ZoneState> => ({
  zona_a: { id: 'zona_a', label: 'Zona A (Norte/Oeste)', rowCount: 0, lockedBy: null, hasError: false },
  zona_b: { id: 'zona_b', label: 'Zona B (Sul/Leste)', rowCount: 0, lockedBy: null, hasError: false }
});

const createInitialTruck = (): TruckState => ({
  status: 'OFFSITE',
  position: [-14, 0, -0.5],
  cargo: { bricks: 60, cement: 24 },
  etaSeconds: 0
});

const createInitialAgents = (): Record<AgentId, AgentState> => ({
  engenheiro: {
    id: 'engenheiro',
    name: 'Eng. Roberto',
    role: 'Engenheiro',
    helmetColor: '#f8fafc',
    vestColor: '#0284c7',
    position: [-3.5, 0, -2.8],
    targetPosition: [-3.5, 0, -2.8],
    status: 'INSPECTING',
    bubble: 'Revisando planta 3x3m',
    carrying: null
  },
  mestre: {
    id: 'mestre',
    name: 'Mestre Carlos',
    role: 'Mestre',
    helmetColor: '#2563eb',
    vestColor: '#1d4ed8',
    position: [-2.4, 0, 2.5],
    targetPosition: [-2.4, 0, 2.5],
    status: 'WORKING',
    bubble: 'Gerenciando locks A/B',
    carrying: null
  },
  comprador: {
    id: 'comprador',
    name: 'Ana Silva',
    role: 'Comprador',
    helmetColor: '#16a34a',
    vestColor: '#15803d',
    position: [5.4, 0, -2.2],
    targetPosition: [5.4, 0, -2.2],
    status: 'IDLE',
    bubble: 'Monitorando estoque',
    carrying: null
  },
  pedreiro_1: {
    id: 'pedreiro_1',
    name: 'João (#1)',
    role: 'Pedreiro',
    badge: '#1',
    helmetColor: '#eab308',
    vestColor: '#f97316',
    position: [-1.8, 0, -2.1],
    targetPosition: [-1.8, 0, -2.1],
    status: 'WAITING',
    bubble: 'Aguardando Zona A',
    carrying: null
  },
  pedreiro_2: {
    id: 'pedreiro_2',
    name: 'Marcos (#2)',
    role: 'Pedreiro',
    badge: '#2',
    helmetColor: '#eab308',
    vestColor: '#f97316',
    position: [1.9, 0, 2.0],
    targetPosition: [1.9, 0, 2.0],
    status: 'WAITING',
    bubble: 'Aguardando Zona B',
    carrying: null
  },
  ajudante: {
    id: 'ajudante',
    name: 'Lucas Ajudante',
    role: 'Ajudante',
    helmetColor: '#f97316',
    vestColor: '#84cc16',
    position: [-4.8, 0, 2.0],
    targetPosition: [-4.8, 0, 2.0],
    status: 'IDLE',
    bubble: 'Pronto no depósito',
    carrying: null
  }
});

const createInitialTasks = (): KanbanTask[] => [
  { id: 't1', title: 'Aprovar planta e orçamento base', owner: 'engenheiro', status: 'doing' },
  { id: 't2', title: 'Concretar fundação (baldrame)', owner: 'pedreiro_1', status: 'todo' },
  { id: 't3a', title: 'Alvenaria Zona A (Norte/Oeste)', owner: 'pedreiro_1', zone: 'zona_a', status: 'todo' },
  { id: 't3b', title: 'Alvenaria Zona B (Sul/Leste)', owner: 'pedreiro_2', zone: 'zona_b', status: 'todo' },
  { id: 't4', title: 'Repor estoque via caminhão', owner: 'comprador', status: 'todo' },
  { id: 't5', title: 'Instalar vergas e laje de cobertura', owner: 'pedreiro_1', status: 'todo' },
  { id: 't6', title: 'Inspeção final de prumo e entrega', owner: 'engenheiro', status: 'todo' }
];

let accumulator = 0;

export const useSimulationStore = create<SimulationState>((set, get) => ({
  isPlaying: false,
  speed: 1,
  phase: 1,
  hasFoundation: false,
  hasRoof: false,
  bricks: 64,
  cement: 32,
  budgetSpent: 1200,
  budgetLimit: 12000,
  isRaining: false,
  conflictsAvoided: 0,
  cameraPreset: 'iso',
  zones: createInitialZones(),
  truck: createInitialTruck(),
  agents: createInitialAgents(),
  logs: [
    {
      id: 'l0',
      timestamp: nowTime(),
      agentId: 'engenheiro',
      message: 'CanteiroMAS v1.2 pronto! Pool de 2 pedreiros (Zona A/B) e caminhão de entrega ativos.',
      toolCall: 'aprovar_planta()',
      type: 'info'
    }
  ],
  tasks: createInitialTasks(),

  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setSpeed: (speed) => set({ speed }),
  setCameraPreset: (cameraPreset) => set({ cameraPreset }),

  reset: () => {
    accumulator = 0;
    set({
      isPlaying: false,
      phase: 1,
      hasFoundation: false,
      hasRoof: false,
      bricks: 64,
      cement: 32,
      budgetSpent: 1200,
      budgetLimit: 12000,
      isRaining: false,
      conflictsAvoided: 0,
      zones: createInitialZones(),
      truck: createInitialTruck(),
      agents: createInitialAgents(),
      tasks: createInitialTasks(),
      logs: [
        {
          id: `r-${Date.now()}`,
          timestamp: nowTime(),
          agentId: 'mestre',
          message: 'Simulação reiniciada. Os 6 agentes e o caminhão estão prontos.',
          toolCall: 'reset_canteiro()',
          type: 'info'
        }
      ]
    });
  },

  injectChaos: (type: ChaosType) => {
    const s = get();
    const pushLog = (agentId: AgentId, message: string, toolCall: string, logType: AgentLog['type'] = 'warn'): AgentLog => ({
      id: `c-${Date.now()}-${Math.random()}`,
      timestamp: nowTime(),
      agentId,
      message,
      toolCall,
      type: logType
    });

    if (type === 'RAIN') {
      const nextRain = !s.isRaining;
      set((state) => ({
        isRaining: nextRain,
        logs: [
          pushLog(
            'engenheiro',
            nextRain
              ? 'Chuva repentina! Obra pausada por segurança. Ajudante cobrindo cimento.'
              : 'Chuva cessou. Condições seguras para retomar as Zonas A e B.',
            nextRain ? 'pausar_seguranca()' : 'liberar_obra()',
            nextRain ? 'warn' : 'success'
          ),
          ...state.logs
        ].slice(0, 80),
        agents: {
          ...state.agents,
          engenheiro: {
            ...state.agents.engenheiro,
            status: nextRain ? 'BLOCKED' : 'INSPECTING',
            bubble: nextRain ? 'Pausa por chuva!' : 'Retomando obra'
          },
          pedreiro_1: { ...state.agents.pedreiro_1, status: nextRain ? 'WAITING' : 'WORKING' },
          pedreiro_2: { ...state.agents.pedreiro_2, status: nextRain ? 'WAITING' : 'WORKING' }
        }
      }));
    } else if (type === 'NO_BRICKS') {
      set((state) => ({
        bricks: 0,
        truck: {
          status: 'ARRIVING',
          position: [-13.5, 0, -0.5],
          cargo: { bricks: 60, cement: 24 },
          etaSeconds: 4
        },
        logs: [
          pushLog('mestre', 'Estoque zerado! Pausando Zonas A e B e acionando Comprador.', 'solicitar_compra()', 'error'),
          pushLog('comprador', 'Pedido urgente emitido! Caminhão despachado (+R$ 750).', 'despachar_caminhao()', 'purchase'),
          ...state.logs
        ].slice(0, 80),
        tasks: state.tasks.map((t) =>
          t.id === 't3a' || t.id === 't3b'
            ? { ...t, status: 'blocked' }
            : t.id === 't4'
            ? { ...t, status: 'doing' }
            : t
        ),
        agents: {
          ...state.agents,
          pedreiro_1: { ...state.agents.pedreiro_1, status: 'BLOCKED', bubble: 'Sem tijolos!' },
          pedreiro_2: { ...state.agents.pedreiro_2, status: 'BLOCKED', bubble: 'Sem tijolos!' },
          comprador: { ...state.agents.comprador, status: 'NEGOTIATING', bubble: 'Caminhão a caminho!' }
        }
      }));
    } else if (type === 'FREIGHT_DELAY') {
      set((state) => {
        const nextStatus = state.truck.status === 'OFFSITE' ? 'DELAYED' : 'DELAYED';
        return {
          truck: {
            ...state.truck,
            status: nextStatus,
            etaSeconds: Math.max(state.truck.etaSeconds, 5) + 4
          },
          logs: [
            pushLog('comprador', 'Atraso no frete! Caminhão retido na rodovia. Negociando liberação.', 'negociar_frete()', 'warn'),
            ...state.logs
          ].slice(0, 80),
          agents: {
            ...state.agents,
            comprador: { ...state.agents.comprador, status: 'NEGOTIATING', bubble: 'Frete atrasado!' }
          }
        };
      });
    } else if (type === 'PRICE_HIKE') {
      set((state) => ({
        budgetSpent: state.budgetSpent + 950,
        logs: [
          pushLog('comprador', 'Alta de 40% no preço do tijolo! Solicitando aval ao Engenheiro.', 'solicitar_aprovacao_orcamento()', 'warn'),
          pushLog('engenheiro', 'Acréscimo de R$ 950 aprovado para manter o cronograma.', 'aprovar_orcamento()', 'success'),
          ...state.logs
        ].slice(0, 80),
        agents: {
          ...state.agents,
          engenheiro: { ...state.agents.engenheiro, bubble: 'Orçamento aprovado' },
          comprador: { ...state.agents.comprador, bubble: 'Preço reajustado' }
        }
      }));
    } else if (type === 'WRONG_MATERIAL') {
      set((state) => ({
        bricks: Math.max(0, state.bricks - 16),
        truck: {
          status: 'ARRIVING',
          position: [-13.5, 0, -0.5],
          cargo: { bricks: 60, cement: 24 },
          etaSeconds: 4
        },
        logs: [
          pushLog('ajudante', 'Conferência: lote entregue veio fora da medida!', 'conferir_entrega()', 'error'),
          pushLog('comprador', 'Troca aberta! Novo caminhão despachado sem custo.', 'despachar_caminhao()', 'purchase'),
          ...state.logs
        ].slice(0, 80),
        agents: {
          ...state.agents,
          ajudante: { ...state.agents.ajudante, bubble: 'Bloco errado!' },
          comprador: { ...state.agents.comprador, status: 'NEGOTIATING', bubble: 'Trocando lote...' }
        }
      }));
    } else if (type === 'OUT_OF_PLUMB') {
      set((state) => ({
        zones: {
          ...state.zones,
          zona_b: {
            ...state.zones.zona_b,
            rowCount: Math.max(1, state.zones.zona_b.rowCount - 2),
            hasError: true
          }
        },
        logs: [
          pushLog(
            'engenheiro',
            'Desvio de prumo APENAS na Zona B! Pedreiro #2 deve refazer 2 fiadas. Pedreiro #1 segue normal na Zona A.',
            'inspecionar_zona(zona_b)',
            'error'
          ),
          pushLog('pedreiro_2', 'Recebido. Corrigindo alinhamento da Zona B.', 'nivelar_fiada(zona_b)', 'warn'),
          ...state.logs
        ].slice(0, 80),
        agents: {
          ...state.agents,
          engenheiro: { ...state.agents.engenheiro, status: 'INSPECTING', bubble: 'Erro na Zona B!' },
          pedreiro_2: { ...state.agents.pedreiro_2, status: 'WORKING', bubble: 'Refazendo Zona B!' },
          pedreiro_1: { ...state.agents.pedreiro_1, bubble: 'Zona A aprovada!' }
        }
      }));
    }
  },

  tick: (delta: number) => {
    const s = get();

    // Interpolação suave de posição dos agentes
    const lerpSpeed = Math.min(1, delta * 3.5 * s.speed);
    const updatedAgents = { ...s.agents };
    let moved = false;
    (Object.keys(updatedAgents) as AgentId[]).forEach((id) => {
      const a = updatedAgents[id];
      const dx = a.targetPosition[0] - a.position[0];
      const dz = a.targetPosition[2] - a.position[2];
      if (Math.hypot(dx, dz) > 0.08) {
        updatedAgents[id] = {
          ...a,
          position: [a.position[0] + dx * lerpSpeed, 0, a.position[2] + dz * lerpSpeed]
        };
        moved = true;
      }
    });

    // Movimento suave do caminhão de entrega
    let nextTruck = { ...s.truck };
    let truckMoved = false;
    const tx =
      s.truck.status === 'ARRIVING' || s.truck.status === 'UNLOADING'
        ? -7.6
        : s.truck.status === 'DELAYED'
        ? -10.8
        : s.truck.status === 'DEPARTING'
        ? -16.5
        : -16.5;

    if (s.truck.status !== 'OFFSITE') {
      const dtx = tx - s.truck.position[0];
      if (Math.abs(dtx) > 0.08) {
        const truckSpeed = s.truck.status === 'DELAYED' ? 1.0 : 3.2;
        nextTruck.position = [s.truck.position[0] + Math.sign(dtx) * Math.min(Math.abs(dtx), delta * truckSpeed * s.speed), 0, -0.5];
        truckMoved = true;
      } else if (s.truck.status === 'DEPARTING') {
        nextTruck.status = 'OFFSITE';
        truckMoved = true;
      }
    }

    if (moved || truckMoved) {
      set({
        ...(moved ? { agents: updatedAgents } : {}),
        ...(truckMoved ? { truck: nextTruck } : {})
      });
    }

    if (!s.isPlaying || s.isRaining) return;

    accumulator += delta * s.speed;
    if (accumulator < 1.7) return;
    accumulator = 0;

    // Lógica de ciclo do caminhão de entrega
    if (s.truck.status === 'DELAYED') {
      if (s.truck.etaSeconds <= 1) {
        set((state) => ({
          truck: { ...state.truck, status: 'ARRIVING', etaSeconds: 2 },
          logs: [
            {
              id: `td-${Date.now()}`,
              timestamp: nowTime(),
              agentId: 'comprador',
              message: 'Frete liberado! Caminhão retomou trajeto para o depósito.',
              toolCall: 'negociar_frete()',
              type: 'info'
            } satisfies AgentLog,
            ...state.logs
          ].slice(0, 80)
        }));
      } else {
        set((state) => ({ truck: { ...state.truck, etaSeconds: state.truck.etaSeconds - 1 } }));
      }
    } else if (s.truck.status === 'ARRIVING') {
      if (Math.abs(s.truck.position[0] - -7.6) < 0.3) {
        set((state) => ({
          truck: { ...state.truck, status: 'UNLOADING', etaSeconds: 2 },
          logs: [
            {
              id: `tu-${Date.now()}`,
              timestamp: nowTime(),
              agentId: 'ajudante',
              message: 'Caminhão estacionado! Conferindo carga e descarregando paletes.',
              toolCall: 'conferir_entrega()',
              type: 'info'
            } satisfies AgentLog,
            ...state.logs
          ].slice(0, 80),
          agents: {
            ...state.agents,
            ajudante: {
              ...state.agents.ajudante,
              status: 'WORKING',
              targetPosition: [-6.0, 0, 0.2],
              carrying: 'bricks',
              bubble: 'Descarregando caminhão'
            }
          }
        }));
      }
    } else if (s.truck.status === 'UNLOADING') {
      if (s.truck.etaSeconds <= 1) {
        set((state) => ({
          truck: { ...state.truck, status: 'DEPARTING', etaSeconds: 0 },
          bricks: state.bricks + state.truck.cargo.bricks,
          cement: state.cement + state.truck.cargo.cement,
          budgetSpent: state.budgetSpent + 750,
          logs: [
            {
              id: `tdone-${Date.now()}`,
              timestamp: nowTime(),
              agentId: 'ajudante',
              message: `Descarga concluída: +${state.truck.cargo.bricks} tijolos, +${state.truck.cargo.cement} sacos de cimento. Caminhão saindo.`,
              toolCall: 'conferir_entrega()',
              type: 'success'
            } satisfies AgentLog,
            ...state.logs
          ].slice(0, 80),
          tasks: state.tasks.map((t) =>
            t.id === 't4'
              ? { ...t, status: 'done' }
              : t.id === 't3a' && state.zones.zona_a.rowCount < 10
              ? { ...t, status: 'doing' }
              : t.id === 't3b' && state.zones.zona_b.rowCount < 10
              ? { ...t, status: 'doing' }
              : t
          ),
          agents: {
            ...state.agents,
            comprador: { ...state.agents.comprador, status: 'IDLE', bubble: 'Entrega confirmada!' },
            ajudante: { ...state.agents.ajudante, status: 'MOVING', targetPosition: [-4.8, 0, 2.0], bubble: 'Depósito reposto!' }
          }
        }));
      } else {
        set((state) => ({ truck: { ...state.truck, etaSeconds: state.truck.etaSeconds - 1 } }));
      }
    }

    // Ponto de pedido automático (<= 24 tijolos porque agora são 2 pedreiros consumindo em dobro!)
    const bothDone = s.zones.zona_a.rowCount >= 10 && s.zones.zona_b.rowCount >= 10;
    if (s.bricks <= 24 && s.truck.status === 'OFFSITE' && !bothDone) {
      set((state) => ({
        truck: {
          status: 'ARRIVING',
          position: [-13.5, 0, -0.5],
          cargo: { bricks: 60, cement: 24 },
          etaSeconds: 4
        },
        logs: [
          {
            id: `p-${Date.now()}`,
            timestamp: nowTime(),
            agentId: 'comprador',
            message: 'Estoque baixo (<= 24 tijolos com 2 pedreiros). Despachando caminhão automático!',
            toolCall: 'despachar_caminhao()',
            type: 'purchase'
          } satisfies AgentLog,
          ...state.logs
        ].slice(0, 80),
        tasks: state.tasks.map((t) => (t.id === 't4' ? { ...t, status: 'doing' } : t)),
        agents: {
          ...state.agents,
          comprador: { ...state.agents.comprador, status: 'NEGOTIATING', bubble: 'Caminhão despachado!' }
        }
      }));
    }

    // Fases da obra
    if (s.phase === 1) {
      set((state) => ({
        phase: 2,
        hasFoundation: true,
        cement: Math.max(0, state.cement - 6),
        budgetSpent: state.budgetSpent + 800,
        tasks: state.tasks.map((t) =>
          t.id === 't1' ? { ...t, status: 'done' } : t.id === 't2' ? { ...t, status: 'doing' } : t
        ),
        logs: [
          {
            id: `f1-${Date.now()}`,
            timestamp: nowTime(),
            agentId: 'engenheiro',
            message: 'Planta aprovada. Fundação (baldrame) iniciada.',
            toolCall: 'emitir_ordem_servico()',
            type: 'success'
          } satisfies AgentLog,
          ...state.logs
        ].slice(0, 80),
        agents: {
          ...state.agents,
          engenheiro: { ...state.agents.engenheiro, targetPosition: [-2.8, 0, -2.0], bubble: 'Checando baldrame' },
          pedreiro_1: { ...state.agents.pedreiro_1, status: 'WORKING', targetPosition: [-1.2, 0, -1.8], bubble: 'Concretando base' },
          pedreiro_2: { ...state.agents.pedreiro_2, status: 'WORKING', targetPosition: [1.2, 0, 1.8], bubble: 'Nivelando base' },
          ajudante: { ...state.agents.ajudante, status: 'MOVING', targetPosition: [-1.5, 0, 1.8], carrying: 'cement', bubble: 'Levando cimento' }
        }
      }));
    } else if (s.phase === 2) {
      set((state) => ({
        phase: 3,
        zones: {
          zona_a: { ...state.zones.zona_a, lockedBy: 'pedreiro_1' },
          zona_b: { ...state.zones.zona_b, lockedBy: 'pedreiro_2' }
        },
        tasks: state.tasks.map((t) =>
          t.id === 't2'
            ? { ...t, status: 'done' }
            : t.id === 't3a' || t.id === 't3b'
            ? { ...t, status: 'doing' }
            : t
        ),
        logs: [
          {
            id: `f2-${Date.now()}`,
            timestamp: nowTime(),
            agentId: 'mestre',
            message: 'Fundação pronta! Locks aplicados: Pedreiro #1 -> Zona A | Pedreiro #2 -> Zona B.',
            toolCall: 'alocar_zona(A, B)',
            type: 'info'
          } satisfies AgentLog,
          ...state.logs
        ].slice(0, 80),
        agents: {
          ...state.agents,
          mestre: { ...state.agents.mestre, targetPosition: [-2.5, 0, 1.4], bubble: 'Locks ativos: A & B' }
        }
      }));
    } else if (s.phase === 3) {
      const aDone = s.zones.zona_a.rowCount >= 10;
      const bDone = s.zones.zona_b.rowCount >= 10;

      if (aDone && bDone) {
        set((state) => ({
          phase: 4,
          zones: {
            zona_a: { ...state.zones.zona_a, lockedBy: null, hasError: false },
            zona_b: { ...state.zones.zona_b, lockedBy: null, hasError: false }
          },
          tasks: state.tasks.map((t) =>
            t.id === 't3a' || t.id === 't3b' ? { ...t, status: 'done' } : t.id === 't5' ? { ...t, status: 'doing' } : t
          ),
          logs: [
            {
              id: `f3done-${Date.now()}`,
              timestamp: nowTime(),
              agentId: 'mestre',
              message: 'Zonas A e B concluídas! Locks liberados. Iniciando vergas e laje.',
              toolCall: 'liberar_lock(all)',
              type: 'success'
            } satisfies AgentLog,
            ...state.logs
          ].slice(0, 80)
        }));
        return;
      }

      const activeCount = (aDone ? 0 : 1) + (bDone ? 0 : 1);
      const neededBricks = activeCount * 4;
      if (s.bricks < neededBricks) {
        set((state) => ({
          agents: {
            ...state.agents,
            pedreiro_1: { ...state.agents.pedreiro_1, status: aDone ? 'IDLE' : 'BLOCKED', bubble: aDone ? 'Zona A pronta' : 'Sem tijolos!' },
            pedreiro_2: { ...state.agents.pedreiro_2, status: bDone ? 'IDLE' : 'BLOCKED', bubble: bDone ? 'Zona B pronta' : 'Sem tijolos!' }
          }
        }));
        return;
      }

      const nextA = aDone ? 10 : s.zones.zona_a.rowCount + 1;
      const nextB = bDone ? 10 : s.zones.zona_b.rowCount + 1;

      // Simulação ocasional de tentativa de disputa de zona evitada pelo Mestre
      const conflictHit = !aDone && !bDone && nextA === 4;
      const newLogs: AgentLog[] = [];
      if (conflictHit) {
        newLogs.push({
          id: `lk-${Date.now()}`,
          timestamp: nowTime(),
          agentId: 'mestre',
          message: 'Conflito evitado! Pedreiro #2 tentou acessar Zona A (lockedBy pedreiro_1). Redirecionado para Zona B.',
          toolCall: 'lock_ativo(zona_a)',
          type: 'warn'
        });
      }
      if (!aDone) {
        newLogs.push({
          id: `ra-${Date.now()}`,
          timestamp: nowTime(),
          agentId: 'pedreiro_1',
          message: `Zona A: fiada ${nextA}/10 assentada.`,
          toolCall: 'assentar_tijolo(zona_a)',
          type: 'info'
        });
      }
      if (!bDone) {
        newLogs.push({
          id: `rb-${Date.now()}`,
          timestamp: nowTime(),
          agentId: 'pedreiro_2',
          message: `Zona B: fiada ${nextB}/10 assentada.`,
          toolCall: 'assentar_tijolo(zona_b)',
          type: 'info'
        });
      }

      const aPos: [number, number, number] = nextA % 2 === 0 ? [0, 0, -2.0] : [-2.0, 0, 0];
      const bPos: [number, number, number] = nextB % 2 === 0 ? [0, 0, 2.0] : [2.0, 0, 0];
      const ajuTarget: [number, number, number] =
        s.truck.status === 'UNLOADING'
          ? [-6.0, 0, 0.2]
          : nextA % 2 === 0
          ? [-1.8, 0, -1.2]
          : [1.5, 0, 2.2];

      set((state) => ({
        zones: {
          zona_a: { ...state.zones.zona_a, rowCount: nextA, lockedBy: aDone ? null : 'pedreiro_1' },
          zona_b: { ...state.zones.zona_b, rowCount: nextB, lockedBy: bDone ? null : 'pedreiro_2', hasError: false }
        },
        bricks: Math.max(0, state.bricks - neededBricks),
        cement: Math.max(0, state.cement - activeCount * 2),
        budgetSpent: state.budgetSpent + activeCount * 220,
        conflictsAvoided: state.conflictsAvoided + (conflictHit ? 1 : 0),
        logs: [...newLogs, ...state.logs].slice(0, 80),
        agents: {
          ...state.agents,
          pedreiro_1: {
            ...state.agents.pedreiro_1,
            status: aDone ? 'IDLE' : 'WORKING',
            targetPosition: aPos,
            bubble: aDone ? 'Zona A concluída!' : `Zona A: ${nextA}/10`
          },
          pedreiro_2: {
            ...state.agents.pedreiro_2,
            status: bDone ? 'IDLE' : 'WORKING',
            targetPosition: bPos,
            bubble: bDone ? 'Zona B concluída!' : `Zona B: ${nextB}/10`
          },
          ajudante: {
            ...state.agents.ajudante,
            status: 'MOVING',
            targetPosition: ajuTarget,
            carrying: nextA % 2 === 0 ? 'bricks' : 'cement',
            bubble: nextA % 2 === 0 ? 'Abastecendo Zona A' : 'Abastecendo Zona B'
          }
        }
      }));
    } else if (s.phase === 4) {
      set((state) => ({
        phase: 5,
        hasRoof: true,
        cement: Math.max(0, state.cement - 5),
        budgetSpent: state.budgetSpent + 1800,
        tasks: state.tasks.map((t) =>
          t.id === 't5' ? { ...t, status: 'done' } : t.id === 't6' ? { ...t, status: 'doing' } : t
        ),
        logs: [
          {
            id: `f4-${Date.now()}`,
            timestamp: nowTime(),
            agentId: 'pedreiro_1',
            message: 'Vergas e laje de cobertura instaladas pela dupla de pedreiros!',
            toolCall: 'fechar_laje()',
            type: 'success'
          } satisfies AgentLog,
          ...state.logs
        ].slice(0, 80),
        agents: {
          ...state.agents,
          engenheiro: { ...state.agents.engenheiro, status: 'INSPECTING', targetPosition: [2.8, 0, 2.2], bubble: 'Inspecionando obra' },
          pedreiro_1: { ...state.agents.pedreiro_1, status: 'IDLE', targetPosition: [-1.5, 0, 2.8], bubble: 'Laje concluída' },
          pedreiro_2: { ...state.agents.pedreiro_2, status: 'IDLE', targetPosition: [1.5, 0, 2.8], bubble: 'Laje concluída' },
          ajudante: { ...state.agents.ajudante, status: 'IDLE', carrying: null, targetPosition: [-3.6, 0, 2.8], bubble: 'Limpando área' }
        }
      }));
    } else if (s.phase === 5) {
      set((state) => ({
        phase: 6,
        isPlaying: false,
        tasks: state.tasks.map((t) => ({ ...t, status: 'done' })),
        logs: [
          {
            id: `f5-${Date.now()}`,
            timestamp: nowTime(),
            agentId: 'engenheiro',
            message: `Obra concluída e aprovada! Custo: R$ ${state.budgetSpent.toLocaleString('pt-BR')} | Conflitos evitados: ${state.conflictsAvoided}.`,
            toolCall: 'aprovar_entrega()',
            type: 'success'
          } satisfies AgentLog,
          ...state.logs
        ].slice(0, 80),
        agents: {
          ...state.agents,
          engenheiro: { ...state.agents.engenheiro, status: 'IDLE', bubble: 'Aprovado!' },
          mestre: { ...state.agents.mestre, status: 'IDLE', bubble: 'Entrega finalizada' }
        }
      }));
    }
  }
}));
