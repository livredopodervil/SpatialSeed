# SpatialSeed — mundos computacionais e simulação distribuída

**Especificação preliminar P4–P6 / laboratório P2P-01** · 2026-12-02
Base de referência informada pelo relatório de publicação: SpatialSeed 0.2.0, build `20261201-r12-p3-pwa-r1`, commit `e1f27f1dcac2689de9c1168964721514267e9d12`. A publicação desta base foi confirmada no relatório do usuário; o HEAD atual do ambiente de desenvolvimento deve ser conferido antes da integração.

## 1. Decisões e motivação da conversa

O SpatialSeed deve evoluir de uma linguagem de composição geométrica para uma linguagem de composição de mundos computacionais, com entidades, espaços, referenciais, relações, componentes, restrições, processos e eventos. O Gamebras 3D é a aplicação de referência e deve preservar as capacidades já adquiridas na R12/P3. O editor, a linguagem e o jogo devem compartilhar os contratos do documento autoritativo, não duplicar o modelo espacial. O motor e o renderer não são a mesma coisa: a aparência é projeção; a física e o comportamento também são projeções/evoluções de estado com autoridade explícita.

Separar quatro relações: hierarquia de transformação, contenção espacial, interação física e semântica funcional. Um objeto pode estar dentro de um cômodo sem ser filho no grafo de transformação. Um agente não é seu avatar. Um domínio espacial não precisa coincidir com uma máquina ou partição de rede. Os contratos devem permitir execução no mesmo processo, em workers, em máquinas distintas e por implementações em linguagens distintas.

## 2. Modelo matemático

Um mundo lógico W = (E,D,F,G,R,C,S,P,H) compreende entidades identificáveis E, domínios D, referenciais F, geometria G, relações tipadas R, componentes e restrições C, estados admissíveis S, processos/simuladores P e história causal H. Transformações entre referenciais compõem-se como T_ki = T_kj ∘ T_ji; as transformações invertíveis formam um grupoide sob as condições usuais. Portais não precisam ser isomorfismos afins. O documento autoritativo define o mundo inicial; uma sessão define uma evolução específica; projeções não substituem o documento.

Um simulador i possui estado S_i, entradas X_i, saídas Y_i e evolução Φ_i: S_i × X_i × R_{≥0} → S_i × Y_i. A composição por portas tipadas pode ser interpretada como um sistema aberto acoplado. Processos podem avançar em ritmos diferentes; tempo físico, tempo de simulação, tempo local e ordem causal não são equivalentes. A relação causal de Lamport é uma ordem parcial, não um relógio físico. Autoridade α(e,c,t) identifica o processo autorizado a modificar o componente c da entidade e em t. Mudanças de autoridade e operações que preservem invariantes de recursos exclusivos exigem coordenação. Não se presume consistência global de réplicas durante uma partição de rede.

No laboratório P2P-01, cada cliente possui o estado (x,y,k) ∈ {0,…,14} × {0,…,9} × N, onde k é o contador de passos. A operação de movimento soma um deslocamento e limita coordenadas ao domínio. Cada cliente possui autoridade exclusiva sobre seu próprio agente; o outro mantém uma réplica observacional. As operações independentes sobre os dois agentes comutam. Não há colisão entre agentes, sincronização do relógio global, transferência de autoridade ou simulação física compartilhada. Esse recorte é intencional para isolar o transporte antes de modificar o GameRuntime.

## 3. Arquitetura e reutilização

Priorizar módulos já existentes: math-affine, spatial-frames, runtime-api, script-runtime, SpatialPlanningFacade, SpatialPlanCommitService, SceneContextQuery, interaction-runtime, game-runtime, renderer-three e appearance-runtime. Os nomes e as responsabilidades foram discutidos na análise anterior; validar os contratos e versões efetivos no checkout real antes de implementar. Preservar o sandbox SES e a atomicidade dos planos. Não duplicar a hierarquia, a persistência, o renderizador nem a física.

