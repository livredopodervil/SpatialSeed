# Roadmap — jogos e aplicativos web autocontidos

> GERADO de `milestones.json` por `bash tools/seedctl roadmap render`. Não editar esta projeção.

Este plano parte do patch 0054nf1. O build executável continua em `apps/web/build-info.json`;
o patch de planejamento não implementa as capacidades futuras nem confirma instalação no telefone.

A ordem é por dependências, não por datas prometidas. Uma fatia é um resultado demonstrável.
M6 permite provar portabilidade cedo; a distribuição estável M7 depende da composição M5.

| Marco | Dependências | Estado do plano | Resultado |
|---|---|---|---|
| M0 — Validar a base e eliminar regressões observadas | — | implemented-awaiting-review | Transformar a 0054nf1 em uma base de uso confirmada; testes verdes não encerram a regressão móvel. |
| M1 — Consolidar recursos, propriedades, eventos e catálogos | M0 | planned | Reutilizar sensores, DataObjects e apresentação existentes; unificar seus contratos de autoria, migração e documentação. |
| M2 — Amadurecer animação de personagem | M1 | planned | Oferecer autoria portátil de clips e transições sobre CharacterAnimationSystem e seu backend Three já existente. |
| M3 — Comportamentos programáveis com capacidades limitadas | M1 | planned | Permitir código de usuário associado a eventos, sem dar ao programa o renderer, o DOM ou autoridade irrestrita. |
| M4 — Bindings reativos e interfaces interativas | M1 | planned | Compor aplicativos de dados e apresentações sem exigir malha, personagem ou física. |
| M5 — Prefabs e composição reutilizável | M3, M4 | planned | Transformar grafo, dados, apresentação e comportamento em recursos reutilizáveis com overrides explícitos. |
| M6 — Player mínimo e prova de execução fora do editor | M4 | planned | Provar cedo um player isolado; estabilizar a distribuição após a composição, evitando copiar o bootstrap inteiro. |
| M7 — Exportação autocontida e incorporação web | M3, M5, M6 | planned | Gerar pacote estático portátil com projeto, runtime mínimo, código, assets e licenças; incorporá-lo por iframe. |
| M8 — 0055: jogos e aplicativos completos aceitos | M2, M7 | planned | Declarar maturidade por produtos completos reproduzíveis, não pelo número da versão ou de testes. |

Estados do plano não substituem registros de revisão ligados a commits. `accepted` só pode ser
registrado após aceitação humana; um teste omitido ou uma regressão aberta não é aceitação.

## Continuidade dos marcos anteriores

O snapshot anterior permanece integral no histórico. Itens antigos são reavaliados no código
antes de serem tratados como ausentes; trilha preservada não significa implementação concluída.

| Planejamento anterior | Tratamento atual | Destino |
|---|---|---|
| 0029g–0029i: rigs, direção de cena e controles configuráveis | Reavaliar o que já está no código; controles e propriedades convergem com bindings/player. Shots, cues e direção multicâmera permanecem extensão própria. | M4, M6 |
| 0054mo/mx/my: propriedades, eventos e plataformas cinemáticas | Usar os serviços entregues como base, preservando autoria pública e estado efêmero. | M1, M2, M3 |
| Após 0054my: triggers → dados → bindings → prefabs → applets | Sensores/dados já existem; consolidar e manter a sequência de composição, com prova antecipada de player. | M1, M4, M5, M6, M7 |
| Persistência compacta e recuperação local | Manter recuperação existente; schema, referências e migrações fazem parte do roundtrip. OPFS e compressão evoluem quando o volume exigir. | M1, M5, M7 |
| Interoperabilidade, plugins e gates tecnológicos | Usar manifests/capabilities/adapters. QuickJS/WASM só após comparação com Worker/SES; colaboração remota mantém seus pré-requisitos. | M1, M3, M6, M7 |
| Curvas/2D, topologia, booleanos, modificadores e gramáticas | Preservar escopo e critérios no snapshot anterior; planejar fatias próprias sem bloquear jogos/apps quando as primitivas atuais bastarem. | Trilha preservada |
| Documentação, desempenho, experiência de uso e consolidação 0055 | Documentação gerada, medições comparáveis, acessibilidade e testes de produtos completos atravessam as fatias; sem novo redesenho como requisito. | M0, M1, M8 |

