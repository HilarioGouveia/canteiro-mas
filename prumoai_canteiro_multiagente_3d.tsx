import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Terminal,
  Kanban,
  CloudRain,
  PackageX,
  Truck,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Camera,
  Box,
  DollarSign,
  HardHat,
  Clock,
  Activity,
  X
} from 'lucide-react';

// ============================================================================
// CONFIGURAÇÕES E DADOS ESTÁTICOS DOS AGENTES E FASES
// ============================================================================

const AGENTS_CONFIG = {
  engenheiro: {
    id: 'engenheiro',
    name: 'Engenheiro',
    role: 'Supervisor',
    helmetHex: '#f8fafc',
    badgeClass: 'bg-slate-100 text-slate-900 border-slate-300',
    dotClass: 'bg-slate-100',
    bodyHex: '#334155',
    homePos: [2.8, 0, 2.8],
  },
  mestre: {
    id: 'mestre',
    name: 'Mestre de Obras',
    role: 'Orquestrador',
    helmetHex: '#3b82f6',
    badgeClass: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    dotClass: 'bg-blue-500',
    bodyHex: '#1e3a8a',
    homePos: [-2.8, 0, 2.4],
  },
  comprador: {
    id: 'comprador',
    name: 'Comprador',
    role: 'Suprimentos',
    helmetHex: '#10b981',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    dotClass: 'bg-emerald-500',
    bodyHex: '#065f46',
    homePos: [4.8, 0, -2.0],
  },
  pedreiro: {
    id: 'pedreiro',
    name: 'Pedreiro',
    role: 'Executor',
    helmetHex: '#facc15',
    badgeClass: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
    dotClass: 'bg-yellow-400',
    bodyHex: '#713f12',
    homePos: [0.0, 0, 2.1],
  },
  ajudante: {
    id: 'ajudante',
    name: 'Ajudante',
    role: 'Logística',
    helmetHex: '#f97316',
    badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
    dotClass: 'bg-orange-500',
    bodyHex: '#7c2d12',
    homePos: [-4.0, 0, -1.5],
  },
};

const PHASES = [
  { id: 1, name: 'Planejamento', label: 'Fase 1 · Planejamento e Marcação' },
  { id: 2, name: 'Fundação', label: 'Fase 2 · Fundação (Baldrame)' },
  { id: 3, name: 'Alvenaria', label: 'Fase 3 · Alvenaria (10 Fiadas)' },
  { id: 4, name: 'Vergas e Laje', label: 'Fase 4 · Vergas e Laje' },
  { id: 5, name: 'Inspeção Final', label: 'Fase 5 · Inspeção Final' },
  { id: 6, name: 'Conclusão', label: 'Fase 6 · Obra Concluída' },
];

const INITIAL_TASKS = [
  { id: 't1', title: 'Demarcar gabarito 3x3m', owner: 'engenheiro', status: 'in_progress' },
  { id: 't2', title: 'Validar orçamento inicial', owner: 'comprador', status: 'todo' },
  { id: 't3', title: 'Executar fundação (baldrame)', owner: 'pedreiro', status: 'todo' },
  { id: 't4', title: 'Suprir depósito de materiais', owner: 'ajudante', status: 'todo' },
  { id: 't5', title: 'Levantar 10 fiadas de tijolo', owner: 'pedreiro', status: 'todo' },
  { id: 't6', title: 'Repor estoque (< 30%)', owner: 'comprador', status: 'todo' },
  { id: 't7', title: 'Instalar vergas e laje', owner: 'pedreiro', status: 'todo' },
  { id: 't8', title: 'Inspeção final de qualidade', owner: 'engenheiro', status: 'todo' },
];

const CAMERA_PRESETS = {
  iso: { label: 'Isométrica', theta: 0.72, phi: 0.92, radius: 13.5, target: [0, 1.0, 0] },
  top: { label: 'Topo', theta: 0.01, phi: 0.25, radius: 15.0, target: [0, 0.2, 0] },
  work: { label: 'Foco Obra', theta: 0.35, phi: 1.08, radius: 7.8, target: [0, 1.1, 0] },
  buy: { label: 'Foco Compras', theta: -0.55, phi: 1.05, radius: 8.5, target: [4.2, 0.8, -2.2] },
};

const BUDGET_LIMIT = 15000;
const MAX_BRICKS = 100;
const MAX_CEMENT = 40;

const formatBRL = (val) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(val);

const getInitialSimState = () => ({
  phase: 1,
  phaseProgress: 0,
  bricksRow: 0, // 0..10
  hasFoundation: false,
  hasLintelsAndRoof: false,
  hasLayout: true,
  stock: { bricks: 85, cement: 32 },
  budget: { spent: 1850, limit: BUDGET_LIMIT },
  brickUnitPrice: 22,
  elapsedTicks: 0,
  reworkCount: 0,
  deliveryCount: 0,
  pendingOrder: false,
  pendingOrderTicks: 0,
  rainActive: false,
  rainTicks: 0,
  chaosBanner: null,
  agents: {
    engenheiro: { pos: [...AGENTS_CONFIG.engenheiro.homePos], target: [...AGENTS_CONFIG.engenheiro.homePos], status: 'INSPECTING', speech: 'Marcando gabarito...' },
    mestre: { pos: [...AGENTS_CONFIG.mestre.homePos], target: [...AGENTS_CONFIG.mestre.homePos], status: 'WORKING', speech: 'Gerando plano' },
    comprador: { pos: [...AGENTS_CONFIG.comprador.homePos], target: [...AGENTS_CONFIG.comprador.homePos], status: 'WORKING', speech: 'Validando verba' },
    pedreiro: { pos: [...AGENTS_CONFIG.pedreiro.homePos], target: [...AGENTS_CONFIG.pedreiro.homePos], status: 'WAITING', speech: 'Aguardando base' },
    ajudante: { pos: [...AGENTS_CONFIG.ajudante.homePos], target: [...AGENTS_CONFIG.ajudante.homePos], status: 'IDLE', speech: 'Pronto p/ carga' },
  },
  tasks: INITIAL_TASKS.map((t) => ({ ...t })),
  logs: [
    {
      id: 'init-1',
      time: '00:00',
      agent: 'engenheiro',
      to: 'mestre',
      tool: 'aprovar_planta()',
      message: 'Planta do cômodo 3x3m aprovada. Iniciando demarcação do gabarito.',
    },
    {
      id: 'init-2',
      time: '00:01',
      agent: 'comprador',
      to: 'mestre',
      tool: 'verificar_orcamento()',
      message: 'Orçamento base de R$ 15.000 liberado. Estoque inicial: 85 tijolos, 32 cimentos.',
    },
  ],
  completed: false,
});