| Problema | Reuso proposto | Decisão |
|---|---|---|
| Transformações, grafos, persistência | Módulos SpatialSeed existentes | Auditar e generalizar |
| Contratos | Validadores existentes; JSON Schema/Ajv se insuficientes | Avaliar, evitar duplicação |
| Testes de invariantes | fast-check | Avaliar em desenvolvimento |
| Física | GameRuntime; Rapier como backend alternativo | Não substituir a física atual |
| Navegação | Recast/Detour | Adiar até lacuna comprovada |
| Comportamentos | InteractionRuntime; XState se necessário | Reusar primeiro |
| Comunicação local | MessageChannel / Worker | Nativo do navegador |
| Rede P2P | WebRTC DataChannel | Primeiro experimento, sem biblioteca adicional |
| Sinalização | Troca manual de SDP; depois serviço mínimo WebSocket | Não usar commits/issues como mensageria |
| Retransmissão | TURN, quando necessário | Configurar e testar separadamente; sem credencial fixa no cliente |
| Federação / multiplayer | NATS, Colyseus, HELICS, FMI/FMPy | Avaliar após contratos locais |
| Autoria colaborativa | Yjs/CRDT | Não confundir com consistência da física |

Não instalar bibliotecas apenas por antecipação. Fixar versões, hashes e licenças quando adotadas; validar integração, desempenho e funcionamento offline quando aplicável. Não tornar CDN ou servidor externo obrigatório para o modo local.

## 4. P2P-01: descoberta e mensagens

GitHub Pages entrega HTML, CSS e JavaScript estáticos. Dois clientes que baixam o mesmo conteúdo não descobrem um ao outro automaticamente. WebRTC precisa de sinalização inicial: A cria oferta SDP, B aceita e devolve resposta SDP, A aplica a resposta. Usamos coleta ICE completa (não trickle) para reduzir a troca a duas mensagens. STUN é opcional (desativado inicialmente); o serviço Google indicado é externo e sua disponibilidade não é garantida. TURN não está implementado. IPv4/IPv6 são selecionados por ICE; um endereço IPv6 público não garante alcançabilidade por causa de firewalls, políticas de rede e navegador. Se não houver rota, a conexão falha. O meio de sinalização deve ser privado e autenticado por quem participa; SDP contém parâmetros de conexão, potencialmente endereços de rede. O canal usa DTLS/SCTP; IDs aleatórios de sessão não constituem autenticação de pessoa.

Protocolo experimental JSON: `{v, world, session, from, to, seq, type, payload}`. `v` identifica o contrato, `world` o cenário, `session` a instância do mundo, `from` e `to` os participantes, `seq` um contador de mensagens por remetente. Tipos permitidos: `hello`, `state`, `chat`, `ping`, `pong`. O receptor valida envelope, sequência, limites do estado e tipo de mensagem. Recebe somente estado do agente remoto; nenhuma mensagem executa código ou comandos arbitrários. IDs de sessão e cliente são aleatórios de 128 bits. A troca manual vincula os IDs ao convite e à resposta. O DataChannel é confiável e ordenado nesta versão. O contador não é um relógio global nem um protocolo causal geral. Não há reconexão automática, persistência ou validação contra um adversário que modifique seu próprio cliente. A fila possui limite; sob congestionamento podem ser omitidos estados intermediários. Manter a página em primeiro plano para evitar suspensão do navegador móvel.

Para integração futura: envelope versionado com ID de mensagem, ID de mundo, ID de sessão, remetente autenticado, destinatário/tópico, revisão do documento, tipo, tempo de simulação, dependências causais, sequência, payload validado. Separar intenção (pedido), evento (fato aceito) e observação (projeção). Separar transporte de protocolo. Não permitir que mensagens externas deleguem permissões ao Worker SES ou acessem renderer/documento diretamente. Incorporar idempotência, deduplicação, autorização e limites de recursos por tipo de mensagem. Para entrada automática por sala, usar sinalização autenticada e temporária, sem expor tokens GitHub nem TURN no frontend; avaliar serviço próprio ou biblioteca madura. TURN retransmite tráfego quando necessário e não equivale a conexão direta.

## 5. Plano de codificação revisado

### P2P-01 — laboratório imediato (independente)

HTML único com dois agentes, convite/resposta, estado remoto, mensagens de texto, RTT e identificação da rota ICE quando exposta pelo navegador. Sem câmera/microfone, sem serviço de sinalização obrigatório, sem modificações no editor ou na publicação Gamebras. Testar em duas abas/dispositivos, depois na mesma Wi-Fi e em operadoras distintas. O laboratório é um protótipo de transporte e autoridade por agente, não um mundo Gamebras integrado.