## Contratos e processo

- [Fronteiras, exportação, bibliotecas e documentação](DELIVERY_ARCHITECTURE.md)
- [Ciclo agêntico e revisão humana](AGENT_WORKFLOW.md)
- [Snapshot anterior, apenas histórico](history/ROADMAP_0054NF1.md)

## M0 — Validar a base e eliminar regressões observadas

Transformar a 0054nf1 em uma base de uso confirmada; testes verdes não encerram a regressão móvel.

Fatiamento:

1. Confirmar checkout, build carregado e cache; reproduzir painéis, fechamento e HUD compacto no telefone.
2. Corrigir somente regressões reproduzidas e repetir o fluxo no desktop, sem redesenho adicional.
3. Verificar entrar/sair do jogo, áudio após gesto, texto seguindo objeto e parada de pulse; registrar resultado atual.

Critérios de saída:

- Painéis fecham e seus cabeçalhos permanecem acessíveis em retrato e paisagem; conteúdo rola sem compressão.
- No telefone, só um painel principal ocupa a área e fechar devolve o toque ao workspace; no desktop, mover/redimensionar não perde os controles de fechamento.
- HUD compacto é recuperável; seleção, undo, salvar/reabrir e editor retornam após jogar.
- Toda regressão relatada permanece aberta até evidência humana na versão correspondente.

Revisão humana:

- `mobile`: Fluxos completos no Android: retrato, paisagem, toque e PWA.
- `desktop`: Fluxos completos no navegador desktop.
- `lifecycle`: Jogo → edição → jogo, áudio, texto no mundo e pulse.

Código/evidência de partida: [`docs/INTERFACE_MODULAR.md`](../../docs/INTERFACE_MODULAR.md), [`apps/web/build-info.json`](../../apps/web/build-info.json), [`packages/ui-widgets/src/FloatingPanelManager.js`](../../packages/ui-widgets/src/FloatingPanelManager.js).

## M1 — Consolidar recursos, propriedades, eventos e catálogos

Reutilizar sensores, DataObjects e apresentação existentes; unificar seus contratos de autoria, migração e documentação.

Fatiamento:

1. Inventariar por registros as capacidades atuais, distinguindo trigger.enter/exit de collision.* ainda proposto e solid/sensor/none de novos papéis.
2. Consolidar identidade/endereço/tipo para dados, texto e referências de assets; migrar formatos existentes sem segunda base de estado.
3. Completar metadados de comandos/eventos/propriedades/capabilities e gerar JSON, referência técnica e ajuda a partir deles; exemplos executáveis e verificação de divergência.

Critérios de saída:

- Um coletável e um contador usam eventos/comandos existentes, com inicialização e reset definidos.
- Dados persistentes sobrevivem ao roundtrip; alterações da sessão não poluem documento/undo.
- Entradas públicas documentam argumentos, resultado, versão, efeitos, permissões e orçamento; falha de geração bloqueia a entrega.

Revisão humana:

- `authoring`: Criar contador e coletável pelo Inspector e pelo console.
- `roundtrip`: Salvar/reabrir e iniciar/parar sem estado residual.

Código/evidência de partida: [`packages/core/src/DataObjects.js`](../../packages/core/src/DataObjects.js), [`packages/core/src/InteractionBindings.js`](../../packages/core/src/InteractionBindings.js), [`packages/game-runtime/src/GameSessionState.js`](../../packages/game-runtime/src/GameSessionState.js), [`packages/game-runtime/src/GameRuntime.js`](../../packages/game-runtime/src/GameRuntime.js), [`packages/game-runtime/src/GamePresentationRuntime.js`](../../packages/game-runtime/src/GamePresentationRuntime.js), [`packages/property-registry/src/PropertyRegistry.js`](../../packages/property-registry/src/PropertyRegistry.js).

## M2 — Amadurecer animação de personagem

Oferecer autoria portátil de clips e transições sobre CharacterAnimationSystem e seu backend Three já existente.

Fatiamento:

1. Consolidar catálogo de clips, remapeamento explícito idle/walk/run/jump/fall/land e fallback para clips ausentes.
2. Publicar transições, velocidade, loop, blend e sinais de término por descritores; UI/console/programa usam o mesmo contrato.
3. Validar vários personagens com estado independente, recursos compartilhados e descarte; root motion permanece opt-in e só solicita movimento ao controlador físico.

