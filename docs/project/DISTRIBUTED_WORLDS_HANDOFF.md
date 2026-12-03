# Continuidade e recuperação — SpatialSeed P4A/P2P-02

Data de início: 2026-12-02. Objetivo: composição de mundos completos por linguagem e simulação modular local/distribuída. Leia primeiro `AGENTS.md`, `docs/project/DISTRIBUTED_WORLDS.md` e este arquivo. Use `git log -5 --oneline`, `git status --short`, `git remote -v`, `bash tools/seedctl context`, `bash tools/seedctl roadmap check`. Não use um HEAD lembrado como verdade atual. A base fixada do pacote é `e1f27f1dcac2689de9c1168964721514267e9d12` (0.2.0 R12/P3 PWA). A R12 permanece no commit `ed52066b450c51b7a1ce40e9fd8b536d92a77d9c` e na tag `gamebras-j2.1b-r12`. A main e o site não devem ser alterados nesta etapa.

## Arquivos e execução

`apps/distributed-lab-p4a/index.html`: interface P2P-01 adaptada, versão de rede P2P-02. `AgentPolicy.mjs`: validação e observação; `PolicyWorker.mjs`: adaptador para o Worker/Controller existentes. `test-policy.mjs`: invariantes puros. `test-ses.mjs`: teste do kernel e SES vendorizado. Sem bibliotecas externas novas. O código novo é um laboratório no mesmo repositório; ainda não está conectado ao documento ou GameRuntime 3D.

Instalador cria checkout independente em `$HOME/spatialseed-p4a-<timestamp>/candidato`, branch `experiment/distributed-worlds-p4a`; usa o mesmo commit-base, audita e testa, cria commit local se todos os gates passarem. Relatório em Downloads e patch de recuperação incremental na pasta do candidato (fora do repositório). A base deve estar disponível para reaplicar o patch. Nenhum push, merge, reset ou exclusão. Se a main remota divergir, interromper e revisar o novo HEAD; não forçar a base antiga. Se falhar, manter diretório e logs, não repetir aplicação às cegas.

```bash
# Execute no checkout candidato indicado no relatório.
python -m http.server 8932 --bind 127.0.0.1
# Em outra sessão Termux:
termux-open-url 'http://127.0.0.1:8932/apps/distributed-lab-p4a/?client=A'
termux-open-url 'http://127.0.0.1:8932/apps/distributed-lab-p4a/?client=B'
```

Se a porta estiver ocupada, selecione outra livre e use a mesma porta nas duas URLs. Abra abas distintas (ou navegadores diferentes). Aplique convite A, resposta B, resposta em A. Teste chat e movimento original. Com Auto desligado, no cliente A clique Calcular proposta e Aplicar passo; B deve mostrar o movimento. Faça o mesmo em B. Altere a posição em B antes de aplicar uma proposta de A; a proposta deve ficar obsoleta. Teste `return {dx:2,dy:0};` (rejeição). Envie texto semelhante a código no chat; não deve ser executado. Teste `return {dx:0,dy:0};` sem mutação. Repita com dois celulares quando possível. Registre dispositivo, rede, resultado de cada teste, rota ICE e RTT, sem compartilhar SDP ou credenciais. Se o navegador suspender aba em segundo plano, retorne a ela; não alegar simulação contínua.

## Recuperação e integração futura

O diretório experimental é descartável após preservar relatório, commit e patch. A recuperação não exige desfazer main. Para reproduzir, use clone isolado da base registrada e aplique o patch com `git am` após verificar SHA-256 e cabeçalho; nunca aplique sobre árvore suja. Se ainda não houver patch, pacote original e relatório reproduzem o incremento. Não se deve afirmar commit remoto ou aprovação visual só pela existência do patch. Após os gates, atualizar o status oficial em docs e roadmap usando o workflow existente (não editar projeções para esconder divergência). Próximo passo concreto: auditar o caminho real `SpatialPlanCommitService` → reducer → persistência, contratos de `parentId`, grupos e instâncias, e testes de regressão; planejar P4B com referências simbólicas e uma transação. Não introduzir um segundo grafo de cena nem um novo interpretador. Antes de uma promoção: regressões do editor, Gamebras R12/P3 e PWA; autorização explícita para push.