### P4 — composição integral de mundos

Auditar checkout, documentação, AGENTS.md, `bash tools/seedctl context`, `bash tools/seedctl roadmap check`, testes e contratos. Generalizar planos de autoria para operações heterogêneas, referências simbólicas entre entidades novas, hierarquia, grupos, instâncias, domínios, volumes e componentes semânticos/físicos. Ordenar dependências, detectar ciclos, validar todo o plano antes da primeira mutação, aplicar atomicamente pelos comandos públicos. Expor consultas para percepção e gerar uma cena completa por procedimento. Persistência e reabertura devem preservar invariantes; testar regressões da R12/P3.

### P5 — Gamebras e simuladores locais

Reusar GameRuntime, InteractionRuntime e serviços existentes. Separar documento/sessão/projeção, definir interfaces de simulador, portas de mensagens, autoridade por componente, coordenação temporal e agentes. Reproduzir a Estação R12 pela linguagem sem perda de funções; expor modo jogo no editor e manter aplicativo independente. Usar transporte local em memória ou MessageChannel antes de conectar WebRTC. Dois simuladores independentes devem consumir o mesmo contrato; começar com posição de agentes separada, depois física de autoridade única para objetos compartilhados. Não replicar colisões entre dois clientes como se fossem fatos independentes.

### P6 — rede e federação

Adaptar o transporte WebRTC ao protocolo de P5, incluir autenticação/autorização, descoberta automática, reconexão, snapshots, sequência/causalidade e controle de latência. Provar sincronização de mundo por ID e revisão; aceitar somente estados autorizados. Testar perda, atraso, duplicação, reordenação, desconexão e transferência de autoridade. Se necessário, introduzir relay TURN ou servidor autoritativo. Demonstrar um simulador Python em outro computador trocando mensagens com a mesma entidade. Avaliar NATS, Colyseus, HELICS e FMI conforme a necessidade. Para jogos com física compartilhada: decidir explicitamente host autoritativo, partição de autoridade ou lockstep determinístico; não presumir que P2P implica consistência forte.

## 6. Critérios de aceitação e governança

O laboratório passa quando dois clientes distintos compartilham o ID de sessão, reproduzem a movimentação em ambos os sentidos, trocam texto e medem RTT. Registrar navegador, rede, tipo de rota e eventual falha, sem compartilhar SDP nem endereços IP. Confirmar que as duas visualizações mantêm os mesmos pares de coordenadas (local/remoto invertidos); desligar/reiniciar e verificar que a sessão termina. Testar rede local sem STUN, rede diferente com STUN opcional e documentar se TURN é necessário. Não declarar IPv6 comprovado sem estatística do par selecionado.

Antes de alterar main: comparar a base real, preservar staging e backups, branch experimental, commits temáticos, executar gates e testes funcionais móveis, comparar com versão publicada e só promover com aprovação. O laboratório não autoriza integração, publicação remota ou substituição da aplicação. O publicador opcional acrescenta somente uma página independente ao site, com backup remoto e push normal explicitamente solicitado por argumento. Não altera a main do SpatialSeed, R12, Gamebras ou a PWA existente.

## 7. Referências

- WebRTC Data Channels: RFC 8831, https://www.rfc-editor.org/rfc/rfc8831.html
- WebRTC Transports: RFC 8835, https://www.rfc-editor.org/rfc/rfc8835.html
- ICE: RFC 8445, https://www.rfc-editor.org/info/rfc8445/
- WebRTC: https://webrtc.org/getting-started/peer-connections
- MDN: https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Using_data_channels
- GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- Lamport, Time, Clocks, and the Ordering of Events in a Distributed System (1978): https://www.microsoft.com/en-us/research/publication/time-clocks-ordering-events-distributed-system/
- FMI: https://fmi-standard.org/docs/3.0.2/
- HELICS: https://github.com/GMLC-TDC/HELICS
- Bibliotecas candidatas: https://github.com/dimforge/rapier · https://github.com/isaac-mason/recast-navigation-js · https://github.com/statelyai/xstate · https://github.com/ajv-validator/ajv · https://github.com/dubzzz/fast-check · https://github.com/nats-io/nats-server · https://github.com/colyseus/colyseus · https://github.com/yjs/yjs · https://github.com/CATIA-Systems/FMPy