Critérios de saída:

- Importar dois rigs distintos, configurar e exportar/reabrir sem serializar objetos Three.
- Blend e escala visual não alteram collider; pausa, respawn, stop e troca de personagem restauram estado.
- Medir custo com 1 e 10 personagens no mesmo aparelho; registrar bytes, memória estimada quando disponível e p95 de frame, sem meta inventada.

Revisão humana:

- `character`: Dois rigs, clips faltantes, blend e ciclo completo de jogo.
- `performance`: Comparação reproduzível no telefone e desktop.

Código/evidência de partida: [`packages/character-animation/src/CharacterAnimationSystem.js`](../../packages/character-animation/src/CharacterAnimationSystem.js), [`packages/character-animation-three/src/ThreeCharacterAnimationBackend.js`](../../packages/character-animation-three/src/ThreeCharacterAnimationBackend.js), [`packages/runtime-test-plugin/src/CharacterAnimationTests.js`](../../packages/runtime-test-plugin/src/CharacterAnimationTests.js).

## M3 — Comportamentos programáveis com capacidades limitadas

Permitir código de usuário associado a eventos, sem dar ao programa o renderer, o DOM ou autoridade irrestrita.

Fatiamento:

1. Definir recurso de programa: fonte, versão, eventos, parâmetros tipados e capabilities declaradas; importar não executa.
2. Ligar eventos à infraestrutura Worker/SES existente com fila e orçamento; resultados são intenções/planos tipados revalidados no host.
3. Separar plano editorial revisável de ações efêmeras da sessão; timeout, cancelamento, quotas de saída, isolamento entre instâncias e diagnóstico por objeto.

Critérios de saída:

- Usuário programa contador/porta e resposta a evento sem editar GameRuntime.
- Loop infinito é terminado, fila excessiva é limitada e falha de um script não paralisa câmera ou outros applets.
- Sem acesso direto a DOM/rede/arquivos/sandbox; mensagens obsoletas e comandos fora do catálogo são rejeitados.
- Autorização da sessão delimita ações automáticas; aprovação humana não é solicitada a cada frame.

Revisão humana:

- `behavior`: Criar, corrigir e interromper um comportamento pelo editor.
- `isolation`: Demonstrar timeout, ações recusadas, cancelamento e reset.

Código/evidência de partida: [`packages/script-runtime/src/ProgramRunController.js`](../../packages/script-runtime/src/ProgramRunController.js), [`packages/script-runtime/src/ProgramSessionController.js`](../../packages/script-runtime/src/ProgramSessionController.js), [`packages/script-runtime/src/SpatialPlanCommitService.js`](../../packages/script-runtime/src/SpatialPlanCommitService.js), [`packages/interaction-runtime/src/InteractionRuntime.js`](../../packages/interaction-runtime/src/InteractionRuntime.js), [`vendor/ses/README.md`](../../vendor/ses/README.md).

## M4 — Bindings reativos e interfaces interativas

Compor aplicativos de dados e apresentações sem exigir malha, personagem ou física.

Fatiamento:

1. Definir fontes constant/keyframes/expression/binding por endereço canônico; detectar ciclos e limitar propagação e atualização incremental.
2. Criar schema de texto, botão, slider e campo de entrada sobre Resource/Property/Command/Event, com projeção DOM substituível.
3. Montar contador/formulário ou simulação simples em perfil sem Three; expressões reutilizam avaliação restrita existente.

Critérios de saída:

- Mudar um dado atualiza apenas dependentes; ciclos e referências inexistentes geram diagnóstico.
- Teclado, foco, toque, redimensionamento e acessibilidade funcionam no applet.
- O modo somente dados não carrega renderer/physics; HTML de usuário não é injetado sem contrato de sanitização.

Revisão humana:

- `applet-ui`: Operar formulário e gráfico/contador por toque e teclado.
- `reactivity`: Demonstrar ciclos, edição e restauração de valores.

Código/evidência de partida: [`packages/property-registry/src/PropertyRegistry.js`](../../packages/property-registry/src/PropertyRegistry.js), [`packages/game-runtime/src/GamePresentationRuntime.js`](../../packages/game-runtime/src/GamePresentationRuntime.js), [`packages/ui-config/src/index.js`](../../packages/ui-config/src/index.js), [`packages/script-runtime/src/index.js`](../../packages/script-runtime/src/index.js).

