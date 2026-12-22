# PrumoAI · Canteiro Multiagente 3D

Demonstração visual e interativa de um **Sistema Multiagente (MAS)** aplicado à construção civil em ambiente 3D com **React**, **TypeScript**, **Vite** e **React Three Fiber**.

## Como rodar no VS Code

1. Extraia este projeto e abra a pasta no VS Code.
2. No terminal integrado, instale as dependências:
   ```bash
   npm install
   ```
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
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
- **Engenheiro (Branco):** Aprova planta, orçamento e inspeciona prumo/estrutura.
- **Mestre de Obras (Azul):** Orquestra tarefas e aciona compras no ponto de pedido.
- **Comprador (Verde):** Opera em paralelo na estação de compras, cota fornecedores e dispara entregas.
- **Pedreiro (Amarelo):** Executa fundação, alvenaria (10 fiadas), vergas e laje.
- **Ajudante (Laranja):** Transporta tijolos/cimento do depósito até o canteiro e confere entregas.


## Novidades da v1.2
- **Pool de 2 Pedreiros (`pedreiro_1` e `pedreiro_2`):** Escalabilidade horizontal com a mesma especialidade, operando em paralelo em frentes distintas (**Zona A** e **Zona B**).
- **Particionamento e *Lock* de Zona:** O Mestre de Obras controla a concorrência (`lockedBy`) para evitar conflitos, registrando o contador de conflitos evitados.
- **Retrabalho seletivo:** No cenário *Fora de Prumo*, o Engenheiro aponta erro apenas na **Zona B** (`pedreiro_2`), mantendo a **Zona A** (`pedreiro_1`) avançando normalmente.
- **Caminhão de Entrega 3D (`DeliveryTruck.tsx`):** Chega pela lateral esquerda quando o Comprador emite um pedido, descarrega tijolos/cimento no depósito (conferidos pelo Ajudante), reage visualmente a atrasos de frete e parte em seguida.