## 8. Atualização de decisão — P4A / P2P-02 (02/12/2026)

O usuário informou que realizou o teste P2P-01 com um celular. Não foram fornecidos logs da rota, RTT, tipo de endereço, nem testes entre operadoras; não inferir aprovação de IPv6, TURN ou rede externa. O objetivo autorizado é iniciar a integração da linguagem e da comunicação, documentando os passos de recuperação. Preservar a main publicada e o Gamebras R12/P3. O pacote P4A começa por uma fatia vertical: um procedimento SpatialSeed calcula a intenção do agente a partir de uma observação limitada do mundo local e remoto. A linguagem roda no Worker SES existente; o host revisa a proposta e, somente após confirmação humana, executa um passo unitário local e usa o DataChannel já implementado no P2P-01. Não existe eval no host, import de código remoto, acesso à rede pelo procedimento, nem commit de documento por mensagem.

### Requisitos verificáveis

- R1: manter a troca de convite/resposta, movimento manual, chat e diagnóstico do P2P-01; clientes P2P-02 só pareiam com o mesmo protocolo.
- R2: dois agentes têm identidades separadas e cada host só altera seu próprio agente. O estado remoto é uma observação, não uma ordem.
- R3: passar ao Worker apenas os IDs e posições/ticks limitados. `allowedCommands=[]`; nenhuma capability de criação, rede ou documento. Executar com timeout de 5 s.
- R4: retorno exclusivamente `{dx,dy}`, inteiros com `|dx|+|dy|<=1`. Sem efeitos durante cálculo. Revisar antes de aplicar; rejeitar mudança de sessão ou de qualquer estado observado. O código editável pertence ao operador local; nunca interpretar chat ou SDP como código.
- R5: o mesmo contrato pode ser chamado independentemente do transporte; manter protocolo versionado, sequência por remetente e limites. A ordem parcial causal geral e entrega confiável de efeitos são etapas futuras.
- R6: criar somente arquivos novos e link de continuidade em AGENTS.md; não modificar editor, física, PWA, Gamebras nem dependências. Branch isolada; testes e commit local; sem push. Não declarar o laboratório uma cena 3D nem um sistema multiplayer final.
- R7: manter documentação, testes, patch e relatório com commit-base, hash, etapas, limitações e comandos de execução. Falha de gate bloqueia commit, preserva cópia para diagnóstico.

### Contratos verificados na base pública

- `packages/script-runtime/src/ProgramWorkerKernel.js`: calcula programa síncrono, injeta snapshot e capabilities conforme comandos permitidos; plano resulta em `result.value`.
- `ProgramWorker.js`: usa SES vendorizado, Compartment e harden. `createBrowserProgramWorker.js` e `ProgramRunController.js`: Worker descartável, protocolo, timeout e consumo de plano. P4A reutiliza estes arquivos sem alterá-los.
- `DisposableProgramRun.js`: lista de comandos, handles, revisão e versão de plano. `SpatialPlanningFacade.js` e `SpatialPlanCommitService.js`: criação geométrica e validação/commit. O próximo P4B auditará o reducer, comandos de hierarquia, persistência e permissões antes de generalizar. Não confundir `parent` como campo de geometria com uma relação real.
- `SceneContextQuery.mjs`: observações limitadas do documento. O laboratório P4A usa somente observações de dois agentes 2D; a ligação à consulta da cena 3D é futura.

Fontes da base: https://github.com/livredopodervil/SpatialSeed/tree/e1f27f1dcac2689de9c1168964721514267e9d12/packages/script-runtime/src e https://github.com/livredopodervil/SpatialSeed/blob/e1f27f1dcac2689de9c1168964721514267e9d12/packages/runtime-api/src/SceneContextQuery.mjs .

### Sequência incremental revisada (poucas entregas, checkpoints internos)