## M5 — Prefabs e composição reutilizável

Transformar grafo, dados, apresentação e comportamento em recursos reutilizáveis com overrides explícitos.

Fatiamento:

1. Definir referência/versionamento e dependências do prefab, com parâmetros e IDs locais remapeáveis.
2. Implementar Make Instance/Make Unique e atualização de origem com conflitos/overrides preservados.
3. Publicar prefab de coletável e de widget configurável, com transação única e roundtrip.

Critérios de saída:

- Duas instâncias compartilham recursos sem compartilhar estado efêmero involuntariamente.
- Atualizar origem preserva overrides e informa conflitos; ciclo de dependência é recusado.
- Desfazer/restaurar e exportar/reabrir mantêm identidade e parâmetros.

Revisão humana:

- `prefab`: Editar instância, origem e conflito de override pelo fluxo público.

Código/evidência de partida: [`packages/core/src/DataObjects.js`](../../packages/core/src/DataObjects.js), [`packages/script-runtime/src/ProcedureCatalog.js`](../../packages/script-runtime/src/ProcedureCatalog.js), [`packages/resource-tree/src/ResourceTree.js`](../../packages/resource-tree/src/ResourceTree.js).

## M6 — Player mínimo e prova de execução fora do editor

Provar cedo um player isolado; estabilizar a distribuição após a composição, evitando copiar o bootstrap inteiro.

Fatiamento:

1. Extrair montagem de sessão com lifecycle create/start/pause/stop/dispose e providers explícitos, sem duplicar regras de domínio.
2. Criar perfis de capacidades para applet 2D, visualização 3D e jogo; não usar ocultação CSS como remoção do editor.
3. Executar duas instâncias isoladas na mesma página de teste; esta fatia é prova de portabilidade, não exportador estável.

Critérios de saída:

- Player não importa painéis, ferramentas de autoria ou pacote de testes.
- Duas instâncias possuem input, câmera, relógio, áudio, armazenamento e recursos descartáveis próprios.
- Perfil sem 3D roda sem Three; nenhum servidor específico ou conta é dependência de execução.

Revisão humana:

- `player`: Abrir duas instâncias, pausar uma e descartar ambas.
- `dependency-closure`: Inspecionar imports/requisições e provar ausência do editor.

Código/evidência de partida: [`packages/platform-web/src/ApplicationDefinition.js`](../../packages/platform-web/src/ApplicationDefinition.js), [`packages/plugin-api/src/ModuleRegistry.js`](../../packages/plugin-api/src/ModuleRegistry.js), [`apps/web/bootstrap/createWebRuntime.js`](../../apps/web/bootstrap/createWebRuntime.js).

## M7 — Exportação autocontida e incorporação web

Gerar pacote estático portátil com projeto, runtime mínimo, código, assets e licenças; incorporá-lo por iframe.

Fatiamento:

1. Resolver fechamento transitivo de módulos/assets/workers/WASM/fonts/audio, detectar falta/ciclo e emitir manifesto com versões, hashes, licenças e capabilities.
2. Exportar diretório/ZIP com caminhos relativos, inicialização determinística e relatório de dependências; CDN e chamadas externas são desativadas por padrão.
3. Entregar snippet iframe e protocolo versionado de mensagens para ready/error/resize/pause/dispose com validação de origem/instância e permissões mínimas.
4. Perfil HTML único é opcional e distinto: só fica disponível após prova de workers, módulos, CSP e assets; não prometer file:// para o pacote ESM.

Critérios de saída:

- Após baixar o pacote inteiro, executar em hospedagem estática comum, com todas as dependências locais e sem serviço do autor/editor.
- Executar em raiz e subdiretório, hospedeiro de origem diferente, dois iframes e modo rede bloqueada após cache/preparação explícita.
- Sem URLs de desenvolvimento, dependências ausentes ou licença omitida; abertura offline não depende de aquecimento oculto de cache.
- Autocontido significa fechamento de dependências; HTML único e abertura file:// são capacidades separadas e testadas separadamente.

Revisão humana:

- `export`: Publicar pacote de teste em hospedagem estática e subdiretório.
- `embed`: Incorporar duas instâncias e verificar origem, foco, redimensionamento e descarte.
- `offline`: Repetir sem dependência de rede externa e conferir assets/licenças.

