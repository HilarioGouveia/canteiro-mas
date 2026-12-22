Aqui está a **Especificação Técnica atualizada (v1.2)** incorporando o **pool de 2 Pedreiros** (com particionamento de frentes e *lock* de zona) e o **caminhão de entrega** no ambiente 3D.

---

# Especificação Técnica: PrumoAI · Canteiro Multiagente 3D (MVP v1.2)

## 1. Visão Geral do Produto

* **Objetivo:** Demonstrar, de forma visual e interativa em um navegador, como **6 agentes de IA** (incluindo duas instâncias da mesma especialidade) colaboram em paralelo, negociam restrições de custo/prazo/qualidade e executam a construção de um cômodo ($3\text{m} \times 3\text{m}$, com porta, janela e laje).
* **Diferenciais desta versão:**
* **Escalabilidade horizontal (Pool de Pedreiros):** Dois pedreiros operando em frentes distintas com controle de concorrência (*lock* de zona) para evitar *race conditions*.
* **Logística visual ponta a ponta:** Um **caminhão de entrega 3D** que chega ao canteiro quando o Comprador emite um pedido, descarrega os materiais no depósito (conferidos pelo Ajudante) e parte em seguida.



## 2. Elenco de Agentes (6 Instâncias · 5 Especialidades)

| Agente / ID | Especialidade | Capacete | Responsabilidade Principal | Ferramentas / Ações (Tools) | Gatilho de Bloqueio / Conflito |
| --- | --- | --- | --- | --- | --- |
| **Engenheiro (`engenheiro`)** | Supervisão | Branco | Define a planta, valida o projeto estrutural, aprova estouros de orçamento e inspeciona prumo por zona. | `aprovar_planta()`, `inspecionar_zona()`, `aprovar_orcamento()`, `emitir_ordem_servico()` | Bloqueia **apenas a zona com desvio** ou impede compra acima do teto sem aprovação. |
| **Mestre de Obras (`mestre`)** | Orquestração | Azul | Divide o cômodo em frentes de trabalho, gerencia *locks* de zona, monitora o estoque e resolve disputas entre os pedreiros. | `alocar_zona()`, `liberar_lock()`, `verificar_estoque()`, `solicitar_compra()` | Pausa a frente se o estoque zerar ou se dois agentes tentarem ocupar a mesma zona. |
| **Comprador (`comprador`)** | Suprimentos | Verde | Opera em paralelo na estação de compras. Cota fornecedores, negocia *trade-offs* (custo × prazo) e despacha o caminhão de entrega. | `cotar_fornecedor()`, `emitir_pedido_compra()`, `despachar_caminhao()`, `negociar_frete()` | Bloqueia pedido se exceder orçamento sem aval ou se houver atraso no frete. |
| **Pedreiro #1 (`pedreiro_1`)** | Alvenaria | Amarelo | Executa a **Zona A** (paredes Norte e Oeste). | `adquirir_lock(zona)`, `assentar_tijolo()`, `nivelar_fiada()`, `solicitar_material()` | Só inicia a fiada $N$ após obter o *lock* da zona e receber material do Ajudante. |
| **Pedreiro #2 (`pedreiro_2`)** | Alvenaria | Amarelo | Executa a **Zona B** (paredes Sul e Leste). | `adquirir_lock(zona)`, `assentar_tijolo()`, `nivelar_fiada()`, `solicitar_material()` | Mesmo *pool* de especialidade; identificado por crachá `#2` e pode assumir a Zona A se `#1` estiver bloqueado. |
| **Ajudante (`ajudante`)** | Logística | Laranja | Abastece os dois pedreiros (gargalo físico visível), recebe o caminhão na doca/entrada e confere a carga. | `transportar_tijolos()`, `preparar_argamassa()`, `conferir_entrega()`, `limpar_entulho()` | Só atende uma frente por viagem — evidencia o gargalo de logística quando 2 pedreiros consomem em dobro. |

## 3. Regra de Particionamento e *Lock* de Zona

Para evitar que **Pedreiro #1** e **Pedreiro #2** tentem assentar blocos no mesmo local ao mesmo tempo:

1. **Divisão estática inicial:**
* **Zona A (`zona_a`):** Parede traseira (Norte) + Parede esquerda (Oeste). Atribuída por padrão ao `pedreiro_1`.
* **Zona B (`zona_b`):** Parede frontal com vão de porta (Sul) + Parede direita com vão de janela (Leste). Atribuída por padrão ao `pedreiro_2`.


2. **Controle de concorrência (*Lock* pelo Mestre):**
* Antes de iniciar uma fiada, o pedreiro executa `adquirir_lock(zona)`.
* Se o outro pedreiro tentar acessar uma zona ocupada, o **Mestre de Obras** rejeita a ação (`lock_ativo`), registra o conflito evitado no log e redireciona o agente para sua frente ou para espera.


3. **Retrabalho seletivo:**
* Ao acionar **Fora de Prumo**, o Engenheiro aponta o desvio em apenas uma das zonas (ex.: `zona_b`), fazendo o `pedreiro_2` refazer 2 fiadas enquanto o `pedreiro_1` continua avançando normalmente na `zona_a`.



## 4. Entidade 3D: Caminhão de Entrega (Logística Visual)

O caminhão funciona como um ator logístico acionado pelos eventos de suprimento do **Comprador**:

* **Estados do Caminhão (`TruckState`):**
* `OFFSITE`: Fora da cena (aguardando novo pedido).
* `ARRIVING`: Entra pela lateral esquerda do terreno (em direção ao depósito) com faróis acesos e movimento suave.
* `UNLOADING`: Estaciona ao lado do depósito; a carroceria exibe a carga (palete de tijolos e sacos de cimento). O **Ajudante** vai até o caminhão para `conferir_entrega()`, enquanto o estoque no depósito é reposto.
* `DELAYED`: Se o caos **Atraso no Frete** for acionado durante `ARRIVING`, o caminhão reduz a velocidade/para antes do depósito com indicador visual de alerta (*"Atrasado"*).
* `DEPARTING`: Após a descarga, sai da cena pela direita/entrada e retorna para `OFFSITE`.


* **Geometria 3D sugerida:** Estilo *low-poly* compatível com os avatares (cabine azul/branca, para-brisa escuro, 4 ou 6 rodas, caçamba/carroceria de madeira aberta exibindo a carga dinâmica).

## 5. Modelo de Dados Atualizado (Contratos TypeScript)

```typescript
export type AgentId =
  | 'engenheiro'
  | 'mestre'
  | 'comprador'
  | 'pedreiro_1'
  | 'pedreiro_2'
  | 'ajudante';

export type ZoneId = 'zona_a' | 'zona_b' | 'laje' | 'deposito';

export interface ZoneState {
  id: ZoneId;
  label: string;
  rowCount: number;         // progresso independente (0 a 10 fiadas)
  lockedBy: AgentId | null; // controle de concorrência
  hasError: boolean;        // ex.: fora de prumo seletivo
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

```

## 6. Novos Indicadores no HUD e Logs

* **Progresso por Zona:** No HUD ou no Kanban, exibir `Zona A: X/10` e `Zona B: Y/10` para deixar claro o paralelismo real dos dois pedreiros.
* **Status da Entrega:** Indicador compacto quando o caminhão está em trânsito (`Caminhão: chegando` / `descarregando` / `atrasado`).
* **Conflitos evitados:** Contador simples no painel lateral registrando quantas vezes o Mestre resolveu disputa de zona ou priorizou o abastecimento do Ajudante.

---