| Etapa | Entrega e aceitação | Estado inicial |
|---|---|---|
| P2P-01 | Laboratório WebRTC, usuário relatou teste local | Protótipo anterior; sem evidência de conexão externa |
| P4A/P2P-02 | Procedimento no Worker real, proposta de ação, observação remota e envio de estado | Código do laboratório preparado, testes puros executados; gates reais e teste móvel pendentes |
| P4B | Generalizar plano de autoria existente: handles, dependências, grupos, instâncias, componentes; um ambiente persistente criado atomicamente | Planejado |
| P5A | Aplicar contratos de agentes e simuladores ao GameRuntime/InteractionRuntime; uma cena R12 autorada pela linguagem; modo jogo | Planejado |
| P5B/P6A | Dois clientes 3D, movimento de agentes independentes, réplica visual remota, autoridade única sobre objetos compartilhados; reconexão | Planejado |
| P6B | Simulador externo em Python, descoberta automática, TURN se necessário, autenticação, consistência e eventos causais | Planejado |

P4B e P5A são as próximas fatias do mesmo projeto, não uma reescrita do núcleo. P4A foi antecipado para provar a interface entre linguagem, processo e transporte. Antes de incorporar novos módulos de rede, medir a reutilização real e manter execução local sem serviço externo. PWA independente do Gamebras adiada até estabilização dos contratos. Não promover o candidato sem teste humano e revisão explícita.

## 9. P4B1 — autoria hierárquica e presença 3D antecipada

Base confirmada no ZIP: `c71705d69590ec50bb30263aab515ad263eebd3d`, P4A, 11 gates aprovados no Termux; teste humano P4A/RTC externo ainda não comprovado. A pedido do usuário, antecipar presença multiplayer de P5B. Este incremento é experimental e não altera main. Sem dependências novas.

**Autoria:** `spatial.group({name,position,rotation,scale,parent})` emite a mesma capability de criação, com nó lógico `group`; `spatial.create(type,{parent,collisionMode,...})` aceita handle de grupo anterior do mesmo plano ou ID de grupo ordinário existente. As transformações de filhos são locais. `collisionMode` é `solid`, `sensor` ou `none`, usando `game.collisionMode` nativo. Proíbe geometria/material no grupo, pai inexistente, referência futura/cíclica, placement junto a pai e revisão obsoleta. O reducer `selection.duplicate` já valida a hierarquia e aceita o lote atômico; reutiliza catálogo de aparência, seleção e serialização. Não cria grafo paralelo. Instâncias de montagem, domínios, portais, semântica extensível, capacidades de agentes 3D e planos mistos seguem pendentes.

**Presença:** opção `p2p=1&client=A|B` da Estação, `domains185=0`, sem layout draft, sem NPC autônomo nem ações especiais de móveis/escala. Cada cliente usa GameRuntime real e sandbox local independente; os spawns têm x distintos. O DataChannel manual deriva do fluxo P4A; o envelope P4B1 é incompatível com P4A e contém versão, SHA-256 de cena/assets, sessão, remetente, destinatário, sequência e tipo (`hello`, `pose`, `chat`). O hash exclui somente a posição de spawn local do médico; ambos os clientes exigem o mesmo mundo inicial. Identidade é por sessão, não autenticação de pessoa. O estado recebido só alimenta visual transitório no renderer via `attachRuntimeVisual` ancorado ao piso, compensando sua matriz. Não cria corpo físico remoto nem mutação de documento. Pose parte da física local (pé, yaw, altura, estado de animação); atualização de 10 Hz, avatar remoto humanoide simplificado, animação indicativa de marcha, sem previsão/interpolação. Nenhuma mensagem vira comando de editor ou código executável. Canal ordenado e confiável, limites de tamanho, sequência, contrapressão e expiração de presença após 5 s; novo pareamento em falha. STUN público opcional, sem TURN; não garante ligação entre redes. Convites contêm SDP e devem ser privados. A execução em abas de fundo depende do Android. HTTPS ou loopback necessário para APIs seguras.

**Aceitação humana:** dois clientes da mesma cena, pareamento manual, cada um vê o avatar remoto azul, deslocamento, orientação, salto e chat em ambos os sentidos; fechar/desconectar remove a presença; aplicação normal sem `p2p=1` conserva a Estação com NPC. Testar em duas abas primeiro, depois dois aparelhos/redes. A presença é visual, sem colisão entre players, sincronização de móveis, simulação distribuída de física ou mundo dinâmico compartilhado. O avanço de autoria P4B1 é independente da presença: a Estação continua sendo gerada pelo código existente, ainda não exclusivamente pela linguagem. Não marcar P4B/P5B completos. O P4B2 consolidará a autoria e integração de agentes ao mesmo documento. Publicação só com autorização e testes humanos.