Código/evidência de partida: [`packages/platform-web/src/ApplicationDefinition.js`](../../packages/platform-web/src/ApplicationDefinition.js), [`packages/platform-web/src/BrowserProjectFileGateway.js`](../../packages/platform-web/src/BrowserProjectFileGateway.js), [`tools/analyze_reachable_surface.py`](../../tools/analyze_reachable_surface.py), [`apps/web/pwa/precache-manifest.json`](../../apps/web/pwa/precache-manifest.json).

## M8 — 0055: jogos e aplicativos completos aceitos

Declarar maturidade por produtos completos reproduzíveis, não pelo número da versão ou de testes.

Fatiamento:

1. Jogo: início, personagem animado, plataformas móveis, coleta/pontuação, derrota/vitória e reinício.
2. Applet 3D: configurador ou experimento com parâmetros, eventos, animação e exportação incorporável.
3. Aplicativo 2D: formulário/quiz/contador com dados, bindings e código do usuário, sem carregar Three.
4. Fechar manual do usuário por tarefas, referência autogerada, exemplos e relatório comparável de desempenho e limitações.

Critérios de saída:

- Os três produtos são construídos pelas APIs/GUI públicas sem editar fonte do engine.
- Android e desktop passam nos roteiros de uso, publicação, incorporação e recuperação.
- Revisor humano aceita os artefatos e limitações da versão concreta; promoção continua exigindo autorização explícita.

Revisão humana:

- `game`: Jogar do início ao fim e reiniciar no telefone e desktop.
- `apps`: Construir e usar os dois aplicativos fora do editor.
- `release`: Revisar documentação, acessibilidade, orçamento e limitações para 0055.

Código/evidência de partida: [`docs/project/ROADMAP.md`](../../docs/project/ROADMAP.md), [`docs/INTERFACE_MODULAR.md`](../../docs/INTERFACE_MODULAR.md).

## Trilhas preservadas e adiadas

