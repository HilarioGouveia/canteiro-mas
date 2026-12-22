export type AgentId =
  | 'engenheiro'
  | 'mestre'
  | 'comprador'
  | 'pedreiro_1'
  | 'pedreiro_2'
  | 'ajudante';

export type ZoneId = 'zona_a' | 'zona_b';

export type AgentStatus =
  | 'IDLE'
  | 'MOVING'
  | 'WORKING'
  | 'WAITING'
  | 'BLOCKED'
  | 'INSPECTING'
  | 'NEGOTIATING';

export type CameraPreset = 'iso' | 'top' | 'work' | 'compras';

export type ChaosType =
  | 'RAIN'
  | 'NO_BRICKS'
  | 'FREIGHT_DELAY'
  | 'PRICE_HIKE'
  | 'WRONG_MATERIAL'
  | 'OUT_OF_PLUMB';

export interface AgentState {
  id: AgentId;
  name: string;
  role: string;
  badge?: string;
  helmetColor: string;
  vestColor: string;
  position: [number, number, number];
  targetPosition: [number, number, number];
  status: AgentStatus;
  bubble: string;
  carrying?: 'bricks' | 'cement' | null;
}

export interface ZoneState {
  id: ZoneId;
  label: string;
  rowCount: number; // 0 a 10 fiadas
  lockedBy: AgentId | null;
  hasError: boolean;
}

export interface TruckState {
  status: 'OFFSITE' | 'ARRIVING' | 'UNLOADING' | 'DELAYED' | 'DEPARTING';
  position: [number, number, number];
  cargo: {
    bricks: number;
    cement: number;
  };
  etaSeconds: number;
}

export interface AgentLog {
  id: string;
  timestamp: string;
  agentId: AgentId;
  message: string;
  toolCall?: string;
  type: 'info' | 'warn' | 'error' | 'success' | 'purchase';
}

export interface KanbanTask {
  id: string;
  title: string;
  owner: AgentId;
  zone?: ZoneId;
  status: 'todo' | 'doing' | 'blocked' | 'done';
}

export interface SimulationState {
  isPlaying: boolean;
  speed: number;
  phase: number; // 1 a 6
  hasFoundation: boolean;
  hasRoof: boolean;
  bricks: number;
  cement: number;
  budgetSpent: number;
  budgetLimit: number;
  isRaining: boolean;
  conflictsAvoided: number;
  cameraPreset: CameraPreset;
  zones: Record<ZoneId, ZoneState>;
  truck: TruckState;
  agents: Record<AgentId, AgentState>;
  logs: AgentLog[];
  tasks: KanbanTask[];
  togglePlay: () => void;
  setSpeed: (s: number) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  tick: (delta: number) => void;
  injectChaos: (type: ChaosType) => void;
  reset: () => void;
}