### P4B2 — Autoria de cômodos e papéis semânticos (experimental)

Base humana reportada: `ac10d048579b26f4e63cd43a60b0d9f1b149a777` (P4B1, 31 gates aprovados no Termux). Usuário relatou visualização inicial entre duas abas do mesmo aparelho e erro posterior de handshake. Por decisão do usuário, WebRTC permanece em suspensão até teste com dois aparelhos; nenhum módulo de transporte, presença ou física foi alterado nesta entrega. Não atribuir a falha a uma causa específica sem reprodução.

`spatial.room({name,size:[w,h,d],position,rotation,scale,parent,thickness,door:{width,height},wallColor,floorColor})` compõe um grupo, piso e quatro paredes com colisão solid; a porta opcional é uma abertura central na parede +Z, sem folha móvel. Y é vertical. Dimensões são internas, na escala local; a origem é o centro do piso acabado (y=0). Sem teto. Retorna o handle de grupo, que pode ser pai de outros objetos. As intenções de criação continuam sujeitas ao orçamento e à confirmação separada `plan commit`. `spatial.create(type,{semantic:{role,tags}})` acrescenta metadados declarativos a objetos geométricos, limitados a tokens ASCII minúsculos e até 16 tags. O host revalida a semântica. `scene.context.inspect` aceita o campo opcional `semantic`. Metadados não conferem capacidade, autoridade, comportamento ou física adicional. Não há mudança de esquema documental.

A compactação do grafo de instâncias preserva os campos das folhas; grupos são compactados em assemblies e não preservam automaticamente metadados arbitrários. Por isso P4B2 **não** define domínios persistentes, ocupação, portais funcionais ou semântica de grupos. O próximo incremento deverá estabelecer esse contrato com testes de instância, edição e persistência, sem um segundo grafo autoritativo. Identidades das ocorrências descendentes podem ser reprojetadas pela compactação; não se promete estabilidade de IDs de filhos entre formatos neste incremento.

Critérios: programa composto gerado em SES, commit atômico, porta geometricamente livre, papéis consultáveis e roundtrip do projeto. Testes de fixture e de compactação executados no código coletado; gates com dependências vendorizadas e ensaio visual a executar no checkout real.

## P4B3 — autoria por agentes como prioridade

Decisão do usuário: suspender correções de WebRTC e priorizar descrição de cenas, stages e fases para delegação a outro agente autor. O P4B2 foi validado visualmente e passou 28 gates. P4B3 introduz volumes de domínio locais no grafo autoritativo e consulta de pertencimento por ponto/origem de entidade, com persistência em definições de assembly e instâncias. A estrutura matemática usa inversão de transformação afim (ver `docs/authoring/LANGUAGE_SPEC.md`). Não é a implementação de portal, ocupação volumétrica ou simulação distribuída. O kit de autoria é versionado e explicita APIs existentes e ausentes; não publicar um schema de stage fictício. Próximas fatias: portais/ocupação, interfaces GameRuntime e InteractionRuntime (personagens/ações/condições/objetivos), definição e execução de stages, transições e campanha. Utilizar Estação R12 como teste de integração. Distribuição experimental por branch e prefixo novos em GitHub Pages, mantendo a versão estável e seu cache independentes. A publicação não autoriza correções de WebRTC nem alteração de main do motor.

## P4C — fundação de execução dinâmica e otimização localizada

Escopo autorizado: expressividade de autoria de cenas/fases e sistemas dinâmicos, sem obrigar personagem geométrico ou renderer. Personagens são opcionais e devem ser explicitamente identificados quando presentes. Não ampliar o escopo para rede, novos motores, reescrita de formatos ou mudança arquitetural grande sem apresentar implicações e obter confirmação. WebRTC permanece suspenso.

### Primitivas compartilhadas

Um índice reverso `DependencyIndex` foi extraído para o módulo de versões de dependências: representa R inversa, onde R relaciona consumidor e dependência. `TemporalRuntime` e `IncrementalPropertyGraph` são consumidores independentes dessa mesma estrutura; a política de despertar, versões, travessia e avaliação continua pertencendo a cada domínio. A busca de consumidores de uma dependência passa de O(N) (N operações) para O(k) esperado (k consumidores), com espaço adicional O(E) para E relações. A varredura do ciclo completo permanece O(N), inclusive para observar mudanças externas de versões e preservar contadores, filtros de fase, ordenação e domínios temporais. Não presumir um ganho equivalente no jogo.