## Referências estáveis

Editor publicado: https://rogerioduarte.org/spatialseed-integrado/apps/web/ ; Gamebras: https://rogerioduarte.org/spatialseed-integrado/apps/gamebras-s147/?avatar=universal&domains185=0&room=demo:estacao . O laboratório desta etapa não foi publicado. Estado observado em conversa: usuário relatou teste P2P-01; critérios detalhados e testes móveis do P4A permanecem pendentes. O relatório gerado no Termux é a fonte de verdade para o estado do candidato, testes e commit.

## Atualização P4B1 (02/12/2026)

Base exata `c71705d69590ec50bb30263aab515ad263eebd3d`; build experimental `0.2.1 / 20261202-p4b1-peer-r1`. Leia seção 9 do documento principal. Candidato isolado com `git apply --check`, gates e commit local. O relatório do instalador indica o caminho, HEAD e testes reais; se algum falhar, não criar commit. O pacote fonte omitiu vendor e mídias, então o teste integral no checkout real é obrigatório. O teste `tools/test_distributed_p4b_contract.mjs` verifica compilação e transformações com fixture de registro e envelope; `tools/test_distributed_p4b.mjs` usa SES, registro de geometria, Sandbox, reducer, serializer e validator reais, incluindo projeção de instâncias após salvar. O instalador lê importmap para Three.js local. Os marcos canônicos existentes M0–M8 não são alterados; P4B1 é uma fatia experimental, não aceitação humana.

URLs: `http://127.0.0.1:8933/apps/gamebras-s147/?room=demo:estacao&avatar=universal&domains185=0&p2p=1&client=A` e a mesma com `client=B`. Abra dois navegadores/abas; clique P2P, gere convite A, importe e responda B, importe resposta e conclua A, volte ao jogo. Mova A e veja B; repita ao contrário; envie chat e teste desconexão. Para comparar a versão normal remova `p2p` e `client`. Não envie SDP em relatórios.

Autoria: abrir `http://127.0.0.1:8933/apps/web/?project=new`, console SpatialSeed. Executar em uma linha `program const g=spatial.group({name:"Sala",position:[3,0,0]}); spatial.create("box",{parent:g,position:[0,-0.1,0],scale:[5,0.2,4],collisionMode:"solid"}); spatial.create("box",{parent:g,position:[0,0.05,1],collisionMode:"sensor"});` e `plan commit`. Verificar filhos, mover grupo, salvar e reabrir. Em caso de dúvida consultar ajuda do console. O modo P2P não autoriza mutações do documento por rede.

Recuperação: preservar ZIP, relatório, patch e bundle incremental. Bundle exige o commit P4A local; este não está em main, por isso manter também o bundle P4A e sua base. Nenhum push automático. Próximos: testar navegadores, corrigir eventuais falhas; autoria P4B2 (domínios/semântica/instâncias), controle de agentes 3D via SES, autoridade compartilhada e transporte independente; manter PWA Gamebras adiada.

### P4B2 — retomada da linguagem

Base: P4B1 `ac10d048579b26f4e63cd43a60b0d9f1b149a777`. Build experimental `20261202-p4b2-language-r1` (0.2.2). WebRTC suspenso por decisão do usuário; presença 3D observada inicialmente em duas abas, handshake posterior não diagnosticado. Não reabrir investigação de rede sem solicitação. Foco atual: autoria de mundos. Instalação isolada, sem push. Consultório em `examples/procedures/consultorio-p4b2.ss`; abrir script no console, executar, `plan status`, `plan commit` separadamente. Verificar piso, paredes, abertura, mesa, mover grupo, salvar/reabrir. Consultar `runtime query scene.context.inspect {"scope":"roots","expandDescendants":true,"fields":["identity","hierarchy","semantic"],"limit":100}`. Teste de fixture `node tools/test_room_language_p4b2.mjs`; teste integral em `tools/test_distributed_p4b.mjs` com loader Three.js e SES locais. Próximo: contrato de domínios persistentes, contenção geométrica e portais; depois componentes funcionais e GameRuntime. Registrar resultado humano antes de promover à main.