// Helper para formatar timestamp da simulação
const formatSimTime = (ticks) => {
  const totalSec = ticks * 2;
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${mins}:${secs}`;
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export default function App() {
  const [sim, setSim] = useState(getInitialSimState);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [activeTab, setActiveTab] = useState('logs'); // 'logs' | 'kanban'
  const [cameraPreset, setCameraPreset] = useState('iso');
  const [threeReady, setThreeReady] = useState(false);
  const [labelsPos, setLabelsPos] = useState({});
  const [showSummary, setShowSummary] = useState(false);

  const simRef = useRef(sim);
  simRef.current = sim;

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const logsEndRef = useRef(null);

  // Ref para câmera orbital suave
  const camControlRef = useRef({
    theta: CAMERA_PRESETS.iso.theta,
    phi: CAMERA_PRESETS.iso.phi,
    radius: CAMERA_PRESETS.iso.radius,
    target: [...CAMERA_PRESETS.iso.target],
    goalTheta: CAMERA_PRESETS.iso.theta,
    goalPhi: CAMERA_PRESETS.iso.phi,
    goalRadius: CAMERA_PRESETS.iso.radius,
    goalTarget: [...CAMERA_PRESETS.iso.target],
    isDragging: false,
    lastX: 0,
    lastY: 0,
  });

  // Carrega Three.js via CDN caso window.THREE ainda não exista
  useEffect(() => {
    if (window.THREE) {
      setThreeReady(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    script.async = true;
    script.onload = () => setThreeReady(true);
    document.head.appendChild(script);
    return () => {
      // Não remove script para evitar recarregar em hot-reload
    };
  }, []);

  // Auto-scroll do log de comunicação
  useEffect(() => {
    if (activeTab === 'logs' && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [sim.logs, activeTab]);

  // Exibe modal de resumo ao concluir a Fase 6
  useEffect(() => {
    if (sim.completed) {
      setShowSummary(true);
    }
  }, [sim.completed]);

  const addLog = useCallback((state, agent, to, tool, message) => {
    const newLog = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      time: formatSimTime(state.elapsedTicks),
      agent,
      to,
      tool,
      message,
    };
    return [...state.logs.slice(-60), newLog];
  }, []);

  // ============================================================================
  // LOOP DE SIMULAÇÃO (FSM CLIENT-SIDE)
  // ============================================================================
  useEffect(() => {
    if (!isPlaying || sim.completed) return;

    const intervalMs = Math.max(250, 1100 / speed);

    const timer = setInterval(() => {
      setSim((prev) => {
        if (prev.completed) return prev;

        const next = {
          ...prev,
          elapsedTicks: prev.elapsedTicks + 1,
          stock: { ...prev.stock },
          budget: { ...prev.budget },
          agents: {
            engenheiro: { ...prev.agents.engenheiro },
            mestre: { ...prev.agents.mestre },
            comprador: { ...prev.agents.comprador },
            pedreiro: { ...prev.agents.pedreiro },
            ajudante: { ...prev.agents.ajudante },
          },
          tasks: prev.tasks.map((t) => ({ ...t })),
          logs: prev.logs,
        };

        const setTaskStatus = (id, status) => {
          const found = next.tasks.find((t) => t.id === id);
          if (found) found.status = status;
        };

        // Tratamento de chuva repentina (pausa de segurança)
        if (next.rainActive) {
          next.rainTicks -= 1;
          next.agents.engenheiro.status = 'BLOCKED';
          next.agents.engenheiro.speech = 'Obra pausada (chuva)';
          next.agents.pedreiro.status = 'WAITING';
          next.agents.pedreiro.speech = 'Aguardando estiagem';
          next.agents.ajudante.target = [-5.0, 0, -2.0];
          next.agents.ajudante.status = 'WORKING';
          next.agents.ajudante.speech = 'Cobrindo materiais';

          if (next.rainTicks <= 0) {
            next.rainActive = false;
            next.chaosBanner = null;
            next.agents.engenheiro.status = 'INSPECTING';
            next.agents.engenheiro.speech = 'Chuva passou!';
            next.logs = addLog(next, 'engenheiro', 'todos', 'liberar_obra()', 'Tempo estabilizado. Retomando atividades no canteiro.');
          }
          return next;
        }

        // Processamento assíncrono de pedido em trânsito (Comprador)
        if (next.pendingOrder) {
          next.pendingOrderTicks -= 1;
          next.agents.comprador.status = 'NEGOTIATING';
          next.agents.comprador.speech = `Entrega em ${next.pendingOrderTicks}t`;
          if (next.pendingOrderTicks <= 0) {
            next.pendingOrder = false;
            next.stock.bricks = Math.min(MAX_BRICKS, next.stock.bricks + 65);
            next.stock.cement = Math.min(MAX_CEMENT, next.stock.cement + 22);
            next.deliveryCount += 1;
            next.chaosBanner = null;
            next.agents.comprador.status = 'WORKING';
            next.agents.comprador.speech = 'Carga entregue!';
            next.agents.ajudante.target = [-4.8, 0, -2.2];
            next.agents.ajudante.speech = 'Conferindo carga';
            setTaskStatus('t6', 'done');
            next.logs = addLog(next, 'comprador', 'ajudante', 'confirmar_entrega()', 'Entrega recebida no depósito: +65 tijolos e +22 sacos de cimento.');
          }
        }

        // Disparo automático de reposição pelo Comprador se estoque < 30%
        if (!next.pendingOrder && (next.stock.bricks < 30 || next.stock.cement < 12) && next.phase <= 4) {
          const orderCost = Math.round(65 * next.brickUnitPrice + 420);
          next.pendingOrder = true;
          next.pendingOrderTicks = 4;
          next.budget.spent += orderCost;
          setTaskStatus('t6', 'in_progress');
          next.agents.comprador.target = [4.8, 0, -2.0];
          next.agents.comprador.status = 'NEGOTIATING';
          next.agents.comprador.speech = 'Cotando fornecedor...';
          next.logs = addLog(
            next,
            'mestre',
            'comprador',
            'solicitar_compra()',
            `Estoque baixo (${next.stock.bricks} tijolos / ${next.stock.cement} cimentos). Solicitada reposição.`
          );
          next.logs = addLog(
            next,
            'comprador',
            'mestre',
            'emitir_pedido_compra()',
            `Pedido emitido por ${formatBRL(orderCost)}. Previsão de descarga em 4 ciclos.`
          );
        }

        // MÁQUINA DE ESTADOS POR FASE
        if (next.phase === 1) {
          next.phaseProgress += 34;
          next.agents.engenheiro.target = [2.2, 0, 2.2];
          next.agents.engenheiro.speech = 'Conferindo esquadro';
          next.agents.mestre.target = [-2.4, 0, 2.0];
          next.agents.mestre.speech = 'Distribuindo tarefas';
          if (next.phaseProgress >= 100) {
            next.phase = 2;
            next.phaseProgress = 0;
            setTaskStatus('t1', 'done');
            setTaskStatus('t2', 'done');
            setTaskStatus('t3', 'in_progress');
            setTaskStatus('t4', 'in_progress');
            next.logs = addLog(next, 'engenheiro', 'mestre', 'emitir_ordem_servico()', 'Gabarito 3x3m conferido. Fase 2 (Fundação) liberada.');
          }
        } else if (next.phase === 2) {
          next.phaseProgress += 35;
          next.agents.ajudante.target = next.phaseProgress % 70 < 35 ? [-4.8, 0, -2.2] : [-1.2, 0, 1.8];
          next.agents.ajudante.status = 'MOVING';
          next.agents.ajudante.speech = 'Levando cimento';
          next.agents.pedreiro.target = [0, 0, 2.0];
          next.agents.pedreiro.status = 'WORKING';
          next.agents.pedreiro.speech = 'Concretando baldrame';
          next.stock.cement = Math.max(0, next.stock.cement - 2);
          if (next.phaseProgress >= 100) {
            next.hasFoundation = true;
            next.phase = 3;
            next.phaseProgress = 0;
            next.budget.spent += 1200;
            setTaskStatus('t3', 'done');
            setTaskStatus('t5', 'in_progress');
            next.logs = addLog(next, 'pedreiro', 'engenheiro', 'concluir_baldrame()', 'Fundação (baldrame) concretada e nivelada.');
            next.logs = addLog(next, 'mestre', 'pedreiro', 'alocar_tarefa()', 'Iniciando Fase 3: levantamento das 10 fiadas de alvenaria.');
          }
        } else if (next.phase === 3) {
          if (next.stock.bricks <= 0) {
            next.agents.pedreiro.status = 'BLOCKED';
            next.agents.pedreiro.speech = 'Sem tijolos!';
            next.agents.mestre.status = 'BLOCKED';
            next.agents.mestre.speech = 'Aguardando carga';
            setTaskStatus('t5', 'blocked');
          } else {
            setTaskStatus('t5', 'in_progress');
            next.bricksRow = Math.min(10, next.bricksRow + 1);
            next.stock.bricks = Math.max(0, next.stock.bricks - 12);
            next.stock.cement = Math.max(0, next.stock.cement - 2);
            next.phaseProgress = next.bricksRow * 10;

            // Movimentação dinâmica do Pedreiro ao redor das paredes
            const angle = (next.bricksRow / 10) * Math.PI * 2;
            next.agents.pedreiro.target = [Math.cos(angle) * 2.15, 0, Math.sin(angle) * 2.15];
            next.agents.pedreiro.status = 'WORKING';
            next.agents.pedreiro.speech = `Fiada ${next.bricksRow}/10`;

            // Ajudante vai e volta do depósito
            const goingToDepot = next.bricksRow % 2 === 0;
            next.agents.ajudante.target = goingToDepot ? [-4.8, 0, -2.2] : [-1.8, 0, 1.8];
            next.agents.ajudante.status = 'MOVING';
            next.agents.ajudante.speech = goingToDepot ? 'Buscando tijolos' : 'Levando argamassa';

            next.agents.mestre.status = 'WORKING';
            next.agents.mestre.speech = `Acompanhando fiada ${next.bricksRow}`;

            next.logs = addLog(
              next,
              'pedreiro',
              'mestre',
              'assentar_tijolo()',
              `Fiada ${next.bricksRow}/10 assentada e nivelada. Restam ${next.stock.bricks} tijolos.`
            );

            if (next.bricksRow >= 10) {
              next.phase = 4;
              next.phaseProgress = 0;
              setTaskStatus('t4', 'done');
              setTaskStatus('t5', 'done');
              setTaskStatus('t7', 'in_progress');
              next.logs = addLog(next, 'mestre', 'pedreiro', 'avancar_fase()', 'Alvenaria concluída! Iniciando vergas e laje de cobertura.');
            }
          }
        } else if (next.phase === 4) {
          next.phaseProgress += 40;
          next.agents.pedreiro.target = [0.2, 0, 2.2];
          next.agents.pedreiro.status = 'WORKING';
          next.agents.pedreiro.speech = 'Instalando vergas/laje';
          next.agents.ajudante.target = [-2.0, 0, 1.2];
          next.agents.ajudante.speech = 'Apoiando fôrma';
          if (next.phaseProgress >= 100) {
            next.hasLintelsAndRoof = true;
            next.budget.spent += 2450;
            next.phase = 5;
            next.phaseProgress = 0;
            setTaskStatus('t7', 'done');
            setTaskStatus('t8', 'in_progress');
            next.logs = addLog(next, 'pedreiro', 'engenheiro', 'concluir_laje()', 'Vergas e laje de cobertura instaladas.');
          }
        } else if (next.phase === 5) {
          next.phaseProgress += 35;
          const inspAngle = (next.phaseProgress / 100) * Math.PI * 1.5;
          next.agents.engenheiro.target = [Math.cos(inspAngle) * 2.9, 0, Math.sin(inspAngle) * 2.9];
          next.agents.engenheiro.status = 'INSPECTING';
          next.agents.engenheiro.speech = 'Inspecionando prumo';
          next.agents.pedreiro.status = 'WAITING';
          next.agents.pedreiro.speech = 'Aguardando laudo';
          if (next.phaseProgress >= 100) {
            next.phase = 6;
            next.phaseProgress = 100;
            next.completed = true;
            setTaskStatus('t8', 'done');
            next.agents.engenheiro.speech = 'Obra aprovada!';
            next.agents.mestre.speech = 'Entrega concluída';
            next.agents.pedreiro.speech = 'Finalizado!';
            next.agents.ajudante.speech = 'Área limpa';
            next.agents.comprador.speech = 'Balancete ok';
            next.logs = addLog(next, 'engenheiro', 'todos', 'aprovar_entrega()', 'Inspeção final aprovada! Cômodo 3x3m concluído dentro dos padrões técnicos.');
          }
        }

        return next;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPlaying, speed, sim.completed, addLog]);

  // ============================================================================
  // GATILHOS DE "INJETAR CAOS"
  // ============================================================================
  const triggerChaos = (type) => {
    setSim((prev) => {
      if (prev.completed) return prev;
      const next = {
        ...prev,
        stock: { ...prev.stock },
        budget: { ...prev.budget },
        agents: {
          engenheiro: { ...prev.agents.engenheiro },
          mestre: { ...prev.agents.mestre },
          comprador: { ...prev.agents.comprador },
          pedreiro: { ...prev.agents.pedreiro },
          ajudante: { ...prev.agents.ajudante },
        },
        tasks: prev.tasks.map((t) => ({ ...t })),
      };

      if (type === 'rain') {
        next.rainActive = true;
        next.rainTicks = 5;
        next.chaosBanner = 'Chuva repentina detectada — obra pausada por segurança.';
        next.logs = addLog(next, 'engenheiro', 'todos', 'pausar_seguranca()', 'Chuva repentina! Pausando atividades elétricas e estruturais. Ajudante, cubra o cimento.');
      } else if (type === 'no_material') {
        next.stock.bricks = 0;
        next.pendingOrder = true;
        next.pendingOrderTicks = 4;
        const cost = Math.round(65 * next.brickUnitPrice + 480);
        next.budget.spent += cost;
        next.chaosBanner = 'Estoque de tijolos zerado — Comprador acionado em urgência.';
        next.agents.pedreiro.status = 'BLOCKED';
        next.agents.pedreiro.speech = 'Sem tijolos!';
        next.agents.comprador.status = 'NEGOTIATING';
        next.agents.comprador.speech = 'Compra urgente!';
        next.logs = addLog(next, 'mestre', 'comprador', 'alerta_ruptura()', 'RUPTURA: Estoque de tijolos zerado! Pedreiro paralisado.');
        next.logs = addLog(next, 'comprador', 'mestre', 'emitir_pedido_urgente()', `Fornecedor expresso acionado (${formatBRL(cost)}). Entrega em 4 ciclos.`);
      } else if (type === 'freight_delay') {
        const extraFee = 650;
        next.budget.spent += extraFee;
        next.pendingOrder = true;
        next.pendingOrderTicks = 5;
        next.chaosBanner = 'Atraso no frete — Comprador negociando fornecedor local (+R$ 650).';
        next.agents.comprador.status = 'NEGOTIATING';
        next.agents.comprador.speech = 'Negociando frete...';
        next.logs = addLog(next, 'comprador', 'engenheiro', 'negociar_frete()', `Transportadora atrasou! Acionando fornecedor local emergencial (+${formatBRL(extraFee)}).`);
        next.logs = addLog(next, 'engenheiro', 'comprador', 'aprovar_orcamento()', 'Aprovado o custo adicional para evitar atraso no cronograma.');
      } else if (type === 'price_hike') {
        next.brickUnitPrice = Math.round(next.brickUnitPrice * 1.4);
        next.chaosBanner = `Alta de preços: tijolo reajustado +40% (R$ ${next.brickUnitPrice}/un).`;
        next.agents.comprador.status = 'BLOCKED';
        next.agents.comprador.speech = 'Revisando orçamento';
        next.logs = addLog(next, 'comprador', 'engenheiro', 'solicitar_aprovacao_orcamento()', `Alerta: fornecedores reajustaram tijolo em +40%. Novo valor base: R$ ${next.brickUnitPrice}/un.`);
        next.logs = addLog(next, 'engenheiro', 'comprador', 'aprovar_orcamento()', 'Ciente do reajuste. Manter teto de R$ 15.000 sob monitoramento.');
      } else if (type === 'out_of_plumb') {
        if (next.phase >= 3 && next.bricksRow >= 2) {
          next.bricksRow = Math.max(0, next.bricksRow - 2);
          next.phase = 3;
          next.hasLintelsAndRoof = false;
          next.reworkCount += 1;
          next.phaseProgress = next.bricksRow * 10;
          next.chaosBanner = 'Parede fora de prumo — Pedreiro refazendo 2 fiadas.';
          next.agents.engenheiro.status = 'INSPECTING';
          next.agents.engenheiro.speech = 'Desvio de prumo!';
          next.agents.pedreiro.status = 'WORKING';
          next.agents.pedreiro.speech = 'Refazendo 2 fiadas';
          next.logs = addLog(next, 'engenheiro', 'pedreiro', 'reprovar_prumo()', 'Inspeção detectou parede fora de prumo! Demolir e refazer as últimas 2 fiadas.');
        } else {
          next.logs = addLog(next, 'engenheiro', 'mestre', 'inspecionar_estrutura()', 'Inspeção preventiva realizada: nível e prumo dentro da tolerância.');
        }
      }
      return next;
    });
  };

  const handleReset = () => {
    setSim(getInitialSimState());
    setIsPlaying(true);
    setShowSummary(false);
  };

  const handleCameraPreset = (key) => {
    setCameraPreset(key);
    const p = CAMERA_PRESETS[key];
    camControlRef.current.goalTheta = p.theta;
    camControlRef.current.goalPhi = p.phi;
    camControlRef.current.goalRadius = p.radius;
    camControlRef.current.goalTarget = [...p.target];
  };

  // ============================================================================
  // CENA THREE.JS
  // ============================================================================
  useEffect(() => {
    if (!threeReady || !canvasRef.current || !containerRef.current) return;
    const THREE = window.THREE;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090d16');
    scene.fog = new THREE.Fog('#090d16', 18, 38);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Iluminação
    const ambient = new THREE.AmbientLight('#cbd5e1', 0.6);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight('#f8fafc', 1.15);
    dirLight.position.set(10, 16, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 40;
    dirLight.shadow.camera.left = -10;
    dirLight.shadow.camera.right = 10;
    dirLight.shadow.camera.top = 10;
    dirLight.shadow.camera.bottom = -10;
    scene.add(dirLight);

    const accentLight = new THREE.PointLight('#3b82f6', 0.45, 18);
    accentLight.position.set(-6, 5, -5);
    scene.add(accentLight);

    // Chão e Grid do Canteiro
    const groundGeo = new THREE.PlaneGeometry(34, 34);
    const groundMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.95 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const grid = new THREE.GridHelper(28, 28, '#1e293b', '#172033');
    grid.position.y = 0.01;
    scene.add(grid);

    // Gabarito / Demarcação do cômodo 3x3m
    const layoutMat = new THREE.LineBasicMaterial({ color: '#f59e0b' });
    const layoutPoints = [
      new THREE.Vector3(-1.7, 0.05, -1.7),
      new THREE.Vector3(1.7, 0.05, -1.7),
      new THREE.Vector3(1.7, 0.05, 1.7),
      new THREE.Vector3(-1.7, 0.05, 1.7),
      new THREE.Vector3(-1.7, 0.05, -1.7),
    ];
    const layoutLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(layoutPoints), layoutMat);
    scene.add(layoutLine);

    // Fundação (Baldrame)
    const foundationGeo = new THREE.BoxGeometry(3.3, 0.22, 3.3);
    const concreteMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.85 });
    const foundationMesh = new THREE.Mesh(foundationGeo, concreteMat);
    foundationMesh.position.set(0, 0.11, 0);
    foundationMesh.receiveShadow = true;
    foundationMesh.castShadow = true;
    foundationMesh.visible = false;
    scene.add(foundationMesh);

    // 10 Fiadas de Tijolos (com vãos de porta na frente e janela na direita)
    const rowGroups = [];
    const brickMat = new THREE.MeshStandardMaterial({ color: '#c2410c', roughness: 0.78 });
    const brickGeo = new THREE.BoxGeometry(0.46, 0.2, 0.22);

    for (let r = 0; r < 10; r++) {
      const group = new THREE.Group();
      const y = 0.32 + r * 0.22;

      // Parede Traseira (Z = -1.4)
      for (let i = -3; i <= 3; i++) {
        const b = new THREE.Mesh(brickGeo, brickMat);
        b.position.set(i * 0.44, y, -1.4);
        b.castShadow = true;
        b.receiveShadow = true;
        group.add(b);
      }
      // Parede Esquerda (X = -1.4)
      for (let i = -3; i <= 3; i++) {
        const b = new THREE.Mesh(brickGeo, brickMat);
        b.rotation.y = Math.PI / 2;
        b.position.set(-1.4, y, i * 0.44);
        b.castShadow = true;
        b.receiveShadow = true;
        group.add(b);
      }
      // Parede Frontal (Z = +1.4) com vão de PORTA (r < 7, |i| <= 1)
      for (let i = -3; i <= 3; i++) {
        if (r < 7 && i >= -1 && i <= 1) continue;
        const b = new THREE.Mesh(brickGeo, brickMat);
        b.position.set(i * 0.44, y, 1.4);
        b.castShadow = true;
        b.receiveShadow = true;
        group.add(b);
      }
      // Parede Direita (X = +1.4) com vão de JANELA (3 <= r <= 6, |i| <= 1)
      for (let i = -3; i <= 3; i++) {
        if (r >= 3 && r <= 6 && i >= -1 && i <= 1) continue;
        const b = new THREE.Mesh(brickGeo, brickMat);
        b.rotation.y = Math.PI / 2;
        b.position.set(1.4, y, i * 0.44);
        b.castShadow = true;
        b.receiveShadow = true;
        group.add(b);
      }

      group.visible = false;
      scene.add(group);
      rowGroups.push(group);
    }

    // Vergas e Laje de cobertura (Fase 4)
    const roofGroup = new THREE.Group();
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.22, 3.5), concreteMat);
    roofSlab.position.set(0, 2.6, 0);
    roofSlab.castShadow = true;
    roofSlab.receiveShadow = true;
    roofGroup.add(roofSlab);

    const doorLintel = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.26), concreteMat);
    doorLintel.position.set(0, 1.82, 1.4);
    roofGroup.add(doorLintel);

    const winLintel = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 1.4), concreteMat);
    winLintel.position.set(1.4, 1.82, 0);
    roofGroup.add(winLintel);
    roofGroup.visible = false;
    scene.add(roofGroup);

    // Depósito de Materiais (Canto Esquerdo)
    const depotGroup = new THREE.Group();
    depotGroup.position.set(-5.2, 0, -2.5);
    const pallet = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.12, 1.8),
      new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 })
    );
    pallet.position.y = 0.06;
    pallet.receiveShadow = true;
    depotGroup.add(pallet);

    const brickStackMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 1.1, 1.0),
      new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.75 })
    );
    brickStackMesh.position.set(-0.55, 0.67, 0);
    brickStackMesh.castShadow = true;
    depotGroup.add(brickStackMesh);

    const cementStackMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.9, 1.0),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.85 })
    );
    cementStackMesh.position.set(0.6, 0.57, 0);
    cementStackMesh.castShadow = true;
    depotGroup.add(cementStackMesh);
    scene.add(depotGroup);

    // Mesa de Compras (Canto Direito - Estação do Comprador)
    const buyerStation = new THREE.Group();
    buyerStation.position.set(5.0, 0, -2.5);
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.8, 0.95),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6 })
    );
    desk.position.y = 0.4;
    desk.castShadow = true;
    desk.receiveShadow = true;
    buyerStation.add(desk);

    const monitor = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.5, 0.06),
      new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#10b981', emissiveIntensity: 0.45 })
    );
    monitor.position.set(0, 1.08, -0.15);
    buyerStation.add(monitor);
    scene.add(buyerStation);

    // Avatares Low-Poly dos 5 Agentes
    const agentMeshes = {};
    Object.values(AGENTS_CONFIG).forEach((cfg) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.3, 0.85, 10),
        new THREE.MeshStandardMaterial({ color: cfg.bodyHex, roughness: 0.65 })
      );
      body.position.y = 0.425;
      body.castShadow = true;
      g.add(body);

      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 12, 12),
        new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.55 })
      );
      head.position.y = 1.02;
      head.castShadow = true;
      g.add(head);

      const helmet = new THREE.Mesh(
        new THREE.SphereGeometry(0.23, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
        new THREE.MeshStandardMaterial({ color: cfg.helmetHex, roughness: 0.35 })
      );
      helmet.position.y = 1.05;
      helmet.castShadow = true;
      g.add(helmet);

      g.position.set(...cfg.homePos);
      scene.add(g);
      agentMeshes[cfg.id] = g;
    });

    // Sistema de partículas de chuva
    const rainCount = 350;
    const rainGeo = new THREE.BufferGeometry();
    const rainPositions = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPositions[i * 3] = (Math.random() - 0.5) * 18;
      rainPositions[i * 3 + 1] = Math.random() * 10;
      rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainPoints = new THREE.Points(
      rainGeo,
      new THREE.PointsMaterial({ color: '#60a5fa', size: 0.09, transparent: true, opacity: 0.65 })
    );
    rainPoints.visible = false;
    scene.add(rainPoints);

    // Eventos de câmera orbital (mouse drag + wheel)
    const domEl = canvasRef.current;
    const onPointerDown = (e) => {
      camControlRef.current.isDragging = true;
      camControlRef.current.lastX = e.clientX;
      camControlRef.current.lastY = e.clientY;
    };
    const onPointerMove = (e) => {
      if (!camControlRef.current.isDragging) return;
      const dx = e.clientX - camControlRef.current.lastX;
      const dy = e.clientY - camControlRef.current.lastY;
      camControlRef.current.lastX = e.clientX;
      camControlRef.current.lastY = e.clientY;
      camControlRef.current.goalTheta -= dx * 0.008;
      camControlRef.current.goalPhi = Math.max(0.2, Math.min(1.42, camControlRef.current.goalPhi - dy * 0.008));
    };
    const onPointerUp = () => {
      camControlRef.current.isDragging = false;
    };
    const onWheel = (e) => {
      e.preventDefault();
      camControlRef.current.goalRadius = Math.max(5.5, Math.min(22, camControlRef.current.goalRadius + e.deltaY * 0.01));
    };

    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('wheel', onWheel, { passive: false });

    // ResizeObserver para responsividade fluida
    const ro = new ResizeObserver(() => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(containerRef.current);

    let frameId;
    let frameCount = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      frameCount += 1;
      const state = simRef.current;

      // Suavização da câmera
      const c = camControlRef.current;
      c.theta += (c.goalTheta - c.theta) * 0.08;
      c.phi += (c.goalPhi - c.phi) * 0.08;
      c.radius += (c.goalRadius - c.radius) * 0.08;
      for (let i = 0; i < 3; i++) {
        c.target[i] += (c.goalTarget[i] - c.target[i]) * 0.08;
      }

      camera.position.set(
        c.target[0] + c.radius * Math.sin(c.phi) * Math.sin(c.theta),
        c.target[1] + c.radius * Math.cos(c.phi),
        c.target[2] + c.radius * Math.sin(c.phi) * Math.cos(c.theta)
      );
      camera.lookAt(c.target[0], c.target[1], c.target[2]);

      // Atualiza visibilidade estrutural do cômodo
      foundationMesh.visible = state.hasFoundation;
      rowGroups.forEach((grp, idx) => {
        grp.visible = idx < state.bricksRow;
      });
      roofGroup.visible = state.hasLintelsAndRoof;

      // Atualiza escala visual do depósito conforme estoque
      const brickRatio = Math.max(0.03, state.stock.bricks / MAX_BRICKS);
      brickStackMesh.scale.y = brickRatio;
      brickStackMesh.position.y = 0.12 + 0.55 * brickRatio;
      brickStackMesh.visible = state.stock.bricks > 0;

      const cementRatio = Math.max(0.03, state.stock.cement / MAX_CEMENT);
      cementStackMesh.scale.y = cementRatio;
      cementStackMesh.position.y = 0.12 + 0.45 * cementRatio;
      cementStackMesh.visible = state.stock.cement > 0;

      // Chuva
      rainPoints.visible = state.rainActive;
      if (state.rainActive) {
        const pos = rainGeo.attributes.position.array;
        for (let i = 0; i < rainCount; i++) {
          pos[i * 3 + 1] -= 0.25;
          if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 10;
        }
        rainGeo.attributes.position.needsUpdate = true;
      }

      // Movimenta avatares suavemente e projeta labels 2D
      const projected = {};
      const w = containerRef.current ? containerRef.current.clientWidth : width;
      const h = containerRef.current ? containerRef.current.clientHeight : height;

      Object.keys(agentMeshes).forEach((id) => {
        const mesh = agentMeshes[id];
        const aState = state.agents[id];
        mesh.position.x += (aState.target[0] - mesh.position.x) * 0.06;
        mesh.position.z += (aState.target[2] - mesh.position.z) * 0.06;
        mesh.position.y = aState.status === 'WORKING' || aState.status === 'MOVING' ? Math.abs(Math.sin(frameCount * 0.14)) * 0.06 : 0;

        if (frameCount % 3 === 0) {
          const v = new THREE.Vector3(mesh.position.x, mesh.position.y + 1.55, mesh.position.z);
          v.project(camera);
          projected[id] = {
            x: (v.x * 0.5 + 0.5) * w,
            y: (-v.y * 0.5 + 0.5) * h,
            visible: v.z < 1,
          };
        }
      });

      if (frameCount % 3 === 0) {
        setLabelsPos(projected);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('wheel', onWheel);
      renderer.dispose();
    };
  }, [threeReady]);

  // Cálculo do progresso global
  const totalProgress = Math.min(
    100,
    Math.round(
      sim.phase === 6
        ? 100
        : (sim.phase - 1) * 20 + (sim.phaseProgress / 100) * 20
    )
  );

  const currentPhaseObj = PHASES.find((p) => p.id === sim.phase) || PHASES[0];
  const budgetPct = Math.min(100, Math.round((sim.budget.spent / sim.budget.limit) * 100));

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans select-none">
      {/* BARRA SUPERIOR (HUD) */}
      <header className="h-14 px-4 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <HardHat className="w-5 h-5" />
          </div>
          <div className="truncate">
            <h1 className="text-sm font-bold tracking-tight text-slate-100 leading-none">
              PrumoAI <span className="text-zinc-500 font-normal">· Canteiro Multiagente 3D</span>
            </h1>
            <p className="text-[11px] text-amber-400 font-medium mt-0.5 truncate">
              {currentPhaseObj.label}
            </p>
          </div>
        </div>

        {/* Progresso */}
        <div className="hidden md:flex items-center gap-2.5 flex-1 max-w-xs">
          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${totalProgress}%` }}
            />
          </div>
          <span className="text-xs font-mono font-semibold text-slate-200 w-10 text-right">
            {totalProgress}%
          </span>
        </div>

        {/* Orçamento e Estoque */}
        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-950 border border-zinc-800">
            <DollarSign className={`w-3.5 h-3.5 ${budgetPct > 85 ? 'text-rose-400' : 'text-emerald-400'}`} />
            <span className={budgetPct > 85 ? 'text-rose-300' : 'text-emerald-300'}>
              {formatBRL(sim.budget.spent)}
            </span>
            <span className="text-zinc-500">/ {formatBRL(sim.budget.limit)}</span>
          </div>

          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md bg-zinc-950 border border-zinc-800">
            <Box className={`w-3.5 h-3.5 ${sim.stock.bricks < 30 ? 'text-rose-400 animate-pulse' : 'text-orange-400'}`} />
            <span className="text-slate-300">
              Tij: <strong className={sim.stock.bricks < 30 ? 'text-rose-400' : 'text-white'}>{sim.stock.bricks}</strong>
            </span>
            <span className="text-zinc-700">|</span>
            <span className="text-slate-300">
              Cim: <strong className={sim.stock.cement < 12 ? 'text-rose-400' : 'text-white'}>{sim.stock.cement}</strong>
            </span>
          </div>
        </div>
      </header>

      {/* CORPO PRINCIPAL: 75% VIEWPORT 3D + 25% TERMINAL */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* VIEWPORT 3D */}
        <div ref={containerRef} className="relative flex-1 bg-slate-950 overflow-hidden">
          <canvas ref={canvasRef} className="w-full h-full block cursor-grab active:cursor-grabbing" />

          {!threeReady && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-sm text-zinc-400 font-mono">
              Carregando motor 3D (Three.js)...
            </div>
          )}

          {/* Atalhos de Câmera */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
            {Object.entries(CAMERA_PRESETS).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => handleCameraPreset(key)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium border backdrop-blur-md transition-colors ${
                  cameraPreset === key
                    ? 'bg-amber-500/20 border-amber-500/60 text-amber-300'
                    : 'bg-zinc-900/80 border-zinc-700/70 text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                <Camera className="w-3 h-3" />
                {cfg.label}
              </button>
            ))}
          </div>

          {/* Legenda rápida das áreas */}
          <div className="absolute bottom-3 left-3 flex items-center gap-2 text-[10px] font-mono text-zinc-400 bg-zinc-900/80 border border-zinc-800 px-2.5 py-1 rounded-md backdrop-blur-md pointer-events-none">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500" />Depósito</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" />Canteiro 3x3m</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" />Mesa de Compras</span>
          </div>

          {/* Banner de Caos */}
          {sim.chaosBanner && (
            <div className="absolute top-3 right-3 max-w-xs px-3 py-2 rounded-lg bg-rose-950/90 border border-rose-500/60 text-rose-200 text-xs flex items-center gap-2 shadow-lg backdrop-blur-md z-10">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{sim.chaosBanner}</span>
            </div>
          )}

          {/* Labels flutuantes sobre os agentes */}
          {Object.entries(labelsPos).map(([id, pos]) => {
            if (!pos || !pos.visible) return null;
            const cfg = AGENTS_CONFIG[id];
            const st = sim.agents[id];
            return (
              <div
                key={id}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-full flex flex-col items-center gap-0.5 z-0"
                style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
              >
                <div className="px-1.5 py-0.5 rounded bg-zinc-950/85 border border-zinc-700/80 text-[10px] text-zinc-200 whitespace-nowrap shadow">
                  {st.speech}
                </div>
                <div className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold border shadow-sm flex items-center gap-1 ${cfg.badgeClass}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${cfg.dotClass}`} />
                  {cfg.name}
                </div>
              </div>
            );
          })}

          {/* Modal / Banner de Conclusão (Fase 6) */}
          {showSummary && (
            <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 z-20">
              <div className="w-full max-w-md bg-zinc-900 border border-emerald-500/40 rounded-xl shadow-2xl p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                    <div>
                      <h2 className="text-base font-bold text-white">Obra Concluída!</h2>
                      <p className="text-xs text-zinc-400">Relatório consolidado dos 5 agentes</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowSummary(false)}
                    className="p-1 text-zinc-500 hover:text-white rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-5 font-mono text-xs">
                  <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
                    <div className="text-zinc-500 text-[10px] uppercase flex items-center gap-1 mb-1">
                      <Clock className="w-3 h-3" /> Tempo Simulado
                    </div>
                    <div className="text-base font-bold text-white">{formatSimTime(sim.elapsedTicks)}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
                    <div className="text-zinc-500 text-[10px] uppercase flex items-center gap-1 mb-1">
                      <DollarSign className="w-3 h-3" /> Orçamento Realizado
                    </div>
                    <div className={`text-base font-bold ${sim.budget.spent > sim.budget.limit ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {formatBRL(sim.budget.spent)}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
                    <div className="text-zinc-500 text-[10px] uppercase flex items-center gap-1 mb-1">
                      <Truck className="w-3 h-3" /> Reposições
                    </div>
                    <div className="text-base font-bold text-amber-400">{sim.deliveryCount}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
                    <div className="text-zinc-500 text-[10px] uppercase flex items-center gap-1 mb-1">
                      <Activity className="w-3 h-3" /> Retrabalhos
                    </div>
                    <div className="text-base font-bold text-sky-400">{sim.reworkCount}</div>
                  </div>
                </div>

                <button
                  onClick={handleReset}
                  className="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reiniciar Simulação
                </button>
              </div>
            </div>
          )}
        </div>

        {/* PAINEL LATERAL DIREITO (25%) – TERMINAL DE ORQUESTRAÇÃO */}
        <aside className="w-80 lg:w-96 bg-zinc-900 border-l border-zinc-800 flex flex-col shrink-0">
          <div className="flex border-b border-zinc-800">
            <button
              onClick={() => setActiveTab('logs')}
              className={`flex-1 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                activeTab === 'logs'
                  ? 'border-amber-500 text-amber-400 bg-zinc-950/40'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" /> Log de Comunicação
            </button>
            <button
              onClick={() => setActiveTab('kanban')}
              className={`flex-1 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                activeTab === 'kanban'
                  ? 'border-amber-500 text-amber-400 bg-zinc-950/40'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" /> Tarefas (Kanban)
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {activeTab === 'logs' ? (
              <>
                {sim.logs.map((log) => {
                  const cfg = AGENTS_CONFIG[log.agent];
                  return (
                    <div
                      key={log.id}
                      className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800/80 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border truncate ${cfg.badgeClass}`}>
                            {cfg.name}
                          </span>
                          <span className="text-zinc-600 text-[10px]">→ {log.to}</span>
                        </div>
                        <span className="font-mono text-[10px] text-zinc-500 shrink-0">{log.time}</span>
                      </div>
                      <div className="font-mono text-[10px] text-emerald-400">{log.tool}</div>
                      <p className="text-zinc-300 leading-relaxed text-[11px]">{log.message}</p>
                    </div>
                  );
                })}
                <div ref={logsEndRef} />
              </>
            ) : (
              <div className="space-y-4">
                {[
                  { key: 'in_progress', label: 'Em Progresso', color: 'text-amber-400' },
                  { key: 'blocked', label: 'Bloqueada', color: 'text-rose-400' },
                  { key: 'todo', label: 'A Fazer', color: 'text-zinc-400' },
                  { key: 'done', label: 'Concluída', color: 'text-emerald-400' },
                ].map((col) => {
                  const items = sim.tasks.filter((t) => t.status === col.key);
                  return (
                    <div key={col.key}>
                      <div className="flex items-center justify-between mb-1.5 px-1">
                        <span className={`text-[11px] font-semibold uppercase tracking-wider ${col.color}`}>
                          {col.label}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-500">{items.length}</span>
                      </div>
                      <div className="space-y-1.5">
                        {items.length === 0 ? (
                          <div className="text-[10px] text-zinc-600 italic px-2 py-1">Nenhuma tarefa</div>
                        ) : (
                          items.map((t) => {
                            const owner = AGENTS_CONFIG[t.owner];
                            return (
                              <div
                                key={t.id}
                                className="p-2 rounded-md bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2"
                              >
                                <span className="text-[11px] text-zinc-200">{t.title}</span>
                                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${owner.dotClass}`} title={owner.name} />
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* BARRA INFERIOR – CONTROLES E INJEÇÃO DE CAOS */}
      <footer className="px-4 py-2.5 bg-zinc-900 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
        {/* Controles de Playback */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying((p) => !p)}
            disabled={sim.completed}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 font-semibold text-xs transition-colors"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pausar' : 'Play'}
          </button>
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
          </button>

          <div className="flex items-center bg-zinc-950 rounded-md border border-zinc-800 p-0.5 ml-1">
            {[1, 2, 5].map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={`px-2 py-1 rounded text-[11px] font-mono font-semibold transition-colors ${
                  speed === s ? 'bg-zinc-800 text-amber-400' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Botões de Injetar Caos */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 mr-1">
            Injetar Caos:
          </span>
          <button
            onClick={() => triggerChaos('rain')}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-300 text-[11px] transition-colors"
          >
            <CloudRain className="w-3.5 h-3.5" /> Chuva
          </button>
          <button
            onClick={() => triggerChaos('no_material')}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-[11px] transition-colors"
          >
            <PackageX className="w-3.5 h-3.5" /> Falta material
          </button>
          <button
            onClick={() => triggerChaos('freight_delay')}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-orange-300 text-[11px] transition-colors"
          >
            <Truck className="w-3.5 h-3.5" /> Atraso frete
          </button>
          <button
            onClick={() => triggerChaos('price_hike')}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[11px] transition-colors"
          >
            <TrendingUp className="w-3.5 h-3.5" /> Alta preços
          </button>
          <button
            onClick={() => triggerChaos('out_of_plumb')}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/30 text-yellow-300 text-[11px] transition-colors"
          >
            <AlertTriangle className="w-3.5 h-3.5" /> Fora de prumo
          </button>
        </div>
      </footer>
    </div>
  );
}