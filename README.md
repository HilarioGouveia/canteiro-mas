# CanteiroMAS 3D

Demonstração visual e interativa de um **Sistema Multiagente (MAS)** aplicado à construção civil em ambiente 3D com **React**, **TypeScript**, **Vite** e **React Three Fiber**.

## Como rodar no VS Code

1. Extraia este projeto e abra a pasta no VS Code.
2. No terminal integrado, instale as dependências:
   ```bash
   npm install
   ```
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm.cmd run dev
   ```
4. O navegador abrirá automaticamente em `http://localhost:5173`.

## Estrutura de Pastas

```text
src/
├── types/
│   └── simulation.ts         # Contratos TypeScript (Agentes, Eventos, Tarefas, Caos)
├── store/
│   └── useSimulationStore.ts # Estado global (Zustand) + Motor FSM + Comprador + Caos
├── components/
│   ├── scene/
│   │   ├── ConstructionScene.tsx  # Cena 3D principal, iluminação, chão e controles de câmera
│   │   ├── WorkerAvatar.tsx       # Avatares articulados de operários com capacete e colete
│   │   ├── BuildingRoom.tsx       # Cômodo 3m x 3m (fundação, fiadas de alvenaria, vãos e laje)
│   │   ├── DeliveryTruck.tsx      # Caminhão de entrega 3D (chegada, descarga, atraso e saída)
│   │   ├── RainEffect.tsx         # Efeito visual de chuva sobre o canteiro
│   │   └── SiteProps.tsx          # Depósito de materiais e estação de compras
│   └── ui/
│       ├── TopHud.tsx             # Barra superior (Progresso, Fase, Orçamento, Estoque)
│       ├── SidePanel.tsx          # Terminal de Orquestração (Log de Comunicação + Kanban)
│       └── BottomControls.tsx     # Play/Pause, Velocidade, Câmeras e Botões de Caos
├── App.tsx
├── main.tsx
└── index.css
```

## Agentes
- **Engenheiro (Branco):** Aprova planta, orçamento e inspeciona prumo/estrutura por zona.
- **Mestre de Obras (Azul):** Orquestra tarefas, gerencia *locks* de zona e aciona compras no ponto de pedido.
- **Comprador (Verde):** Opera em paralelo na estação de compras, cota fornecedores e despacha o caminhão de entrega.
- **Pedreiro #1 e #2 (Amarelo):** Mesmo *pool* de especialidade; executam fundação, alvenaria em paralelo (**Zona A** e **Zona B**), vergas e laje.
- **Ajudante (Laranja):** Transporta tijolos/cimento do depósito até as frentes e confere entregas do caminhão.

## Novidades da v1.2 / v1.3
- **Pool de 2 Pedreiros (`pedreiro_1` e `pedreiro_2`):** Escalabilidade horizontal com a mesma especialidade, operando em paralelo em frentes distintas (**Zona A** e **Zona B**).
- **Particionamento e *Lock* de Zona:** O Mestre de Obras controla a concorrência (`lockedBy`) para evitar conflitos, registrando o contador de conflitos evitados.
- **Retrabalho seletivo:** No cenário *Fora de Prumo*, o Engenheiro aponta erro apenas na **Zona B** (`pedreiro_2`), mantendo a **Zona A** (`pedreiro_1`) avançando normalmente.
- **Caminhão de Entrega 3D (`DeliveryTruck.tsx`):** Chega pela lateral esquerda quando o Comprador emite um pedido, descarrega tijolos/cimento no depósito (conferidos pelo Ajudante), reage visualmente a atrasos de frete e parte em seguida.
- **Efeito de Chuva 3D (`RainEffect.tsx`):** Partículas de chuva animadas durante o evento de segurança climática.

## Fluxo do Grafo Multiagente (Mermaid)

Este diagrama representa o fluxo de orquestração que também servirá de base para a evolução do backend com **LangGraph + FastAPI**:

```mermaid
flowchart TD
    Start([Início da Obra]) --> EngPlan[Engenheiro: aprovar_planta]
    EngPlan --> Fund[Fundação / Baldrame]
    Fund --> MestreLock[Mestre: alocar_zona e aplicar Locks]

    subgraph Paralelo [Execução em Paralelo]
        direction LR
        P1[Pedreiro #1: Zona A<br/>Norte / Oeste]
        P2[Pedreiro #2: Zona B<br/>Sul / Leste]
        Ajud[Ajudante: Logística interna<br/>e conferência de carga]
    end

    MestreLock --> P1
    MestreLock --> P2
    MestreLock --> Ajud

    P1 --> CheckStock{Estoque <= 24<br/>ou Falta Tijolo?}
    P2 --> CheckStock

    CheckStock -- Sim --> Comprador[Comprador: cotar_fornecedor<br/>e despachar_caminhao]
    Comprador --> TruckCheck{Atraso Frete /<br/>Alta de Preço?}
    TruckCheck -- Alta Preço --> EngBudget[Engenheiro: aprovar_orcamento]
    EngBudget --> Truck[Caminhão: ARRIVING -> UNLOADING]
    TruckCheck -- Atraso --> Delayed[Caminhão: DELAYED / negociar_frete]
    Delayed --> Truck
    TruckCheck -- Normal --> Truck
    Truck --> AjudUnload[Ajudante: conferir_entrega]
    AjudUnload --> P1
    AjudUnload --> P2

    CheckStock -- Não --> Inspect[Engenheiro: inspecionar_zona]
    Inspect --> Plumb{Fora de Prumo<br/>na Zona B?}
    Plumb -- Sim --> Rework[Pedreiro #2 refaz 2 fiadas<br/>Zona A segue normal]
    Rework --> Inspect
    Plumb -- Não --> RoofCheck{Zonas A e B<br/>em 10/10?}

    RoofCheck -- Não --> P1
    RoofCheck -- Não --> P2
    RoofCheck -- Sim --> Roof[Vergas e Laje de Cobertura]
    Roof --> Final[Engenheiro: aprovar_entrega]
    Final --> End([Obra Concluída])
```

## Aprendizados de Sistemas Multiagentes (MAS)

1. **Escalabilidade Horizontal (*Pool* de Agentes):**
   Ter duas instâncias da mesma especialidade (`pedreiro_1` e `pedreiro_2`) em vez de apenas "um agente por papel" aumenta o *throughput* paralelo, mas exige identificação clara por ID/crachá e gerenciamento de escopo.

2. **Controle de Concorrência (*Lock* de Zona):**
   Sem particionamento de trabalho e *locks* (`lockedBy`) gerenciados pelo **Mestre de Obras**, dois agentes com a mesma *tool* (`assentar_tijolo()`) podem gerar *race conditions* ao tentar modificar a mesma parede.

3. **Gargalos Emergentes de Recursos Compartilhados:**
   Dobrar os executores dobra a velocidade de consumo de tijolos e cimento. Isso torna visível na prática o gargalo no **Ajudante** (logística física) e antecipa o ponto de pedido do **Comprador**.

4. **Isolamento de Falhas e Retrabalho Seletivo:**
   Em sistemas bem particionados, uma falha de qualidade (como *Fora de Prumo* na **Zona B**) bloqueia e corrige **apenas o agente/escopo afetado**, sem paralisar o restante do sistema (**Zona A**).

5. **Arquitetura Híbrida para Demos com LLM (LangGraph):**
   Não é necessário chamar um LLM para cada micro-ação física (movimento 3D ou assentamento de tijolo). O modelo mais viável combina uma máquina de estados determinística/fluida para a cena 3D com nós de LLM/LangGraph apenas nos pontos críticos de decisão (cotação, negociação de frete, aprovação de orçamento e resolução de conflitos).

6. **Observabilidade e Rastreabilidade:**
   Em arquiteturas multiagentes, logs estruturados com `agentId`, *timestamp* e *toolCall*, somados a um painel Kanban por zona e ao contador de **conflitos evitados**, são essenciais para entender e depurar o comportamento emergente do sistema.