### P4B3 — autoria espacial e distribuição experimental

Base humana validada P4B2 `83cb0edf490d7370323bbd23506e4212d55de282`, 28/28 gates e execução visual confirmada pelo usuário. P4B3 build `20261202-p4b3-authoring-r1`, versão 0.2.3, branch `experiment/distributed-worlds-p4b3`. Instalação isolada, patch e bundle incremental; relatório registra HEAD real. Prioridade explícita: entregar kit para outro agente autor de cenas/stages. Leia `docs/authoring/LANGUAGE_SPEC.md`, `LANGUAGE_API.json`, `AUTHORING_GUIDE.md`, `AGENT_AUTHORING.md` e `examples/procedures/ubs-p4b3.ss`. Domínio é volume local persistido em assembly do InstanceGraph; contenção de ponto/origem via `scene.domain.contains`, não colisão nem ocupação. Não há portal funcional ainda. Próximos: portais, consultas de ocupação, recursos reutilizáveis, depois autoria de comportamento e fases. WebRTC preservado, investigação suspensa (presença inicial observada, erro JSON/handshake posterior sem causa confirmada). O teste visual do P4B3 é pendente até confirmação explícita do usuário.

Publicação opcional separada: fonte em `experiment/distributed-worlds-p4b2` ou `experiment/distributed-worlds-p4b3`, site em prefixo novo e imutável `spatialseed-experimental/p4b2/` ou `spatialseed-experimental/p4b3/`. Não alterar a main do SpatialSeed nem `spatialseed-integrado/` ou Gamebras R12. A main do site recebe apenas arquivos no prefixo novo; backup antes do push. A publicação precisa ser autorizada explicitamente por `--publish`; o relatório deve confirmar os dois pushes e verificação HTTP, que pode demorar por deploy Pages. Não divulgar SDP. HTTPS permite testar clientes em dispositivos distintos; não resolve sinalização ou NAT automaticamente. Se push parcial, inspecione refs e proveniência antes de repetir. Para recuperar, clone a branch experimental publicada, ou use base + bundle incremental preservado. A versão estável não exige rollback para abandonar um experimento.

### P4C — checkpoint interno de fundação

Base canônica confirmada: P4B3 `e7cd804febbaf4c6fbf6e7db7eca99388577f63e` (34 gates no relatório do Termux; validação visual não confirmada). Aplicar somente no checkout limpo existente, sem novo clone, bundle completo, publicação, push ou troca de branch. O commit local e o pequeno patch são suficientes para recuperar a alteração; conservar os backups anteriores. Não promover ou publicar o checkpoint isolado: conservar a identificação pública de P4B3 até o marco funcional P4C. Usar porta nova 8936 na eventual prévia local para não misturar caches de PWA da porta 8935. As medições antes/depois e todos os gates serão registrados pelo instalador. Se um gate falhar, manter a alteração staged e relatório; não repetir nem resetar automaticamente.

Primitivas: `DependencyIndex` (adjacência reversa comum), `DependencyVersions`, `IncrementalPropertyGraph`, `EvolutionResult`, `TemporalRuntime`, `TemporalExecutionController.step(t)`, `WorldDelta`, `WorldSnapshot`. Teste `node tools/test_p4c_foundation.mjs`; verificar também `node tools/test_event_driven_temporal_runtime.mjs` e a suíte de regressão com vendor. Próximo passo dentro do mesmo marco: expor entidades abstratas e componentes opcionais, estado inicial e evolutivo, operadores descritos serializavelmente e eventos ao interpretador SES, com sessão independente de `game.start`. Identificar explicitamente papel e controlador de personagem quando existir. Critério P4C: modelos logístico e de filas pela linguagem sem renderer, e regressão do jogo com personagem. Não criar outra linguagem, scheduler ou esquema paralelo. WebRTC e publicação continuam suspensos. Mudanças grandes de escopo exigem decisão explícita do usuário com implicações. Kit de autoria atual não anuncia `system.*` ainda.