- PLAYER-R1 (autorização explícita 03/12): prova de interface pública antecipada de M6: catálogo leve, importação/edição, sessão temporária com runtime existente, comandos mínimos e auditoria separada. Não equivale a runtime mínimo independente; HUD/menu declarativos, isolamento de dependências, O5, G2, composição hierárquica e ordenação de derivadas continuam pendentes.
- A2-R1 candidato: áudio declarativo no stage, composições reutilizáveis e eventos de borda de subida, síntese limitada uma vez por sessão, ganho por estado, pausa/liberação; player simplificado, modulação contínua, persistência e sincronização GIL/Estúdio pendentes. Auditoria de síntese e carregamento preservada.
- A1-R1 candidato: sinais harmônicos e instâncias estéreo, síntese PCM limitada, exportação WAV/JSON e bancada opcional Harmonia com GameAudioRuntime existente. Medição local de síntese e apresentação; integração stage/SES, propagação, RD Audio e GIL/Estúdio pendentes. G2 e O5 preservados; sem alteração de aceite humano.
- P5C-2 candidato: câmera com yawRef em graus e pose compartilhada SVG/WebGL; O5 ainda pendente. Auditoria opt-in de boot por fase, navegação e recursos; comparar cargas online/offline sem mudar política PWA. A0/A1 acústica segue prioritária, depois G2; sem promoção automática.
- P5C revisão autorizada: P5C-1 matemática/composição limitada, P5C-2 câmera relativa; depois retomar G2, O5 e persistência. Domínio acústico A0–A5 de primeira classe (sinais, instâncias, resolução, composição, autoria, propagação); demonstrações audiovisuais opcionais são critério estético, sem antecipar simulação completa. Identificadores provisórios; não altera aceitação M1–M8.
- Corpos dinâmicos empurráveis por backend substituível: comparar custo/benefício após contratos de contato; não bloquear jogos cinemáticos simples.
- Geometrias implícitas, superfícies deformáveis, painéis espaciais, topologia, formato glTF de cena, gramáticas de forma e modificadores vinculados permanecem em trilhas próprias.
- Colaboração remota, CRDT/P2P e marketplace dependem de autoridade, protocolo e contratos; não antecipar no player autônomo.
- Retargeting geral, IK e editor de animação esquelética completo entram apenas após clips/transições e orçamento medido.
- Trilha prioritária O1–O6 (otimização básica antes de novos recursos): O1 instrumentação e baseline; O2 invalidação antecipada de poses; O3 reutilização de matrizes e buffers, condicionada à medição; O4 relógio de simulação de passo fixo, sem substituir o runtime orientado a eventos; O5 interpolação exclusiva da apresentação; O6 comparação controlada com JavaScript/Three.js direto. Comparar cargas idênticas antes/depois, preservar semântica e validar no Android. Encerrar cada fatia antes de iniciar a seguinte. Nenhum status de aceitação é alterado por este registro.
- Linguagem intermediária de autoria e Player mínimo: retomar após a trilha de otimização O1–O6, nos contratos existentes e sem duplicar o runtime. Preservar os marcos M1–M8 e suas dependências originais.
- G — trilha geométrica adiada, referência técnica: [Forma](https://github.com/wrong-nebula/forma), em Rust/WASM. Após O1–O6, e somente mediante priorização explícita, investigar G1 reprodução de falhas booleanas; G2 comparação das representações topológicas; G3 validação e reparação de malhas; G4 comparação de união, diferença e interseção; G5 operações de edição ausentes; G6 seleção semântica e linhagem topológica; G7 simplificação e níveis de detalhe. Estudar boolean.rs, mesh.rs, ops.rs, invariants.rs e selector.rs como referências, confirmando caminhos e revisão do upstream na ocasião. Reutilizar mesh-editor-core, mesh-operator-kernel e comandos existentes; preservar provedores e composição atuais. Avaliar robustez em casos coplanares, tangências, escalas distintas e malhas inválidas, bem como custo de conversão e execução. Esclarecer a divergência de licenciamento observada entre LICENSE e manifestos antes de incorporar código. Não importar, instalar, compilar nem distribuir Forma nesta etapa.
- Trilha geométrica revisada após publicação O4 (7b27b41); O5 interpolação e O6 comparação direta continuam planejadas, temporariamente adiadas. G1 auditoria/reprodução; G2 desenho planar e paridade de interação com Estúdio SVG (G2a polígono livre preenchido, G2b contorno planar, preenchimento/contorno independentes e edição); G3 edição e validação topológica; G4 booleanas robustas, referência Forma https://github.com/wrong-nebula/forma; G5 modificadores e reparação; G6 sculpt básico sobre MeshDeformation; G7 subdivisão localizada e retopologia; G8 simplificação e LOD. Preservar o núcleo existente, checkpoints independentes, testes geométricos e desempenho. Linguagem e Player permanecem adiados. Esta ordem substitui apenas a ordem de investigação geométrica anterior; não altera status de aceitação M1–M8 nem autoriza incorporar código externo.
- Trilha G2 revisada após rejeição visual de G2a R2. G2.0a inventário/reuso; G2.0b invariantes, identidade e conectividade (primeira fatia: weld/collapse/delete; IDs persistentes e linhagem geral pendentes); G2.1 pontos, arestas, caminhos e plano ativo explícito; G2.2 seleção, edição e gestos; G2.3 precisão/snap; G2.4 curvas analíticas/Bézier e mão livre; G2.5 construções derivadas; G2.6 apresentação vetorial, estilos e texturas procedurais; G2.7 SVG e integração com tubo/extrusão/revolução/varredura; G2.8 restrições persistentes. Desenho conceitual independente de aparência e de corpos; prévia e confirmação geometricamente equivalentes; reutilizar núcleo topológico e operadores 3D existentes. Substituição das ferramentas planares antigas autorizada, sem migração de documentos planares; não remover serviços usados por 3D. G3 edição de malhas, G4 booleanas (Forma apenas referência até resolução de licença), G5 modificadores, G6 sculpt, G7 retopologia, G8 LOD; O5/O6, linguagem e Player continuam adiados. Não implica aprovação de M1–M8.
- G2.1a: preservar o grafo buffer sem faces em edição, projeção de índice vazio e resolução de caminhos/perfis 3D; G2.1b: projeção nativa persistente de pontos/arestas, classificação dimensional, plano ativo e substituição do desenho planar (pendentes). IDs estáveis, edição visual e persistência completa ainda não aceitos.
- G2.1b-r1: edição dos controles geradores de tubos (lote heterogêneo e convencional), grafo durante o arrasto, projeção pelo mesmo descritor do commit, divisão de polilinha aberta; identidade persistente, projeção de desenho planar genuíno, demais operadores e integração visual continuam pendentes.
- G2.1c-r1: reconhecer stroke-bundle de um traço como caminho gerador, preservar identidade e metadados, resolver recurso de chunk e conectar abertura de materiais/luzes ao painel existente; múltiplos traços fundidos e validação visual pendentes.
- P1c.2: persistência híbrida opcional SSLAB2 (.ssbin), abertura por assinatura, JSON legado preservado; codec e leitura regional seletiva SSREG1 testados no Node. Aceitação Android/PWA pendente. Pausar expansão da persistência; priorizar regressão do Laboratório 3D (Falha não tratada no Worker). Retomar P1c.3: residência hierárquica ligada à autoridade espacial/ScaleWindow, dependências, carregamento seletivo e escrita incremental, deduplicação global; P2: quantização tolerada; P3: precisão arbitrária e expressões exatas; P4: operações adaptativas. Preservar geradores e relações, sem duplicar interpretadores.

## Player — sequência de consolidação anterior à publicação (2026-12-04)

Decisão: I4b.2 e I5 na mesma entrega, com módulos/testes independentes. A antiga numeração de I5 (desempenho) e R10 (MIDI) é substituída a partir deste registro; não reescrever registros históricos.

| Etapa | Escopo | Estado |
|---|---|---|
| I4b.1 | Proteção de sessão | Gates Termux PASS; gesto Android a homologar |
| I4b.2 | HUD responsivo, recuperação de captura de ponteiros, diagnóstico do Sinuoso | Implementação candidata; validação real pendente |
| I5 | MIDI, transporte musical e integração ao barramento de áudio direto | Implementação candidata; consolidação acústica completa e validação real pendentes |
| R10 | Auditoria computacional integrada, medições e concorrência seletiva | Planejada; após I5 |
| RC | Homologação, distribuição offline e publicação | Planejada; autorização explícita |

Ver `PLAYER_I4B2_I5_MIDI.md`. Não iniciar reestruturação de execução antes da auditoria R10; não adiar correção de regressões necessárias à homologação. Não declarar aceitação humana por testes automatizados.

### I5.1 — Consolidação acústica candidata

Harpa geométrica (proposta de Rogério Duarte), catálogo clássico inicial, instrumentos procedurais e importação SF2 local, compartilhamento do contexto MusicScore/I2. Ver `PLAYER_I51_STRINGS_SOUNDFONT.md`. Aceite Android, obras integrais, mixer total e event coupling genérico permanecem pendentes. R10 continua auditoria computacional; RC publicação apenas autorizada.

### I5.2 — Harpa geométrica: workspace de desenho
Correção de área útil, câmera 2D, zoom/pan, grade numerada, lock e alinhamento planar, edição de extremidades. Candidato à validação no Android; depois R10 (auditoria computacional) e RC. Não alterar a arquitetura acústica nesta passagem.

### I5.3 — Banco instrumental e modulação
Seleção de TimGM6mb local, síntese procedural e SF2 importado; mapeamento independente de sensores, calibração e profundidades configuráveis. Validação Android e revisão da redistribuição do banco pendentes. Próxima: R10 auditoria computacional integrada, depois RC.

### I5.4 — Composição geométrica após publicação I5.3
I5.3 publicada na main 04df9b66 (relatório do usuário); backup 7b27b41b. I5.4a/b inicial: seleção por toque/retângulo e grupos via Selection, instrumento por corda, captura de eventos live, pistas e monitor em loop, MIDI SMF1 e JSON de eventos. Candidato local, não publicado. Próximas: edição de notas/automação/arrasto/undo, persistência integral, exportação WAV/MP3 e adaptadores MPE/MIDI 2.0 (UMP), mantendo representação nativa independente. R10 auditoria computacional posterior, incluir latência e monitor. Ver PLAYER_I54_GEOMETRIC_COMPOSER.md.

## I5.3 — publicação experimental antes da R10

Decisão do autor: promover I5.3 à main, preservando a main anterior em branch de backup. R10 (auditoria computacional integrada) será posterior à publicação. Harpa Geométrica: concepção de Rogério Duarte; desenho planar, zoom, grade numerada, alinhamento, MIDI, SoundFont e modulação independente por inclinação/aceleração. Pendências: homologação ampla Android, desempenho, mixer legado, Sinuoso e licenças de recursos. Não declarar versão estável ou auditoria R10 concluída.

Base main anterior: `7b27b41b5c8267a255e604adee74f2c0712c6227`. Backup planejado: `backup/main-pre-i53-20261205-023122-987527`. Gates locais desta preparação: 38/38. A validação remota será registrada no relatório operacional.

<!-- D1.4-ARCHITECTURE:BEGIN -->

## D1.4 — Arquitetura por capacidades

Referência de arquitetura: [ADR D1.4 — Modularidade e distribuição seletiva](ADR_D14_CAPABILITY_ARCHITECTURE.md). Proposta registrada; migração ainda pendente. Reutilizar contratos e registros existentes, resolver capacidades e recursos do projeto atual, sem planos específicos de build nem exceções por título/hash. Aplicar os gates e etapas do ADR antes de homologar.

<!-- D1.4-ARCHITECTURE:END -->


<!-- D1.4.1 -->
D1.4.1: consultar `docs/project/DISTRIBUTION_D141.md` (em relação a `ADR_D14_CAPABILITY_ARCHITECTURE.md`): contrato público de recursos de personagem, seleção condicional experimental e auditoria. Runtime ainda conservador; D1.6 Atlas Arquitetural planejado (grafo real, subgrafos colapsáveis, navegação SpatialSeed). Não considerar candidato homologado sem testes reais.


<!-- D1.4.2a -->
D1.4.2a: consultar `docs/project/DISTRIBUTION_D142A.md`. Fronteira nativa `authoring.navigation`; navegação histórica e manual não são raízes da distribuição Player. O HUD de estágios e os módulos executáveis compartilhados foram preservados. Verificar regressões no Android, atualidade do handbook e manifesto PWA antes de publicar. D1.4.2b: composição dos serviços de autoria e execução; D1.6: Atlas Arquitetural.


<!-- AUDIO-A2a -->
A2a: consultar `docs/project/AUDIO_CORE_A2A.md`. Relógio acústico único por AudioContext; agendamento antecipado de trajetórias e SMF/MIDI; gravação do barramento WAV Float32 ou codec nativo comprimido. A2b–A8 permanecem pendentes; preservar regressões e validar Android, SF2, PWA e distribuição antes de integração. Sem commit/push.


<!-- AUDIO-A2b1 -->
Consultar `docs/project/AUDIO_OBJECTS_A2B.md`: objetos musicais hierárquicos, semântica por domínio e primeira correção de escala mista. Animação persistente, mute de grupos, timeline, calibração SF2 e unificação acústica permanecem pendentes. Sem commit/push.


<!-- AUDIO-A2b2 -->
Consultar `docs/project/AUDIO_GROUPS_A2B2.md`: mute/solo por grupo, identidade das vozes e fase comum. A2b.3 (base e animação), sequenciador, objetos, compositor e calibração SF2 pendentes. Sem commit/push.


<!-- AUDIO-A2b2d -->
Consultar `docs/project/AUDIO_LIMITS_A2B2A.md`: consolidação dos limites e otimização A2b.2p; incidente intermitente não reproduzido; simuladores DOM compatibilizados; consultar `docs/project/AUDIO_ARCHITECTURE_A2B2D.md`; A2b.3 pendente.


<!-- AUDIO-A2b2e -->
Consultar `docs/project/AUDIO_TRANSPOSITION_A2B2E.md`: transposição local logarítmica, escala espacial separada, projeções acústicas L1/L2 no roadmap. Validação Android pendente.


<!-- AUDIO-A2b3a -->
Consultar `docs/project/AUDIO_PROJECTIONS_A2B3A.md`: projeções acústicas L1/L2, cache seletivo e reconhecimento de retas suporte axiais. Benchmark comparativo; validar Android; próximas etapas: revisão semântica, transformações comuns explícitas, índice espacial, objetos hierárquicos e congelamento.

## Publicação candidata A2b.3a
Base 0872f8c4d03295d77d7e2b10b2b73336f6b3ff62. D1.4.2a e A2b.3a; testes em outros ambientes pendentes. Versão I5.4l preservada em `versions/i54l/` e branch de backup. Congelamento acústico, animação não destrutiva e HTML único ainda pendentes. Normalização dos mocks DOM legados de testes conforme contrato do navegador, sem alteração do motor.