`SceneContextQuery.inspect` contabiliza incrementalmente os bytes UTF-8 dos itens e mantém a regra de admissão anterior e a validação final de 64 KiB. Para itens de tamanho limitado a parcela de serialização acumulada cai de O(n²) para O(n). `WorldDelta.apply` elimina apenas a primeira clonagem profunda redundante; a criação final de `WorldSnapshot` continua clonando e congelando os dados, mantendo isolamento e atomicidade. O custo ainda é O(N); compartilhamento estrutural e outros formatos de estado requerem justificativa e aprovação se implicarem mudanças grandes.

`TemporalExecutionController({runtime, snapshot, apply, publishEvents})` aceita superfície ausente e `await controller.step(t)` executa o pipeline existente com relógio explícito, sem frames, temporizadores automáticos, cena ou personagem. Não é um segundo scheduler nem uma API de autoria SES. A execução gráfica existente permanece automática e inalterada. O chamador coordena tempo, armazenamento, integração e efeitos; chamadas concorrentes são rejeitadas. Não há garantia de cancelar uma avaliação já iniciada ao encerrar. `game.start` conserva seu significado de iniciar o modo jogo com personagem; o início de sessões abstratas e os descritores persistentes de entidades, papéis de personagem, operadores e eventos na linguagem permanecem como requisitos do P4C completo.

### Evidência isolada (Node 22.16.0, fontes reconstruídas, x86)

Comparação da mediana de microbenchmarks sintéticos antes/depois: consulta de 200 itens 11.918 → 1.028 ms; despertar de uma dependência em 10.000 operações em repouso 0.133186 → 0.000494 ms; alteração WorldDelta com 10.000 instâncias 113.494 → 87.364 ms. Ciclo temporal completo com 10.000 operadores ativos 14.983 → 14.702 ms. O grafo incremental com 10.000 pares 0.559 → 0.699 µs: pequeno custo absoluto, sem alegar melhoria geral. Medições independentes, sem controle de GC/temperatura, não são benchmarks de FPS nem da rede. No Termux repetir no mesmo checkout antes/depois. O teste `tools/test_p4c_foundation.mjs` cobre índice compartilhado, ciclo de vida, estados, Unicode, limites e execução headless real com o controlador existente. Nenhuma capacidade nova do SES é anunciada neste incremento.

### Convergência P4C

A evolução funcional deve aproximar os subsistemas de primitivas compartilhadas
sem fundir responsabilidades legítimas. O contrato headless `spatialseed.system/1`
reutiliza DataObjects, a classe de sessão comum, o runtime temporal, interações e
o grafo incremental; o Gamebras Diabetes é caso de referência longitudinal.
Ver `../authoring/DYNAMIC_SYSTEMS.md`. Sem integração gráfica implícita.

## Convergência P4C: apresentação
A bancada `apps/web/systems/` é uma projeção da sessão dinâmica existente. Preparação SES e revisão explícita continuam obrigatórias; nenhuma regra de diabetes no núcleo. A integração 3D e persistência no projeto são marcos seguintes.

### Projeções de sistemas dinâmicos (P4C)

O exemplo Wilson demonstra a mesma evolução abstrata usada por populações e
casos clínicos; a projeção planar é uma observação de histórico, não um novo
simulador. Ela não modifica estados nem adiciona uma hierarquia de objetos.
A integração futura ao documento 3D deve conservar a autoridade de estado e
usar adaptadores incrementais; evitar duplicação da geometria por passo.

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

## P5B-1 — entidade controlada e projeção vetorial (candidato)

P5A foi publicado em main no commit `b33c6c128cf5efe6bd7f78248a77062b2aacde61` e no prefixo separado do site. P5B-1 mantém o estado e evolução em DynamicSystem, com slots de entrada, controle direto no GameRuntime, overlay de transformações e SVG a partir dos buffers residentes. Corredor orbital é demonstração por autoria, não regra embutida. Publicação permanece pendente de gates e aceitação; interpolação, persistência de stage, colisões móveis e composição de interfaces SVG gerais permanecem abertas. Não altere as versões anteriores nem a main sem aprovação.