### P4C — sistemas dinâmicos, CLI experimental

Base real confirmada pelo autor: `5792067153146272a0a494306f751a7d197c0186`,
branch `experiment/distributed-worlds-p4b3`, 30/30 gates; checkout limpo.
Próximo checkpoint local: `system.define` autorizado no CLI SES dedicado,
`SimulationSessionState` compartilhada com o GameRuntime e `DynamicSystem`
como composição de temporal, interações e grafo incremental. Casos de aceitação:
população, fila e oito modelos clínicos originais Gamebras. Consulte
`docs/authoring/DYNAMIC_SYSTEMS.md`. Integração gráfica e persistência no
projeto pendentes; não promover a versão pública ou alterar WebRTC. Aplique no
mesmo checkout, compare benchmarks, não crie clone ou bundle intermediário.

## P4C — sistemas dinâmicos e bancada visual
Checkpoint Termux confirmado: `8f2d6354cecf46cebb0ef035e23d80ea616d5dcd`, branch `experiment/distributed-worlds-p4b3`, 37/37 gates, 11 trajetórias/81 comparações com SES real. Benchmark ARM64: lote 32 campos 1,755396 → 0,054240 ms; consulta 200 objetos 7,132899 → 7,157934 ms; WorldDelta 10000 729,809010 → 748,434427 ms; 10000 operadores ativos 147,643750 → 140,403959 ms. Baseline 11 rotas: preparação 191,55 ms; execução 177,11 ms; RSS final 193634304 bytes, não pico.
Bancada visual candidata: botão Sistemas no editor, Worker SES e DynamicSystem compartilhados; exportação Markdown consolidada. Sem persistência conjunta no projeto, sem geometria associada ao personagem e sem stage completo. Validação humana pendente. Nenhuma publicação. Para continuidade, consultar também AGENTS.md e os contratos de autoria.

## P4C — projeções dinâmicas e Wilson

Base confirmada em relatório Termux: `1878f40a80b6101bee0f5489fa8ca7a5bb23805d`,
32/32 gates, branch experimental existente, árvore limpa. Bancada anterior:
preparação clínica 177,78 → 176,06 ms; execução 172,35 → 173,21 ms; lote de
32 campos 0,053948 → 0,050927 ms. O usuário confirmou renderização da câmara
estática de autoria externa, não seus testes de contenção/persistência.
PWA local falhou ao abrir sem servidor e voltou a funcionar com servidor;
não houve diagnóstico de causa nem teste offline completo. Usar nova porta
8939 para prévia, sem limpar caches ou dados do usuário. Não publicar.

Incremento candidato: `examples/systems/wilson.ss`, projeção genérica de
histórico e controle de reprodução/pausa na bancada. Nenhuma mudança no núcleo
matemático ou no contrato system.define. Testar com SES real e verificar no
navegador. Próxima convergência: vincular propriedades evolutivas a ocorrências
geométricas por projeções declarativas, persistir a associação no documento
canônico, testar hospital/diabetes e Wilson. Não criar outro grafo de cena.
A autoria de um modelo científico mais quantitativo exige referência física,
unidades, parâmetros e critérios de validação; manter isso fora da engine.

## P5A candidato — integração de ambiente interativo

Base Termux confirmada `3b6dd04d99c51e452c0b731431635a6ad14b07a5`, 36/36 gates,
Wilson SES real (120 passos em mediana 94,65 ms no Android, sem renderer).
Primeiro incremento P5A: `docs/authoring/INTERACTIVE_STAGES.md`. Reutiliza
`program.plan.prepare/commit`, `DynamicSystem`, `game.start/stop` e visual
transitório nativo; vincula estado a controles e projeções. O Wilson da bancada
continua independente. Não alterar main, WebRTC ou publicação estável; não
confundir teste de contrato com validação do modo jogo e gestos no navegador.
Persistência de vínculos, hospital completo e campanhas são pendências. Regenerar
handbook, manter benchmarks antes/depois e registrar HEAD real no relatório.

### P5B-1

Base real informada e publicada: `b33c6c128cf5efe6bd7f78248a77062b2aacde61`, branch local `experiment/distributed-worlds-p4b3`, checkout `~/spatialseed-p4b3-20261202-111511-661176/candidato`. Patch incremental verifica HEAD, hashes e árvore limpa; sem clone, push ou merge. Teste na porta local 8942 para evitar confundir cache P5A. `apps/web/systems/orbital.stage.json` e Wilson demonstram controle direto e SVG. Verifique contrato `INTERACTIVE_STAGES.md`, regressões, medição antes/depois, `stage.svg` e touch no Android. Atualize documentação de capacidades e aceite visual antes de nova promoção. Estado candidato; não declarar validação de navegador.

### P5B-R2 (candidato)

Relatórios reais P5B: HEAD e7aebac1a9ef35bc76bc2343770473387f23d856; 51/51 gates; hashes e servidor local 8942 corretos. Falhas humanas: PWA antiga, offline import dinâmico, SVG difícil de localizar e raposa em jogo. R2 corrige identidade de build, política de cache e acesso SVG, muda avatar padrão para receita existente e bloqueia avatar em sessão direta. Não confundir correções com aceitação visual. Não apagar dados, PWA ou projetos, não publicar sem teste. Convergência completa do editor ainda não implementada.


### P5B-R3 — barreira de projeção (correção candidata)

A confirmação da geometria agenda projeções incrementais. Antes de iniciar o jogo e capturar alvos do stage, o host drena a fila existente pelo `SceneProjectionScheduler.flushPending()`, sem reconstrução forçada da cena, relógio adicional ou alteração de autoridade. O diagnóstico de alvos ausentes informa IDs. A geometria confirmada continua no documento em caso de falha; não repetir a importação sobre a mesma cena sem verificar duplicações. Build `20261202-p5b-stability-r3`, mesma versão de linguagem. Validação humana em Android pendente.

### O1/O2 — cache de poses do ambiente interativo

Candidato experimental `20261202-p5b-o2-r1`. Cada sessão mantém um cache local de transformações por alvo. Os valores resolvidos de translação, rotação, escala e origem determinam a reutilização da matriz; alterações apenas de visibilidade reutilizam a mesma matriz. As referências continuam sendo lidas e validadas a cada amostra; não se trata ainda de invalidação O(k) dirigida pelo grafo. As poses são tratadas como somente leitura pelos consumidores internos. O reset limpa o cache e o encerramento libera a sessão. Nenhuma alteração de semântica, física, relógio ou contrato de autoria. O relógio de passo fixo, a interpolação visual e a otimização interna de camadas do renderer continuam planejados. Medição pareada: `tools/benchmark_stage_pose_cache_o2.mjs` (9/69/128 vínculos, diferentes frações ativas), mais o benchmark P5B anterior. Teste humano Android pendente.

### O4 — agendamento de passos por prazos monotônicos

Candidato experimental `20261202-p5b-o4-r1`. O adaptador de ambientes interativos usa `performance.now()` para programar prazos absolutos de `intervalMs`; o tempo do modelo continua avançando apenas por `DynamicSystem.advance(1)`. Um passo por callback, sem sobreposição, com recuperação limitada: dívida de quatro intervalos ou mais é descartada; após quatro callbacks consecutivos atrasados, o próximo prazo é reancorado. Pausa/reset/stop invalidam callbacks antigos; retomada começa em um novo prazo. A execução manual mantém sua semântica. Sob sobrecarga, suspensão ou throttling, não há garantia de sincronismo com o tempo real, e não se saltam estados do modelo. Nenhuma mudança de contrato, colisão, física, renderer, grafo ou núcleo temporal; O5 interpolação continua adiada. Benchmark `tools/test_stage_clock_o4.mjs --benchmark` usa os mesmos 20 passos de Wilson e carga artificial de apresentação de 8 ms, antes/depois, sem WebGL. Aceitação visual Android pendente.

### G2a — polígono livre preenchido

Build `20261203-g2a-planar-r1`. No workspace de desenho 2D, escolha Polilinha, Preenchimento e Fechar polilinha. Três ou mais vértices distintos em um contorno simples permitem criar uma superfície, inclusive côncava, pelo provider `shape` existente. O plano ativo, a posição, a orientação e o esboço semântico são preservados. O fechamento repetido no ponto inicial é removido para o preenchimento. Autointerseções, arestas degeneradas e sobrepostas são rejeitadas com tolerância numérica; não se trata de um predicado exato. Prévia com dois pontos permanece aberta. Polilinhas abertas, traços de tubo, retângulos e polígonos regulares mantêm o comportamento anterior. Contorno e preenchimento independentes, aparência SVG, edição posterior dos caminhos e as booleanas/sculpt ainda não foram implementados. A validação simples de interseções tem custo quadrático no pior caso; monitorar contornos grandes. Não há novas dependências de runtime. Teste `tools/test_planar_fill_g2a.mjs --vendor` mede criação de descritores, não FPS.

### G2a R2 — interação da polilinha

Build `20261203-g2a-planar-r2`. Vértices confirmados no pointerup de um toque isolado com tolerância de 8 pixels CSS; arrastos e gestos de navegação não acrescentam pontos. Gestos de dois/três dedos preservam os vértices aceitos e usam ToolGestureNavigation existente. Prévia transitória com segmentos lineares e marcadores, coordenadas no plano fixo; hover de mouse separado, sem reconstrução de tubos. O botão Concluir publica uma única geometria; Desfazer ponto retira o último vértice e Cancelar descarta o rascunho. A faixa contextual recebe estados diretamente do controlador, fora da barra rolável. Continuidade, quando habilitada, mantém a ferramenta para um novo desenho. A geometria persistente de traços continua sendo tube; não foi corrigida nesta fatia a amostragem final dos tubos, o contorno planar independente, nem a edição posterior dos vértices. Sem mudança dos contratos persistentes ou novas dependências. Teste de gestos com canvas sintético, não substitui o teste multitouch real.

### G2.0b — convergência topológica (primeira fatia)

Build `20261203-g20-topology-r1`. Em `MeshTopologyOperations`, weld e collapse reutilizam a mesma compactação de índices, eliminando apenas os vértices absorvidos, preservando os demais pontos isolados, remapeando faces/arestas e selecionando o resultado por identidade de índice, não por proximidade. Delete com removeUnused=false preserva todos os vértices não excluídos. A política de limpeza explícita e o default removeUnused dos outros operadores continuam inalterados. O grafo sem faces já é suportado por este núcleo. IDs persistentes e mapas de linhagem gerais ainda não foram implementados. G2a R2 corrigiu os gestos mas foi rejeitado na aceitação visual: o traço final ainda é tube. Nenhuma alteração no renderer nesta fatia; não é uma correção visual do desenho planar. `tools/test_topology_convergence_g20.mjs` contém 13 casos, oito regressões reproduzidas na base e benchmark CPU com 128 vértices. Sem dependências adicionais.

### G2.1a — fronteira conceitual de pontos e arestas

Build `20261203-g21a-graph-r1`. BufferGeometryProvider preserva índices explicitamente vazios; a projeção não pode inferir triângulos a partir de pontos soltos. MeshEditController usa o descritor buffer existente, sem conversão visual, e inicia grafos sem faces com removeUnused=false e política de coincidência independente. SpatialReferenceResolver reutiliza topologyOf e orderEdgeChain, consome buffer diretamente e admite cadeias fechadas como perfis. Topologia calculada uma vez por resolução; não materializa Three para entradas buffer. Perfis continuam sujeitos às verificações existentes de planaridade e degeneração; validação geral de autointerseção, orientação de perfis e furos fica pendente. Não altera os serviços explícitos de tubo, extrusão, revolução e varredura. O renderProfile legado ainda classifica buffers sem faces como open-surface; a projeção persistente de pontos/linhas, classificação completa por dimensão, identidade persistente e substituição do controlador planar ficam para G2.1b e etapas seguintes. Não é uma correção visual da polilinha antiga. Dois conversores de buffers Three para descritores de superfícies ainda existem; consolidar no limite arquitetural apropriado, não introduzir terceiro. Teste test_graph_boundary_g21a.mjs inclui oito casos e benchmark de extração de contorno triangular com a mesma carga. Sem novas dependências.

### G2.1b — edição dos caminhos geradores de tubos

Build `20261203-g21b-path-controls-r1`. O controlador de edição já possuía grafo de controle do tubo, mas a entrada no renderer exigia um batch convencional; tubos opacos em BatchedMesh eram rejeitados. O renderer passa a admitir o recurso heterogêneo único, não conjuntos de traços, e mantém a política de visibilidade existente. A sessão edita pontos/arestas do gerador com o operador topológico comum. A projeção do tubo usa o mesmo descritor que o commit. Durante o arrasto mostra apenas o grafo; ao soltar reconstrói o tubo pelo provider existente. Coincidência independente e deformação proporcional desligada por padrão no caminho. Faces não são componentes do gerador. Divisão topológica inicialmente só em polilinha aberta, com reconstrução da sequência pela conectividade existente; demais operações topológicas bloqueadas até terem contrato paramétrico adequado. Curvas Bézier, Catmull-Rom e polilinhas fechadas admitem transformação dos controles sem alteração de conectividade. Undo, redo, cancelar e commit existentes. HUD e painel informam o contexto e a indisponibilidade de operações incompatíveis. Não é edição de malha livre do tubo, não é relação persistente entre dois objetos distintos, não substitui ainda o desenho planar antigo. Validação visual e de WebGL obrigatória no Android. Sem novas dependências.

### G2.1c — traços desenhados e abertura do painel

Build `20261203-g21c-drawn-controls-r1`. O comando path.stroke.create cria stroke-bundle, inclusive para um único traço. A edição desse objeto agora usa os controles geradores do mesmo núcleo de caminhos e preserva ID do traço e chunk, parâmetros, origem e âncora. O renderer resolve o recurso heterogêneo pelo ID do chunk e mantém a política de visibilidade na reconstrução. Conjuntos de múltiplos traços fundidos continuam bloqueados explicitamente até seleção individual de traços, sem conversão destrutiva em malha. O painel Editar usa o callback de abertura existente também para Materiais e luzes. O desenho planar antigo ainda não foi substituído; validação visual pendente.

### P1c.2 — 20261203-p1c2-storage-r1

P1c.2: persistência híbrida opcional SSLAB2 (.ssbin), abertura por assinatura, JSON legado preservado; codec e leitura regional seletiva SSREG1 testados no Node. Aceitação Android/PWA pendente. Pausar expansão da persistência; priorizar regressão do Laboratório 3D (Falha não tratada no Worker). Retomar P1c.3: residência hierárquica ligada à autoridade espacial/ScaleWindow, dependências, carregamento seletivo e escrita incremental, deduplicação global; P2: quantização tolerada; P3: precisão arbitrária e expressões exatas; P4: operações adaptativas. Preservar geradores e relações, sem duplicar interpretadores.
