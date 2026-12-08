# SpatialSeed — capacidades, autoria e continuidade (G2.1c candidato)

Documento único gerado de fontes versionadas. Base publicada P5A confirmada: `b33c6c128cf5efe6bd7f78248a77062b2aacde61`. P5B-1 acrescenta entidades controláveis, entradas tipadas, transformações transitórias, câmera e projeção vetorial. P5B-1 confirmou 51/51 gates no Android; R2 requer nova validação. Build candidato 20261203-p5c2-camera-r1, 0.2.4; corrige a sincronização de alvos após commit. Não declarar validação visual humana sem evidência. As seções históricas conservam contexto: a indicação mais recente de capacidade prevalece sobre descrições anteriores. Não invente comandos. P5A introduz pacote de ambiente interativo com duas fontes SES, spawn e apresentação declarativa; integração experimental, sem persistência dos vínculos no documento, portal ou campanha. Entregue arquivos .ss, contexto/roteiro JSON quando necessário, critérios de aceitação e lacunas. Sem publicação automática.

## Como usar este documento
- Geometria: console do editor, `program`, `plan status`, `plan commit` explícito.
- Ambientes interativos P5A/P5B-1: Laboratório → Experimento 3D, pacote .stage.json, preparar, revisar, confirmar e jogar; consulte INTERACTIVE_STAGES.md.
- Sistemas: Laboratório → Sistemas, carregar fonte, preparar/revisar/iniciar, avançar passos/eventos, exportar plano e snapshot. `system.define` não pertence ao console espacial.
- Catálogo: as fontes dos providers registradas abaixo são referência concreta de parâmetros; o catálogo efetivamente autorizado depende da sessão (`runtime query geometry.catalog {}`). Nenhum asset externo é presumido disponível.
- Continuidade: verificar HEAD, branch e estado real; preservar alterações. Não usar nomes de exemplos como IDs persistentes. Não há regra clínica no núcleo.


---

## Fonte: `AGENTS.md`

# Colaboração assistida no SpatialSeed

O ciclo de planejamento e revisão está em
[`docs/project/AGENT_WORKFLOW.md`](docs/project/AGENT_WORKFLOW.md).
Comece com `bash tools/seedctl context` e `bash tools/seedctl roadmap check`.
`docs/project/milestones.json` gera o roadmap; o template durável gera a seed.
Não edite as projeções para esconder divergências. Nenhum resultado automático
substitui a observação humana exigida pelo marco.

Prepare e corrija localmente o trabalho já autorizado. Peça revisão sobre um
candidato concreto; registre autorização existente sem solicitá-la novamente.
Não preencha aceitação ou observação humana por inferência. Uma regressão
relatada reabre a fatia, mesmo com testes verdes. Mantenha comunicação curta e
evidências detalhadas nos arquivos. Esta governança não autoriza push/merge.

Este arquivo é a entrada operacional para assistentes de código e LLMs. Ele
complementa, sem substituir:

- [`PROJECT_SEED.md`](PROJECT_SEED.md), a semente curta de continuidade;
- [`docs/project/CHATGPT_PROJECT_INSTRUCTIONS.md`](docs/project/CHATGPT_PROJECT_INSTRUCTIONS.md),
  o contrato detalhado de colaboração;
- [`docs/project/WORKFLOW.md`](docs/project/WORKFLOW.md), o fluxo canônico de
  branches, patches, testes e integração;
- [`docs/project/DECISIONS.md`](docs/project/DECISIONS.md), as decisões
  arquiteturais vigentes.

## Antes de agir

1. Confirme `pwd`, branch, `HEAD`, status e remoto; não use estado lembrado.
2. Leia `apps/web/build-info.json` e os arquivos realmente envolvidos.
3. Preserve alterações do usuário e não toque em arquivos fora do escopo.
4. Diferencie código implementado, comportamento testado, decisão, requisito,
   opção e horizonte.
5. Não altere código antes de localizar o comando, registro, serviço ou contrato
   que já implementa a operação.

## Invariantes

- Three.js, DOM, painéis e gizmos são projeções ou superfícies, não autoridade.
- Toda mutação persistente passa por comando público.
- Interface, Inspector, console, procedimentos, experimentos e futuras
  automações reutilizam os mesmos serviços de domínio.
- Preview, animação efêmera, seleção, câmera de navegação e estado de painel não
  entram no documento nem no histórico editorial. Objetos câmera são nós
  persistentes distintos.
- Viewers podem compartilhar uma sessão efêmera de animação por definição e
  época comum; matrizes por quadro nunca atravessam essa fronteira.
- Previews de gestos manuais podem transmitir matrizes temporárias limitadas
  porque não possuem definição temporal reproduzível; o término continua
  produzindo no máximo um comando persistente.
- Operações em lote são completamente resolvidas, avaliadas e validadas antes
  da primeira mutação.
- Grupos mantêm transformações locais; expandir um grupo em alvos renderizáveis
  precisa ser uma escolha explícita.
- Programas e experimentos recebem capabilities mínimas, produzem planos
  revisáveis e não acessam DOM, renderer ou sandbox.
- Recursos equivalentes permanecem compartilhados enquanto a semântica permitir.

## Paridade operacional da linguagem SpatialSeed

- Toda operação de domínio oferecida pela GUI (inclusive gestos, lotes,
  parâmetros de materiais, distribuição procedural e simulação) deve ter
  equivalente na CLI nativa e em scripts/procedimentos SpatialSeed. Abrir o
  console ou copiar uma string não é comprovação dessa paridade.
- Use o registro público de comandos e consultas, schemas e serviços de
  domínio compartilhados. A GUI é uma projeção desses contratos. Gestos
  devem produzir parâmetros explícitos; scripts não podem depender de DOM,
  estado de formulário ou renderer. Configurações de interface efêmeras
  permanecem separadas do documento autoritativo.
- Preserve o encapsulamento e dependências públicas dos módulos. Cada
  capacidade deve ter fronteiras explícitas, testes e documentação que
  permitam substituir um módulo independentemente; não duplique a lógica de
  domínio na interface, no console ou em outro interpretador.
- Não amplie permissões do sandbox de scripts por delegação arbitrária ao
  runtime. Registre capacidades autorizadas, valide argumentos/planos,
  mantenha revisão, histórico e atomicidade. Quando uma operação ainda não
  tiver equivalente na linguagem, registre a lacuna como pendência; não a
  apresente como concluída. Verifique execução real pela CLI e pelo caminho
  de scripts/procedimentos, não somente presença em um menu ou registro.

## Interação assistida por LLM

- Consultas de contexto devem ser explícitas, limitadas por escopo, IDs, campos,
  revisão e orçamento; não transmitir o documento completo automaticamente.
- LLMs produzem comandos ou procedimentos nativos revisáveis. A execução de
  scripts mantém o Worker SES, as capabilities autorizadas e a confirmação do
  plano; não introduzir um segundo interpretador ou acesso direto ao DOM.
- Grupos, subgrupos e ocorrências devem ser resolvidos pelos contratos de
  hierarquia existentes. Alterações locais de aparência não modificam todas
  as instâncias da definição sem autorização explícita.
- A validação de um subconjunto da cena deve distinguir alterações observadas
  de alterações fora do escopo. A integração não autoriza envio externo de
  contexto, credenciais, comandos ou publicação remota.

## Forma de entrega

- Para trabalho novo, use o `main` confirmado. Quando o pedido continuar um
  patch anterior, use seu commit confirmado e informe essa base explicitamente;
  não troque silenciosamente de árvore nem declare o patch já integrado ao main.
- Prefira incremento pequeno, testável, reversível e documentado.
- No ambiente principal Android/Termux, forneça comandos completos e evite
  edição manual extensa.
- Para patches canônicos, use `git format-patch` e aplicação por `git am`;
  informe hash da base, SHA-256 do arquivo e hash esperado do commit quando
  estes forem reproduzíveis.
- Autoria principal:
  `Rogerio Duarte <rd@rogerioduarte.org>`.
- Registre assistência, quando aplicável, com:
  `Assisted-by: OpenAI Codex`.
- Não faça push, merge, rebase ou publicação remota sem autorização explícita.

## Validação

Execute validação proporcional ao risco:

```bash
git diff --check
python3 tools/audit_architecture.py
python3 tools/audit_web_entrypoints.py
python3 tools/generate_pwa_precache.py --check
```

No aplicativo, abra o perfil `?application=diagnostics`, consulte primeiro
`runtime test help`, execute a suíte afetada e depois:

```text
runtime test all
```

Mudanças visuais exigem roteiro visual. Mudanças de desempenho exigem benchmark
comparável com build, dispositivo, navegador, cenário e amostras registrados.
Uma regressão observada pelo usuário continua sendo regressão mesmo com a suíte
automática verde.

## Documentação

Ao concluir uma capacidade pública, revise README, documento técnico da
feature, decisões, roadmap, ajuda do runtime e testes. Não copie para documentos
vivos contagens, listas ou hashes que devem ser consultados em Git, no manifesto
de build ou no próprio runtime. Snapshots históricos marcados como obsoletos
permanecem preservados.


## Continuidade — mundos distribuídos (P4–P6)

Leia `docs/project/DISTRIBUTED_WORLDS.md` e `docs/project/DISTRIBUTED_WORLDS_HANDOFF.md` antes de retomar linguagem, simuladores ou P2P. Preserve a base R12/P3; não conceda acesso de rede ao sandbox de procedimentos.

## Autoria de cenas por agentes (P4B3)

Para gerar cenas `.ss`, leia [`docs/authoring/AGENT_AUTHORING.md`](docs/authoring/AGENT_AUTHORING.md), [`docs/authoring/LANGUAGE_SPEC.md`](docs/authoring/LANGUAGE_SPEC.md) e o catálogo de versão `docs/authoring/LANGUAGE_API.json`. Consulte os providers e contratos reais. Não invente APIs de stage, nem confunda domínio de contenção com a física multiescala Gamebras. Preserve a versão estável e mantenha publicação experimental isolada; leia `docs/project/DISTRIBUTED_WORLDS_HANDOFF.md` antes de integrar.

## Convergência funcional e sistemas dinâmicos — P4C

Cada avanço funcional deverá contribuir, quando tecnicamente justificável, para
convergência dos subsistemas, generalização de primitivas, reutilização e redução
do custo computacional. Esses critérios não são linhas separadas de trabalho.
Mantenha especializações quando a generalização aumentar o custo sem benefício.
Mudanças substanciais de escopo exigem análise de impacto, alternativas e aprovação
explícita do autor. Compare benchmarks antes/depois com a mesma carga; capacidades
novas têm baseline próprio. Prefira o checkout experimental existente, commits
locais e backups nos marcos funcionais. Para sistemas sem gráficos, veja
`docs/authoring/DYNAMIC_SYSTEMS.md`; não confunda personagens abstratos com
avatares físicos ou o CLI headless com integração ao editor.

## Bancada e documento de autoria
A cada alteração de capacidade, atualizar os contratos e executar `python tools/generate_authoring_handbook.py` e `--check`. Manter o documento único autocontido, distinguir API implementada, validada e planejada, preservar histórico e não incluir dados privados. Reutilizar o Worker SES e DynamicSystem; UI é projeção, não autoridade. Testar visualmente em retrato e paisagem; benchmarks antes/depois no mesmo checkout. Mudança de escopo substancial requer aprovação explícita.

- P4C projeções: manter exemplos científicos no nível de autoria (`wilson.ss`),
  sem regras específicas no motor. A projeção de estado é observação, não fonte
  de verdade. Preservar os testes de física simplificada e clínicas, medir
  antes/depois, documentar limites e regenerar o handbook. Não declarar
  integração 3D ou validação quantitativa sem testes próprios.

## P5A — ambientes interativos

Use `docs/authoring/INTERACTIVE_STAGES.md`. Preserve os kernels e a autoridade
editorial; pacote .stage.json contém duas fontes SES e apresentação declarativa.
Controles físicos e HUD usam `stage.control`; projeções são efêmeras e buffers
limitados. Não alegar persistência de vínculos, campanha, gestos ou teste WebGL
sem evidência. Publique somente após aceitação do modo jogo integrado e
confirmação do autor. Benchmarks antes/depois continuam obrigatórios.

### P5B-1: projeções compartilhadas e controle direto

Preserve autoridade do DynamicSystem, GUI/CLI e contratos prévios. Entrada normalizada deve escrever somente slots explicitamente declarados. O modo direto reutiliza GameRuntime e controles nativos sem física humanoide; regras de movimento/colisão analítica pertencem à fonte do autor. SVG é observador de buffers geométricos e estados existentes, com orçamento e desligamento; não implemente um segundo motor geométrico ou relógio. Compare as mesmas cargas antes/depois e faça aceitação visual Android antes de publicar. Não alegue exportação autônoma, colisão física móvel, interpolação ou persistência de vínculos nesta fatia. Base P5A publicada `b33c6c128cf5efe6bd7f78248a77062b2aacde61`; confirme HEAD real. Veja `docs/authoring/INTERACTIVE_STAGES.md`.

- Cada mudança distribuída no PWA precisa de identidade de build própria, alinhada a boot/platform e precache. Cache de execução imutável por build; metadados online não sobrescrevem o fallback offline. Não remover armazenamento do usuário para resolver atualização. Autoria deve convergir na mesma superfície, com adaptadores de formatos versionados e revisão de plano, não novos interpretadores nem novas janelas independentes.

## Convergência matemática e geométrica

- Antes de introduzir uma operação, inventariar funções, contratos, dependências e algoritmos equivalentes no projeto. Reutilizar ou generalizar a implementação existente; especializar apenas quando a diferença matemática justificar. Evitar estruturas paralelas responsáveis pelo mesmo conceito.
- Compor abstrações de nível superior a partir de primitivas encapsuladas, testáveis e independentes de GUI/renderização; melhorias de algoritmo nas primitivas devem beneficiar todos os consumidores, sem duplicar implementações.
- Desenho planar, edição de malhas e modelagem 3D devem compartilhar invariantes, operadores e transações quando matematicamente equivalentes. Separar geometria conceitual, apresentação e materialização explícita. Não transformar linhas em tubos implicitamente.
- Verificar regressões, identidade/conectividade, desempenho antes/depois com cargas equivalentes e aceitação visual real quando pertinente. Não confundir testes de núcleo com validação de interface.


## Continuidade operacional — 2026-12-03 · LAB-R1

A cada operação relevante, registrar base (branch, HEAD, build), escopo, decisões, arquivos, testes realmente executados, limitações e próximo passo em `docs/project/DISTRIBUTED_WORLDS_HANDOFF.md` e na documentação viva pertinente. Preservar histórico e atualizar o handout gerado quando suas fontes mudarem. Três cópias: checkout local do usuário (autoridade operacional), snapshot/patch de trabalho da IA (parcial quando for diagnóstico), remoto GitHub (última publicação autorizada). Registrar divergências; não declarar sincronização, commit remoto ou teste humano sem evidência. Não fazer push, merge ou reset automaticamente. Entregáveis usam identificador de versão único, sem sufixo `(1)`.

## Diretriz acústica — I5.1

Princípio de Rogério Duarte: descrever, instanciar e transformar o som com a mesma generalidade da geometria, separando representação e realização. Priorizar repertório clássico de domínio público e edições MIDI com licença compatível comprovada (inclusive atribuições); preferências Bach, Mozart, Wagner e Vivaldi. Bancos instrumentais externos só com proveniência e licença auditáveis; manter opcional e independente quando apropriado. Não inferir licença pela idade da obra. Explicar o escopo da próxima entrega no handoff.

<!-- D1.4-ARCHITECTURE:BEGIN -->

## D1.4 — Arquitetura por capacidades

Referência de arquitetura: [ADR D1.4 — Modularidade e distribuição seletiva](docs/project/ADR_D14_CAPABILITY_ARCHITECTURE.md). Proposta registrada; migração ainda pendente. Reutilizar contratos e registros existentes, resolver capacidades e recursos do projeto atual, sem planos específicos de build nem exceções por título/hash. Aplicar os gates e etapas do ADR antes de homologar.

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


---

## Fonte: `docs/authoring/AGENT_AUTHORING.md`

# Contrato de trabalho para um agente autor de cenas SpatialSeed

Você produz fontes `.ss` para o build identificado em `LANGUAGE_API.json`. Não modifica o motor, não cria interpretador, não publica nem executa código de rede. Use as APIs confirmadas em `LANGUAGE_SPEC.md`, o catálogo `geometry.catalog` exportado pelo usuário e os exemplos reais. Quando catálogo não estiver presente, limite-se aos providers documentados e declare o que precisa ser verificado. Não invente assets, comandos, parâmetros ou schemas.

Entrada esperada: objetivo narrativo, áreas, dimensões, orientação, mobiliário, papéis, restrições, recursos confirmados e, quando pertinente, snapshot de contexto com revisão. Saída: (1) arquivo `.ss` autônomo; (2) descrição breve da composição; (3) verificações de aceitação com pontos/entidades esperados e como consultá-los; (4) funcionalidades que não puderam ser expressas nesta versão. Para cenas completas, prefira uma transação de criação, com grupos anteriores aos filhos. Para mapas/distribuição adicionais, emita arquivos separados que recebem IDs reais após a criação. Não enviar credenciais, dados pessoais ou SDP no contexto do agente.

O agente não deve alegar execução ou validação que não ocorreu. Separe fonte gerada de fonte validada em SES, commit aceito e validação visual. Não atribua funções de jogo a tags semânticas. Personagens, portais, objetivos, eventos e stages só podem ser emitidos como programa quando o catálogo da versão registrar os respectivos contratos; até então, descreva-os como intenção não executável. Ao receber erro, use texto exato, build e revisão para corrigir de forma incremental. O usuário controla a confirmação do plano e a publicação.

Para autoria abstrata P4C, consulte `DYNAMIC_SYSTEMS.md` e `LANGUAGE_API.json`.
Use `system.define` no CLI headless ou na bancada visual Sistemas; não no console espacial. Produza um modelo .ss e
um roteiro JSON de eventos/passos; declare referências, invariantes, resultados
esperados e casos de erro. Não atribua execução à mera geração do plano. Um
`kind:"character"` indica personagem abstrato, não cria avatar ou corpo físico.

## P4C — bancada visual e documento único
No editor, botão **Sistemas** abre `apps/web/systems/` em nova aba. Escolha um exemplo ou carregue .ss, prepare pelo Worker SES existente, revise o plano e inicie explicitamente. Avance passos, emita eventos ou execute roteiro JSON; observe o estado, derivadas e curva numérica amostrada. A sessão é independente do documento 3D, sem associação geométrica ou campanha. Não confundir curva de estado interno com observações clínicas registradas. O botão **Exportar capacidades** baixa um Markdown autocontido com contratos, exemplos e evolução; não exporta projetos ou dados do usuário. O CLI anterior continua compatível. A versão web pública continua inalterada.

Para experimentos físicos, prefira estados, derivadas e operadores declarativos
com unidades explícitas, testes de invariantes e condições de término. O
exemplo `wilson.ss` mostra o plano x-z na bancada e não requer 3D. Não confunda
histórico de posição com simulação de condensação, nem declare calibração
experimental. Use o mesmo contrato para outros sistemas; não invente novos
comandos de renderização ou vínculos ao documento 3D.

## P5A — atualização de integração (prevalece sobre limitações históricas)

Consulte `INTERACTIVE_STAGES.md`: pacote `.stage.json` prepara geometria e sistema
em fluxos SES separados, mas executa o modelo no modo jogo nativo com spawn,
controles por eventos, rastros 3D, lâmpadas, ponteiros e medidores. A interface
chama os contratos `stage.*`, sem nova física. Persistência dos vínculos no projeto,
entradas analógicas, seleção de biblioteca e campanha ainda não implementadas.
O estado do personagem e a simulação permanecem independentes; o avatar padrão
é carregado pelo caminho nativo. A validação visual no dispositivo é pendente.


---

## Fonte: `docs/authoring/LANGUAGE_SPEC.md`

# SpatialSeed — linguagem pública de autoria (P4B3, 0.2.3 experimental)

## Escopo e estado
Esta especificação é um contrato operacional parcial da autoria espacial, não de fases jogáveis. Base humana validada: P4B2 `83cb0edf490d7370323bbd23506e4212d55de282`, 28 gates; o autor confirmou a criação visual de cômodo. P4B3 acrescenta domínios volumétricos, consulta de contenção e kit de autoria. A aprovação humana do novo incremento depende de execução local. A especificação de rede permanece em `../project/DISTRIBUTED_WORLDS.md`; WebRTC foi suspenso após observação inicial de presença 3D e falha de handshake não diagnosticada. Não atribuir causa sem evidência.

## Modelo
Entidade possui identidade persistente, representação geométrica opcional, transformação e relações. Um grupo fornece o referencial dos filhos. Um domínio é um grupo com um par de vetores locais `min` e `max`, cada componente numérico finito, |x| <= 1e9, min < max em cada eixo. O volume é a caixa fechada no referencial local; não é malha nem colisor. Para ponto global p, calcular q = inverse(T_world) p. Contenção é min_i - 1e-9 <= q_i <= max_i + 1e-9. As matrizes são as do kernel afim existente; transformações numericamente singulares são recusadas. Hierarquia não implica contenção e contenção não implica parentesco. Consultar origem de uma entidade, não seu volume físico. Domínios podem sobrepor-se e aninhar-se; não há transferência automática de referencial.

O documento canônico usa instâncias/definições. `domain` é preservado na definição de assembly, incorporado à assinatura e projetado para grupos-raiz e ocorrências. Uma cópia por referência compartilha a definição, não a posição. Identificadores de descendentes podem mudar para IDs de ocorrência durante compactação; reconsulte antes de referenciar. Não persistir handles do programa nem supor que nomes são identificadores exclusivos. Ungroup elimina o próprio grupo/domínio; não transfere o volume aos filhos. Não editar o JSON autoritativo diretamente.

## Execução
Arquivo `.ss`: texto iniciado por `program`, seguido por JavaScript síncrono. `program` é prefixo CLI, não JavaScript. Carregue pelo console (Abrir script); execute, inspecione `plan status`, confirme `plan commit` separadamente. `plan discard` abandona. A revisão deve continuar válida; se mudou, regenere o plano. O Worker SES oferece capabilities explícitas, sem rede/DOM/filesystem. Limite de fonte 100000 caracteres; orçamento de comandos depende da sessão (editor regular até 10000). Não usar loops ilimitados, await ou fetch. Criação, mapas, distribuição e câmera são planos separados. Handles só permitem referir grupos anteriores no mesmo plano; pai existente deve ser grupo ordinário, não ocorrência compactada/assembly. O commit de criação é atômico; repetir a execução acrescenta objetos, não atualiza os antigos.

## API de construção espacial
- `spatial.geometries`: lista autorizada. `runtime query geometry.catalog {}`: parâmetros reais de cada provider. `calc spatial.geometries` se a capability estiver disponível.
- `spatial.create(type, options)`: descritor de geometria conforme catálogo (ex.: box usa `size:[w,h,d]`); opções gerais: `name`, `position:[x,y,z]`, `rotation:[x,y,z,w]` quaternion, `scale:[sx,sy,sz]` positiva, `color` hexadecimal, `parent`, `collisionMode` (`solid`, `sensor`, `none`), `semantic:{role,tags}`, `placement` (apenas sem pai), `materialMaps` quando autorizado. Tags e papel usam tokens minúsculos `[a-z][a-z0-9._-]{0,63}`; até 16 entradas de tags, deduplicadas e ordenadas após normalização. Não passar `domain` a create.
- `spatial.group({name,parent,position,rotation,scale,domain?})`: grupo sem geometria; `domain` opcional com limites explícitos. Preferir `spatial.domain` para novos volumes. Retorna handle.
- `spatial.domain({name,parent,position,rotation,scale,bounds:{min,max}})`: açúcar sintático para grupo com volume. Não cria paredes.
- `spatial.room({name,parent,position,rotation,scale,size:[width,height,depth],thickness,door,wallColor,floorColor})`: domínio com min `[-w/2,0,-d/2]`, max `[w/2,h,d/2]`; eixo Y vertical, piso em y=0, paredes externas ao volume, abertura centrada na frente +Z. `door:false` ou `{width,height}`. Sem teto nem porta móvel. Emite 6 intenções sem abertura, 8 com abertura, incluindo grupo. Dimensões e espessura finitas entre 0.001 e 10000; abertura exige laterais e verga >= 0.001. Interior e paredes são distintos.
- `spatial.stats()`: contagem e geometrias. `spatial.map` e `spatial.scatter` dependem de permissões, consulte documentação P3 e contratos dinâmicos; exigem IDs existentes. Não misturar famílias de operações em um plano.

## Consultas públicas
`runtime query scene.context.contracts {"prefix":"scene.","limit":100}` fornece registro de contratos; `runtime query geometry.catalog {}` fornece catálogo. A lista de comandos públicos não significa que todos sejam autorizados dentro de um programa. `runtime query scene.context.inspect {"scope":"roots","expandDescendants":true,"fields":["identity","hierarchy","transform","geometry","semantic","domain"],"limit":100}`. Campos: identity, transform, geometry, appearance, hierarchy, semantic, domain. Escopos roots, selection, ids; filtros kind/name; offset/nextOffset, expectedRevision. Até 200 resultados, 10000 visitas, 64 KiB. Reconsulte se a revisão mudou. `scene.context.diff` compara exatamente IDs observados.

`runtime query scene.domain.contains {"domainId":"ID_REAL","point":[0,1,0]}` ou substitua `point` por `entityId` (origem mundial). Retorna `revision,domainId,entityId,point,local,inside,mode`. `expectedRevision` opcional. Sem varredura da cena e sem mutação. Erros para ID inexistente, volume inválido, ponto não finito ou revisão obsoleta. Não é teste de colisão ou ocupação física total.

## Limites explícitos / roadmap de autoria
P4B3 implementa volumes e contenção por ponto/origem; não implementa lista de ocupantes, proximidade global, portal funcional, instância criada por comando de procedimento ou mudança automática de escala. Instâncias existentes preservam domínios no roundtrip. P5A: expor GameRuntime e InteractionRuntime por contratos de personagens, câmera de jogo, áudio, eventos, ações, condições, estados, diálogo e objetivos; manter sessão separada do documento. P5B: contrato de stage, spawn, progressão, checkpoints, campanha e transições, teste de reconstrução da Estação R12 pela linguagem. Não usar `spatial.stage`, `spatial.character`, `spatial.portal`, `spatial.asset` ou `spatial.on` como se existissem. Criar schema de stage quando houver implementação real. Multiplayer, autoridade distribuída e sincronização P6 permanecem em suspensão; preservar interfaces existentes.

Referências de detalhe: `../project/MANUAL_PROCEDIMENTOS_P2.md`, `../project/PROCEDURAL_LLM_P3.md`, `LANGUAGE_API.json`, `AUTHORING_GUIDE.md`, `AGENT_AUTHORING.md`, `../../examples/procedures/ubs-p4b3.ss` e código dos providers.

## Sistemas dinâmicos experimentais — P4C (CLI headless)

A extensão `system.define` está disponível na bancada visual e no CLI dedicado
`tools/system_cli.mjs`, mediante capability explícita, no mesmo WorkerKernel e
SES. Ela emite uma intenção portátil revisável; a definição não executa o modelo
nem concede acesso ao host. A execução do plano utiliza `DynamicSystem`,
`SimulationSessionState` (mesma classe exportada como `GameSessionState`),
`TemporalRuntime`, `TemporalExecutionController`, `IncrementalPropertyGraph` e
`InteractionRuntime`. Leia [DYNAMIC_SYSTEMS.md](DYNAMIC_SYSTEMS.md) para o contrato,
limites, exemplos e proveniência do módulo de diabetes. O formato `.ss` e o
prefixo `program` permanecem. Não misturar planos espaciais com `system.define`;
a integração com o documento/editor, personagem geométrico, estágio e projeções
é uma etapa posterior. A versão/build web permanece P4B3; a disponibilidade do
CLI é identificada pelo contrato e pelo commit P4C local.

## P4C — bancada visual e documento único
No editor, botão **Sistemas** abre `apps/web/systems/` em nova aba. Escolha um exemplo ou carregue .ss, prepare pelo Worker SES existente, revise o plano e inicie explicitamente. Avance passos, emita eventos ou execute roteiro JSON; observe o estado, derivadas e curva numérica amostrada. A sessão é independente do documento 3D, sem associação geométrica ou campanha. Não confundir curva de estado interno com observações clínicas registradas. O botão **Exportar capacidades** baixa um Markdown autocontido com contratos, exemplos e evolução; não exporta projetos ou dados do usuário. O CLI anterior continua compatível. A versão web pública continua inalterada.

### Observação planar de sistemas dinâmicos
A bancada visual projeta dois campos numéricos da mesma entidade em eixos
ortogonais, com histórico limitado; não é uma instrução adicional de autoria
nem vinculação a uma geometria. Exemplo `examples/systems/wilson.ss` usa a
API `system.define` já existente. Consulte `DYNAMIC_SYSTEMS.md` para equações,
controle do campo, limites e testes. A simulação pode rodar sem gráfico.

## P5A — atualização de integração (prevalece sobre limitações históricas)

Consulte `INTERACTIVE_STAGES.md`: pacote `.stage.json` prepara geometria e sistema
em fluxos SES separados, mas executa o modelo no modo jogo nativo com spawn,
controles por eventos, rastros 3D, lâmpadas, ponteiros e medidores. A interface
chama os contratos `stage.*`, sem nova física. Persistência dos vínculos no projeto,
entradas analógicas, seleção de biblioteca e campanha ainda não implementadas.
O estado do personagem e a simulação permanecem independentes; o avatar padrão
é carregado pelo caminho nativo. A validação visual no dispositivo é pendente.

### Extensão experimental P5B-1

`system.define` admite slots `inputs` tipados, reservados ao host; `spatialseed.stage-presentation/1` admite controle direto, bindings, câmera relativa e SVG derivado das malhas. Leia o contrato exato em `INTERACTIVE_STAGES.md`; esses campos são opcionais, não disponíveis no P5A publicado. Nenhum novo acesso a DOM, Three, rede ou execução arbitrária foi concedido ao SES.


---

## Fonte: `docs/authoring/LANGUAGE_API.json`

```json
{
  "schemaVersion": 1,
  "build": "20261202-p5b-stability-r2",
  "version": "0.2.4",
  "status": "experimental",
  "sourceFormat": {
    "extension": ".ss",
    "prefix": "program",
    "language": "synchronous JavaScript in SES",
    "commit": "plan commit",
    "preview": "plan status",
    "discard": "plan discard",
    "maxSourceChars": 100000
  },
  "capabilities": [
    {
      "name": "spatial.create",
      "returns": "object handle",
      "args": [
        "type",
        "options"
      ],
      "options": [
        "name",
        "position",
        "rotation",
        "scale",
        "parent",
        "color",
        "geometry",
        "placement",
        "materialMaps",
        "collisionMode",
        "semantic",
        "provider-specific fields"
      ],
      "requirements": [
        "authorized geometry provider",
        "parent earlier ordinary group handle or existing ordinary group ID",
        "materialMaps capability when used"
      ],
      "planFamily": "creation"
    },
    {
      "name": "spatial.group",
      "returns": "group handle",
      "options": [
        "name",
        "parent",
        "position",
        "rotation",
        "scale",
        "domain"
      ],
      "planFamily": "creation"
    },
    {
      "name": "spatial.domain",
      "returns": "group handle",
      "options": [
        "name",
        "parent",
        "position",
        "rotation",
        "scale",
        "bounds"
      ],
      "required": [
        "bounds"
      ],
      "planFamily": "creation"
    },
    {
      "name": "spatial.room",
      "returns": "group handle",
      "options": [
        "name",
        "parent",
        "position",
        "rotation",
        "scale",
        "size",
        "thickness",
        "door",
        "wallColor",
        "floorColor"
      ],
      "planFamily": "creation"
    },
    {
      "name": "spatial.stats",
      "returns": "stats"
    },
    {
      "name": "spatial.map",
      "requiresCapability": "appearance.maps.m2.set",
      "planFamily": "maps",
      "target": "existing IDs"
    },
    {
      "name": "spatial.scatter",
      "requiresCapability": "surface.scatter.s1.set",
      "planFamily": "scatter",
      "target": "existing IDs"
    }
  ],
  "geometryCatalogQuery": "runtime query geometry.catalog {}",
  "capabilityCatalogQuery": "runtime query scene.context.contracts {}",
  "queries": [
    {
      "id": "scene.context.inspect",
      "fields": [
        "identity",
        "transform",
        "geometry",
        "appearance",
        "hierarchy",
        "semantic",
        "domain"
      ],
      "maxItems": 200,
      "maxBytes": 65536
    },
    {
      "id": "scene.context.diff",
      "args": [
        "before"
      ]
    },
    {
      "id": "scene.domain.contains",
      "required": [
        "domainId"
      ],
      "oneOf": [
        "point",
        "entityId"
      ],
      "optional": [
        "expectedRevision"
      ],
      "returns": [
        "version",
        "revision",
        "domainId",
        "entityId",
        "point",
        "local",
        "inside",
        "mode"
      ]
    },
    {
      "id": "scene.svg.preview",
      "returns": [
        "svg",
        "triangles",
        "omitted"
      ],
      "mutates": false,
      "note": "Orthographic projection from resident geometry and active camera; editor or game; bounded; no SVG picking"
    }
  ],
  "bounds": {
    "min": "finite numeric vector3",
    "max": "finite numeric vector3",
    "constraints": [
      "abs(component)<=1e9",
      "min_i<max_i"
    ],
    "boundaryToleranceLocal": 1e-09
  },
  "coordinateConvention": {
    "vertical": "Y",
    "rotation": "quaternion xyzw",
    "roomFront": "+Z"
  },
  "notImplemented": [
    "stage",
    "geometric character authoring",
    "portal",
    "asset instantiation through procedure",
    "objective",
    "dialogue",
    "stage transitions",
    "domain occupancy enumeration",
    "full object volume containment",
    "domain-runtime transfer",
    "automatic multiplayer discovery"
  ],
  "examples": [
    "examples/procedures/ubs-p4b3.ss"
  ],
  "validation": [
    "tools/test_domain_language_p4b3.mjs",
    "tools/test_distributed_p4b.mjs"
  ],
  "headlessSystem": {
    "contract": "spatialseed.system/1",
    "status": "implemented-experimental-cli-and-visual-lab",
    "capability": "system.define",
    "availableIn": "tools/system_cli.mjs prepare; apps/web/systems/ (Worker SES); not spatial editor console",
    "prepare": "node tools/system_cli.mjs prepare source.ss plan.json [context.json]",
    "execute": "node tools/system_cli.mjs run plan.json scenario.json",
    "modelFields": [
      "version",
      "id",
      "timeUnit",
      "entities",
      "derived",
      "operators",
      "events",
      "relations"
    ],
    "entityKinds": [
      "entity",
      "character"
    ],
    "timeUnits": [
      "second",
      "minute",
      "step"
    ],
    "expressionOperators": [
      "get",
      "add",
      "sub",
      "mul",
      "div",
      "min",
      "max",
      "round",
      "sin",
      "cos",
      "atan2",
      "sqrt",
      "hypot",
      "abs",
      "floor",
      "ceil",
      "clamp",
      "mod",
      "lerp",
      "hash1d",
      "eq",
      "ne",
      "lt",
      "lte",
      "gt",
      "gte",
      "not",
      "and",
      "or",
      "if",
      "concat"
    ],
    "limits": {
      "entities": 256,
      "fieldsPerEntity": 256,
      "derived": 512,
      "operators": 512,
      "events": 512,
      "relations": 4096,
      "stepsPerRun": 10000
    },
    "examples": [
      "examples/systems/population.ss",
      "examples/systems/queue.ss",
      "examples/systems/diabetes-pbl.ss",
      "examples/systems/wilson.ss"
    ],
    "validation": [
      "tools/test_p4c_dynamic.mjs --ses",
      "tools/test_system_cli.mjs"
    ],
    "notImplemented": [
      "binding to geometry or game player",
      "mixed spatial/dynamic plans",
      "project embedding of dynamic system",
      "session resume",
      "stage progression",
      "continuous integrator",
      "3D/clinical PBL-specific interface"
    ]
  },
  "visualLab": {
    "entry": "apps/web/systems/",
    "editorButton": "Sistemas",
    "documentationExport": "Exportar capacidades",
    "reviewRequired": true,
    "snapshotIndependentOf3D": true,
    "maxStepsPerCommand": 1000,
    "maxStepsPerSession": 10000,
    "projection": {
      "type": "paired-numeric-fields",
      "maxEntities": 32,
      "maxSamples": 300,
      "maxFields": 512,
      "circleGuideOptional": true,
      "updatesState": false
    },
    "playPause": true
  },
  "interactiveStage": {
    "status": "P5B-R2-experimental-candidate",
    "contract": "spatialseed.stage/1",
    "presentation": "spatialseed.stage-presentation/1",
    "entry": "apps/web/ (Experimento 3D)",
    "commands": [
      "stage.prepare",
      "stage.start",
      "stage.advance",
      "stage.control",
      "stage.stop"
    ],
    "queries": [
      "stage.status",
      "stage.svg"
    ],
    "sources": [
      "geometry",
      "system"
    ],
    "entryPoint": "center of player root proxy [x,y,z]",
    "controlActions": [
      "play",
      "pause",
      "toggle",
      "reset",
      "event"
    ],
    "projectionKinds": [
      "track",
      "lamp",
      "needle",
      "meter",
      "transform",
      "visibility",
      "native-mesh-svg"
    ],
    "documentation": "INTERACTIVE_STAGES.md",
    "example": "apps/web/systems/wilson.stage.json",
    "notImplemented": [
      "persistent stage links in project",
      "analog drag of physical dials",
      "native orthographic WebGL and frame interpolation",
      "physical collision response to projections",
      "campaign progression",
      "automatic gesture mapping",
      "library avatar chooser",
      "arbitrary SVG widget authoring and standalone interactive SVG export"
    ],
    "direct": {
      "player": "root handle; collisionMode none; no humanoid",
      "inputs": "system.inputs [{ref,kind:axis|button}] plus presentation.inputs [{channel,ref}]; channels forward,strafe,jump,sprint,jumpPressed,sprintPressed",
      "camera": "{eye,look,follow?,fov?,yawRef?}; yawRef numeric degrees about +Y; offsets rotate with heading when present; follow mask in world axes; perspective WebGL, orthographic SVG",
      "bindings": "[{target,translate?,rotate?,scale?,visible?}]; translation world delta; rotation XYZ degrees and scale factor around canonical pivot",
      "actionLabels": "optional {jump,sprint}",
      "stopWhen": "boolean state ref",
      "audio": "optional spatialseed.stage-audio/1 descriptor; compositions (signal-composition/1), sampleRate, boolean rising-edge cues, gain and optional gainRef; see INTERACTIVE_STAGES.md; no audio capability in SES",
      "svgPreview": "optional boolean; stage.svg returns SVG string, triangles, omitted; native controls remain active",
      "example": "apps/web/systems/orbital.stage.json"
    }
  }
}
```


---

## Fonte: `docs/authoring/DYNAMIC_SYSTEMS.md`

# SpatialSeed — sistemas dinâmicos declarativos (P4C / primeiro marco headless)

## Contrato e execução

`system.define(model)` é capability do CLI dedicado e da bancada visual separada, não do console espacial. Emite
um plano com uma única intenção `system.define`; não executa o sistema no SES.
O SES é executado em subprocesso limitado por timeout (10 s) e heap V8 de 128 MiB; o host recebe
somente dados clonáveis. O CLI não fornece rede, filesystem, DOM ou geometry à
fonte. `prepare` valida e cria um novo arquivo de plano (recusa sobrescrita);
`run` valida novamente e cria uma sessão independente, sem Three.js, renderer,
corpo físico, DOM ou relógio de parede. Não altera o documento SpatialSeed.

```
node tools/system_cli.mjs prepare examples/systems/population.ss /tmp/pop-plan.json
node tools/system_cli.mjs run /tmp/pop-plan.json examples/systems/population-scenario.json
```

O formato tem prefixo `program`, JavaScript síncrono no SES e um modelo com
`version:"spatialseed.system/1"`, `id`, `timeUnit` (`second`, `minute`, `step`),
`entities`, `derived?`, `operators?`, `events?`, `relations?`. A unidade é um
rótulo sem conversão automática. Cada passo é uma transição discreta de duração
1 na unidade declarada; o operador fornece a equação de diferenças. Não há
solver de EDO contínua ou adaptação de passo. Um exemplo de Euler explícito
está em `population.ss`.

- Entidade: `{id,name?,kind?:"entity"|"character",state:{field:scalar}}`.
  Campo escalar é número finito, texto, booleano ou null; a escrita conserva o
  tipo inicial. `character` é identificação sem corpo, posição ou controlador.
  IDs de entidades e campos são tokens ASCII `^[A-Za-z][A-Za-z0-9_-]{0,63}$`;
  `constructor`, `prototype` e `__proto__` são proibidos. Nomes não são IDs.
- Derivada: `{entity,field,expr}`. Referências a campos existentes ou derivadas
  anteriores. Recalcula pelo grafo incremental; sem dependência circular.
- Operador: `{id,entity,when?:expr,set:{field:expr}}`. Avaliado uma vez por passo.
  Todos os operadores observam o estado antes do passo. Escritores temporais
  duplicados para o mesmo campo são recusados; não há ordem implícita de escrita.
- Evento: `{id,entity,rules:[{when?:expr,set:{field:expr}}]}`. IDs minúsculos
  separados por ponto/hífen; `InteractionRuntime` escolhe o binding por evento.
  A primeira regra verdadeira é executada; nenhuma regra = sem alteração.
  As expressões de uma regra observam o estado anterior. Evento não avança
  implicitamente o relógio; faça passos explícitos após o evento. Não há
  propagação recursiva de eventos ou ações arbitrárias do host.
- Relação: `{from,to,type}` com IDs existentes. Descritor persistido no plano,
  sem comportamento automático. Não implica contenção ou transformação.
- Expressões: literais escalares ou arrays `[op,...args]`. `['get','field']`
  referencia o campo da própria entidade, `['get','id.field']` outra entidade.
  `add,mul,min,max` recebem 2–32 números; `sub,div` são binários; `round` unário; `eq,ne`
  igualdade estrita, `lt,lte,gt,gte` comparações numéricas (falso para não
  números); `and,or,not` booleanizam com curto-circuito, `if` avalia apenas o ramo
  escolhido, `concat` converte argumentos em texto. Não se aceitam strings de
  código, eval, callbacks, propriedades arbitrárias ou resultados não finitos.
  Validação estrutural na preparação; tipos/valores de resultados que dependem
  de estado são validados durante execução, antes de publicar mudanças.
- P5C-1 (candidato): novos operadores puros `sin(x)`, `cos(x)` (radianos),
  `atan2(y,x)` (radianos), `sqrt(x)` (x >= 0), `hypot(x,y)`, `abs(x)`,
  `floor(x)`, `ceil(x)`, `clamp(x,lo,hi)` (lo <= hi), `mod(x,m)` (m > 0,
  resto não negativo, normalizado para +0), `lerp(a,b,t)` (interpolação linear,
  aceita extrapolação), `hash1d(seed,index)` (uint32, resultado em [0,1),
  algoritmo inteiro fixo no avaliador, sem RNG ambiente). Todos exigem argumentos
  numéricos finitos e rejeitam resultado não finito. `add` e `mul` com mais de dois
  argumentos avaliam na ordem da esquerda para a direita; `min/max` são limitados
  a 32 argumentos. As operações existentes com dois argumentos são preservadas.
  Não há alteração de schema ou limites de AST. Funções transcendentais seguem
  Math do ECMAScript, sem promessa de igualdade bit a bit entre plataformas.
  Reutilize derivadas nomeadas e `get` para compartilhar expressões entre entidades;
  isso não acrescenta funções arbitrárias, arrays de estado ou callbacks ao modelo.
  Exemplo: `['add', ['mul', 0.7, ['sin', ['get','phase']]], ['mul', 0.3,
  ['sin', ['mul', 2, ['get','phase']]]]]` representa uma composição harmônica.
  A mesma expressão é aplicável a trajetórias e sinais; não implementa render
  acústico nem amostragem em frequência de áudio. Fixtures de autoria permanecem opcionais.
- Roteiro JSON: lista de `{event:"id"}` ou `{steps:n}`. Até 1000 entradas,
  10000 passos totais. `run` escreve o snapshot final em stdout; não há retomada
  a partir desse snapshot nesta versão. O plano inicial é persistível em JSON.

A implementação usa a mesma classe de estado do GameRuntime, com atualização
em lote validada antes da publicação. O grafo incremental mantém o índice de
campos escalares para observação e derivação. Não é um segundo estado persistente;
ambos são atualizados no mesmo commit de passo/evento. O runtime temporal
permanece a autoridade de avaliação; o contrato de expressões não é um segundo
interpretador de scripts JavaScript. O CLI não lê comandos do shell dentro de
scripts. Limites: 100000 caracteres de fonte, 256 entidades, 256 campos por
entidade, 512 derivadas/operadores/eventos, 4096 relações, 100 regras por evento,
24 níveis e 4096 nós por expressão; orçamento global 50000 nós de modelo.

## Exemplo diabetes: proveniência e equivalência

`diabetes-pbl.ss` contém os estados iniciais, equações de evolução, regras e
durações de ações extraídos de `modules/diabetes/aventura_diabetes.json` do
Gamebras, branch `feat/diabetes-pbl-v6.4.1`, HEAD
`82299540e8617ef0380c4a339fe08c9a5965bb3c`. Fonte recuperada do HTML offline
`gamebras-diabetes-offline.html`, SHA256
`2cf3bdcdd76d025f85c833f5b74275f230a8eb12f81bf06fd7b2d11115ebe861`.
O script converte as expressões e regras originais em primitivas genéricas;
observações são campos escalares com presença explícita, pontuação positiva é
atribuída uma vez por ação, desfecho e classificação são campos de estado.
O adaptador fica no exemplo, nunca na engine. Não se importa a antiga engine.
O seletor `snapshot.caseId` escolhe um caso por sessão (default `hypo`).

```
node tools/system_cli.mjs prepare examples/systems/diabetes-pbl.ss /tmp/diabetes-plan.json examples/systems/diabetes-hypo-context.json
node tools/system_cli.mjs run /tmp/diabetes-plan.json examples/systems/diabetes-hypo-scenario.json
node tools/test_p4c_dynamic.mjs --ses
```

Os 16 testes clínicos originais foram reexecutados no material de referência.
`diabetes-oracle.json` contém as saídas do runtime original após cada ação e
seu avanço de tempo, nas oito rotas adequadas e três rotas adicionais de erro/
atraso (81 comparações). O teste novo compara estado fisiológico, observações
realizadas, duração, pontuação, feedback, classificação e desfecho; não compara
UI, logs completos, traçado dos grafos, histórico, aula, facilitação, animação,
multiplayer, equipe ou localização. A lógica de regras é equivalente às rotas
exercitadas, não prova equivalência universal das 50 ações. O modelo permanece
uma aproximação educacional, não ferramenta de decisão clínica. Não altera nem
atualiza os critérios médicos originais. Os testes originais exigem revisão
clínica humana independente antes de uso educacional real.

## Limites e continuidade

Integração de `system.define` ao console espacial e persistência do modelo no
projeto, associação de entidades abstratas a ocorrências geométricas, portas,
portais, ocupação, projeções 2D/3D, prontuário e facilitadora, execução conjunta
dos oito pacientes no relógio compartilhado, campanha e progressão ainda não
implementados. O complexo hospitalar deve permanecer caso de aceitação de
integração. Não criar outro motor de jogo ou subsistema clínico especializado.
Benchmark antes/depois deve usar a mesma carga existente; o sistema novo recebe
baseline próprio (sem atribuir speedup a uma API que antes não existia).

## P4C — bancada visual e documento único
No editor, botão **Sistemas** abre `apps/web/systems/` em nova aba. Escolha um exemplo ou carregue .ss, prepare pelo Worker SES existente, revise o plano e inicie explicitamente. Avance passos, emita eventos ou execute roteiro JSON; observe o estado, derivadas e curva numérica amostrada. A sessão é independente do documento 3D, sem associação geométrica ou campanha. Não confundir curva de estado interno com observações clínicas registradas. O botão **Exportar capacidades** baixa um Markdown autocontido com contratos, exemplos e evolução; não exporta projetos ou dados do usuário. O CLI anterior continua compatível. A versão web pública continua inalterada.

## Projeções dinâmicas e experimento de Wilson (P4C)

O exemplo `examples/systems/wilson.ss` descreve três partículas abstratas em um
campo magnético uniforme, no plano x-z. `system.define` permanece inalterado.
Cada passo usa uma rotação Cayley/Boris do vetor velocidade; a posição avança
pela média da velocidade anterior e da rotacionada, com perda fenomenológica
por fator multiplicativo. A trajetória para ao sair do círculo ou ao cair
abaixo do limiar de velocidade. A razão carga/massa relativa diferencia alfa,
elétron e pósitron; o campo é uma entidade independente. As unidades são
escaladas, dt=0,025 por passo, e não representam medidas calibradas.
O exemplo não modela produção estocástica, decaimento nuclear, interação
microscópica, supersaturação, condensação, difusão de gotículas, relatividade,
nem o detector real. Os rastros são histórico de posições calculadas.

No botão Sistemas, escolha Câmara de Wilson — dinâmica, prepare/revise e inicie.
Reproduza ou avance em passos; pause antes de emitir `field.increase`,
`field.decrease`, `field.reverse`, `field.off` ou `field.reset`. `field.reset`
redefine apenas o campo; Reiniciar sessão restaura todas as condições iniciais.
Contexto JSON opcional `{ "B": 0, "loss": false }` (campo entre -8 e 8,
sem amortecimento). O roteiro padrão avança 120 passos. A reprodução é apenas
um controle visual (passos explícitos), não usa o tempo de parede como física.

A projeção XY da bancada é genérica: selecione dois nomes de campos numéricos
na mesma entidade (inclusive derivadas). A escala é isotrópica, automática ou
centrada em zero com semiextensão manual; guia circular opcional é visual,
não limite físico. Até 32 trajetórias, 300 amostras e 512 campos registrados;
os traços mostram a janela recente. O exemplo tem preset x/z e semiextensão
1,35. Outros sistemas podem usar a projeção sem adotar física de partículas.
Não existe ainda vínculo automático entre essas posições e geometrias 3D do
projeto: o cenário estático do laboratório é um documento independente.

Teste: `node tools/test_wilson_dynamic.mjs --ses`; verifica conservação de
norma sem perda, rotação analítica discreta, sinais opostos, reversão do campo,
linha reta sem campo, dissipação e permanência dentro do círculo. Não é uma
validação experimental quantitativa da câmara física.

## P5A — atualização de integração (prevalece sobre limitações históricas)

Consulte `INTERACTIVE_STAGES.md`: pacote `.stage.json` prepara geometria e sistema
em fluxos SES separados, mas executa o modelo no modo jogo nativo com spawn,
controles por eventos, rastros 3D, lâmpadas, ponteiros e medidores. A interface
chama os contratos `stage.*`, sem nova física. Persistência dos vínculos no projeto,
entradas analógicas, seleção de biblioteca e campanha ainda não implementadas.
O estado do personagem e a simulação permanecem independentes; o avatar padrão
é carregado pelo caminho nativo. A validação visual no dispositivo é pendente.

### P5B-1: entradas tipadas (extensão aditiva)

`inputs:[{ref:'input.x',kind:'axis'},{ref:'input.fire',kind:'button'}]` reserva campos iniciais neutros de entidades (0/false), sem escritores temporais ou de eventos. `sampleInputs({'input.x':0.5,'input.fire':true})` valida todas as entradas como lote atômico; rejeita campos desconhecidos, derivados, fora da faixa ou ausentes. A amostra precede o passo discreto. O mesmo mecanismo permite replay por agente/CLI JavaScript ou o adaptador do GameRuntime. Consulte `INTERACTIVE_STAGES.md` para vínculos, câmera e SVG. A evolução continua independente da projeção. Não presumir suporte de `inputs` em P5A.


---

## Fonte: `docs/authoring/INTERACTIVE_STAGES.md`

# P5A — ambientes interativos no modo jogo (primeiro incremento candidato)

Base real confirmada: `3b6dd04d99c51e452c0b731431635a6ad14b07a5` (P4C Wilson, 36 gates; SES real e benchmarks Android). Este incremento não altera o GameRuntime, a física de partículas, o estado clínico ou os kernels de execução. É a primeira conexão: documento espacial + DynamicSystem + controles + projeções transitórias do renderer. Não constitui campanha, portal, física de corpos dinâmicos vinculados, restauração de sessão ou persistência dos vínculos no projeto.

## Fonte de autoria portátil

Um arquivo `.stage.json` tem schema `spatialseed.stage/1` com campos `version`, `title`, `geometry` (texto .ss), `system` (texto .ss), `context` (JSON opcional para `snapshot` do sistema), `entry:[x,y,z]`. Ambas as fontes começam com `program`. O host introduz `const entry = [...]` na fonte espacial antes da execução; use esse valor como posição central da geometria do jogador. Para ajustar a entrada em outra fase, altere o pacote ou o campo da GUI. A geometria deve criar seus próprios objetos; não pode anexar a pais preexistentes por ID. Até 1000 intenções de geometria. Cada fonte até 100000 caracteres; pacote serializado até 250000 caracteres. Não há execução automática de rede, DOM ou JS fora do SES.

A fonte espacial retorna um descritor `spatialseed.stage-presentation/1` (ver `examples/stages/wilson-geometry.ss`, exemplo completo no handbook). O sistema usa `system.define` inalterado. As duas fontes têm capabilities separadas e o host valida ambas antes da confirmação. Os objetos referidos devem ser **handles** de geometrias raiz criadas no próprio plano; não usar nomes como IDs, grupos ou ocorrências compactadas. Referências de estado são `entidade.campo` (incluindo derivadas). `$playing` é observação booleana do estado do controle de execução, não propriedade gravável do modelo. O formato de projeções não cria física adicional.

Campos da apresentação:
- `version` igual a `spatialseed.stage-presentation/1`.
- `player`: handle de uma geometria raiz com dimensões adequadas ao corpo. `game.start` usa a mesma fonte padrão do editor (Fox.glb, se presente, senão fallback original), sem novo asset. O ponto de entrada é a posição do proxy, não dos pés. O usuário pode testar clips efetivamente carregados quando parado no chão pela API nativa `character.animation.play` e voltar ao movimento. Nenhuma associação automática por nome de clip, nenhuma garantia de gesto humano sem inspeção visual.
- `intervalMs`: inteiro 25–2000, padrão 40. A cada intervalo, no máximo um passo discreto; tempo de parede não altera dt nem acumula catch-up. Até 10000 passos por sessão; execução começa pausada.
- `controls`: até 32 `{id,label,target,action,event?,range?}`. `target` é uma geometria raiz, exclusiva entre controles e distinta do jogador. `action`: `play`, `pause`, `toggle`, `reset`, `event`. Quando `event`, exige ID real do modelo. `range` distância máxima do centro do jogador ao centro mundial do alvo em unidades da cena (0.5–20, padrão 5). Clique/toque sem arrasto ou botão equivalente do HUD emitem o mesmo comando. A projeção do aparelho não é um colisor móvel. Não há entrada analógica contínua nem arraste de dial nesta fatia: botões +/- ajustam o estado em eventos discretos.
- `tracks`: até 32 `{anchor,xyz,color,maxPoints?}`. `anchor` é handle raiz de referência visual; `xyz` tem 3 números finitos ou referências numéricas. Coordenadas relativas à posição e rotação do anchor, em unidades mundiais (a escala geométrica da âncora é intencionalmente ignorada pelo attachRuntimeVisual nativo). `color` #RRGGBB; 2–300 pontos por rastro; buffer reutilizado, marca da última posição; sem trilha estática. `reset` limpa a janela.
- `indicators`: até 32 `{anchor,kind,ref,offset,size,color,scale?}`. `lamp` exige booleano, acesa/apagada; `needle` exige número, rotação em torno de Y por `ref * scale` radianos. `offset` local sem escala da âncora, `size` positivo até 2; cor hexadecimal. A projeção só muda quando o valor muda, sem mutação editorial.
- `meters`: até 16 `{label,ref,graph?}`. Escalar numérico, booleano ou texto; gráficos exigem número, janela de 300 amostras, escalas independentes (não comparar amplitudes entre séries sem os valores numéricos). O HUD tem controle gráfico opcional; não executa código visual do autor.

## Execução e inspeção

Abra um projeto novo no editor, botão **Experimento 3D**, carregue exemplo ou importe um `.stage.json`, configure entrada, **Preparar SES**, examine Plano para revisão, **Confirmar e jogar**. O commit espacial é explícito, usa `program.plan.commit` e a autoridade nativa. O SES retorna handles; o host associa apenas IDs resultantes do commit. Preparação não modifica o documento. Uma falha depois do commit mantém os objetos já confirmados; sair do jogo remove apenas visuais e sessão transitória. Não carregar automaticamente outro projeto nem sobrescrever o atual.

Contratos públicos `runtime command stage.prepare <pacote>`, `runtime command stage.start {}`, `runtime command stage.advance {"steps":1}`, `runtime command stage.control {"id":"power"}`, `runtime command stage.stop {}`, `runtime query stage.status {}`. O argumento de prepare é o pacote inteiro (JSON em uma linha no console). A GUI usa os mesmos comandos; `stage.advance` para execução explícita (1–100 passos por comando). `stage.control` aplica regra de alcance igualmente na GUI e na CLI; não exige render para a equação mas este adaptador exige modo jogo. A bancada e CLI headless anteriores continuam independentes.

## Wilson, roteiro humano e limites

O exemplo é um laboratório aberto leve, sem o cenário completo de vidro da autoria anterior. Ande até a bancada; pressione Ligar/pausar (botão físico ou HUD), veja três trajetórias nascerem e a luz ficar verde. Pressione Campo +/−, Inverter B ou Zerar B; o dial deve girar conforme B, as trajetórias futuras devem mudar e o HUD deve apresentar valores calculados. Reiniciar restaura o estado e limpa rastros; sair pelo comando nativo encerra a evolução e libera recursos, mantendo a geometria confirmada. Teste também arrastar câmera sem disparar controle; afastar-se mais de 4 m deve rejeitar ação; ponto de entrada alternativo deve mudar o spawn. Teste a pose apenas se um clip carregado for listado. Inspecione retrato e paisagem e teste a navegação/colisão. Não confundir integração física aproximada com validação quantitativa da câmara ou condensação real. O vidro foi omitido para não ocultar os rastros nesta fatia.

## Evolução e publicação

Validações do incremento: `tools/test_stage_p5a.mjs` (fixture, `--ses`, `--vendor` com loader real), `tools/test_stage_projection_p5a.mjs` (Three real, adaptador de âncora sem WebGL). Comparar os mesmos benchmarks antes/depois incluindo Wilson, e medir a apresentação no dispositivo separadamente. O caminho de navegador e os gestos requerem confirmação humana. Persistência de modelo+vínculos em documento, seleção de biblioteca de personagens, controles analógicos, adaptação ao hospital e progressão ainda pendentes. A publicação experimental fica condicionada à aceitação do modo jogo integrado e não é autorizada implicitamente por este patch. Sem clone, bundle ou push; use o checkout existente. O documento de capacidades e evolução é regenerado junto do código.

## P5B-1 — controle direto e representação vetorial (aditivo, candidato)

Base publicada confirmada: `b33c6c128cf5efe6bd7f78248a77062b2aacde61`. Os contratos /1 anteriores são preservados; as opções abaixo exigem P5B-1. As afirmações anteriores de ausência de entrada analógica e transformações gerais referem-se a P5A. Não presumir suporte aos campos novos no editor P5A publicado. Não criar outro GameRuntime, física ou interpretador.

**Entradas de sistema:** `system.define` aceita `inputs:[{ref:"input.x",kind:"axis"},{ref:"input.fire",kind:"button"}]`, até 32. Cada referência é um campo escalar inicial declarado (`0` para axis, `false` para button), reservado à entrada, não gravável por operadores/eventos. O host amostra todas as entradas atomicamente antes do passo com `DynamicSystem.sampleInputs({...})`; eixos finitos em [-1,1], botões booleanos. Sem escrita arbitrária sobre estado, sem callbacks do autor. A amostra pode ser reproduzida headless pela API, seguida de `advance(1)`. O novo contrato não modifica o formato de expressões. A execução usa a mesma fila temporal e o mesmo scheduler P5A; passo fixo, sem catch-up ou solver novo.

**Apresentação:** opções aditivas de `spatialseed.stage-presentation/1`:

- `direct:true` seleciona a geometria raiz `player` como entidade controlada sem corpo humanoide ou física gravitacional nativa. A geometria original permanece no documento; o GameRuntime mantém sessão, estado de input e saída. `player` exige um `binding` e `collisionMode:'none'`. `entry` continua variável explícita da fonte espacial; o exemplo orbital desloca o referencial da arena juntamente com a entrada.
- `bindings` até 128, `{target,translate?,rotate?,scale?,visible?}`. Cada alvo único, geometria raiz criada na sessão com `collisionMode:'none'`. `translate`: vetor delta mundial relativo à origem original; `rotate`: XYZ em graus, delta ao redor do pivô canônico; `scale`: fatores relativos positivos [.001,100]; `visible`: booleano ou ref booleana. Vetores aceitam números ou refs numéricas. O runtime calcula uma amostra de pose, valida valores e aplica a sobreposição de animação já existente. Não cria colisores físicos móveis. Não vincular o proxy humanoide de P5A. Alterações editoriais durante controle direto encerram a sessão. Sem reescrever o documento a cada passo; parar remove o overlay e restaura visibilidade e câmera.
- `inputs` mapeia cada ref declarada do modelo a `{channel,ref}` em modo direto. Canais `strafe` (lateral), `forward` (vertical no exemplo), `jump`/`sprint` (botões mantidos), `jumpPressed`/`sprintPressed` (pulso de borda ascendente, coalescido até a próxima amostra). Reutiliza `game.input.set`, joystick radial touch com zona morta, WASD/setas, Espaço e Shift, pointer capture e cancelamento existentes. O significado do canal é do autor. Não presume que forward seja locomoção terrestre. Pressões muito rápidas múltiplas no mesmo passo coalescem. Cancelamento de contexto, blur e pausa limpam a entrada. O reset mantém o jogo pausado e volta ao modelo inicial. `actionLabels:{jump:"Disparar",sprint:"..."}` renomeia os botões usados. Gamepad físico não conectado nesta fatia.
- `camera:{eye:[x,y,z],look:[x,y,z],follow?:[bool,bool,bool],fov?:45}` em modo direto. Eye/look são offsets em eixos mundiais relativos à entidade; `follow` padrão [true,true,true]; `false` fixa aquele eixo no referencial de entrada. Fov 20–90 graus, direção não vertical. Permite câmera elevada oblíqua e câmera de perseguição/primeira pessoa por offsets, sem mudar regras. WebGL continua perspectiva; SVG usa projeção ortográfica na direção escolhida. Não há interpolação entre passos, colisão de câmera ou rotação da câmera com yaw da entidade nesta fatia.
- `controls`: em modo direto, `target` omitido indica ação global no HUD; se presente, mantém regra P5A de alcance. `stopWhen` opcional ref booleana: pausa ao atingir condição terminal e impede retomar sem reset. Nenhuma regra de jogo no host.
- `svgPreview:true`: habilita **Ver SVG ao vivo** e **Exportar SVG**. `runtime query stage.svg {}` devolve `{svg,triangles,omitted}`. Projeção vetorial de buffers geométricos residentes e suas matrizes transitórias, sem recriação de geometria; inclui rastros, indicadores e até seis valores do HUD. Projeta faces trianguladas com oclusão aproximada por ordenação de profundidade, não um z-buffer; transparências/texturas/GLB e avatar esquelético não são reproduzidos com fidelidade, picking SVG de objetos ainda não disponível. Limite 256 recursos de cena e 6000 triângulos; recursos acima do orçamento são omitidos e contados. Atualização sob demanda, até 10 Hz, nenhuma geração quando desligado. O SVG ao vivo mantém controles HUD/joystick nativos atuando na mesma sessão; exportação `.svg` é uma imagem estática, não um jogo autônomo. Não executa SVG/HTML arbitrário de agentes. O próximo contrato pode compor interfaces vetoriais declarativas com controles, widgets e ações; não criar outra autoridade nem misturar renderização com regras.

**Exemplos:** `apps/web/systems/orbital.stage.json` (fontes `examples/stages/orbital-geometry.ss` e `examples/systems/orbital.ss`), um corredor de voo inspirado no gênero Zaxxon. A nave avança em -Z; joystick lateral/altitude, disparo por Espaço/touch, combustível, obstáculos altos/baixos/laterais, torres-alvo e reabastecimento. Modelo analítico simples, sem IA de inimigos, sem assets externos e sem fidelidade ao jogo comercial. As torres e pulso têm visibilidade ligada ao estado; colisão e pontuação na fonte do modelo. Todos os campos têm um único escritor temporal, incluindo combustível. Wilson mantém o modo personagem e passa a oferecer projeção vetorial de seus rastros/indicadores.

**Aceitação:** abrir projeto novo na porta de teste, Experimento 3D → Corredor orbital → Preparar SES → Confirmar e jogar → Iniciar. Checar movimento lateral/vertical contínuo e simultâneo com disparo, liberação/cancelamento, câmera acompanhando o avanço, perda/reabastecimento, visibilidade de alvos, colisão, reset e saída. Alternar SVG e 3D durante voo; confirmar mesma fase e estado, exportar SVG, voltar ao 3D sem recarregar. Testar Wilson e personagem R12. O P5B-1 é candidato, não promoção automática. Gates `tools/test_stage_p5b.mjs` (fixture/SES/registry), `tools/test_stage_projection_p5b.mjs` (Three CPU), `tools/benchmark_stage_p5b.mjs` (novo baseline). Validar navegador Android, desempenho de frame e aparência antes da publicação. Interpolação, persistência, colisões nativas, progressão, interfaces SVG arbitrárias e export autônomo são próximos incrementos.

### P5B-R2 — estabilização de superfícies (candidato)

Base `e7aebac1a9ef35bc76bc2343770473387f23d856`, 51/51 gates anteriores confirmados. Build `20261202-p5b-stability-r2`, versão 0.2.4 experimental. O SVG está acessível no menu Exibir e no HUD de jogo; `scene.svg.preview` é uma consulta sem mutação que usa a mesma projeção vetorial de `stage.svg`. O limite continua 6000 triângulos/256 malhas. A geometria é uma representação ortográfica, não uma captura pixel a pixel nem uma superfície com picking próprio. No modo de controle direto não carregar avatar; no modo personagem, reutilizar a receita `apps/gamebras-s147/personagem-j2.json`, conservando opções de modelo customizado e objeto original. O precache inclui somente a cadeia de dependências do avatar padrão; assets externos e modelos personalizados não têm garantia offline. Atualização exige build distinto e cache de módulos fixado na versão instalada; metadados online não substituem os metadados offline. Fechar outras sessões antes da ativação. Testes reais Android de partida a frio offline, toque, composição de rig e SVG ainda obrigatórios.

A convergência de autoria é a próxima tarefa: uma superfície com fonte, contexto, plano e execução; manter adaptadores por contrato, sem concatenar scripts ou executar automaticamente JSON importado. Catálogo paramétrico integrado usa `spatial-seed-experiment-v1` (modo expression, plano SES); catálogos e procedimentos históricos não são equivalentes a stages. Preservar o histórico e os formatos de origem.


### P5B-R3 — barreira de projeção (correção candidata)

A confirmação da geometria agenda projeções incrementais. Antes de iniciar o jogo e capturar alvos do stage, o host drena a fila existente pelo `SceneProjectionScheduler.flushPending()`, sem reconstrução forçada da cena, relógio adicional ou alteração de autoridade. O diagnóstico de alvos ausentes informa IDs. A geometria confirmada continua no documento em caso de falha; não repetir a importação sobre a mesma cena sem verificar duplicações. Build `20261202-p5b-stability-r3`, mesma versão de linguagem. Validação humana em Android pendente.

### O1/O2 — cache de poses do ambiente interativo

Candidato experimental `20261202-p5b-o2-r1`. Cada sessão mantém um cache local de transformações por alvo. Os valores resolvidos de translação, rotação, escala e origem determinam a reutilização da matriz; alterações apenas de visibilidade reutilizam a mesma matriz. As referências continuam sendo lidas e validadas a cada amostra; não se trata ainda de invalidação O(k) dirigida pelo grafo. As poses são tratadas como somente leitura pelos consumidores internos. O reset limpa o cache e o encerramento libera a sessão. Nenhuma alteração de semântica, física, relógio ou contrato de autoria. O relógio de passo fixo, a interpolação visual e a otimização interna de camadas do renderer continuam planejados. Medição pareada: `tools/benchmark_stage_pose_cache_o2.mjs` (9/69/128 vínculos, diferentes frações ativas), mais o benchmark P5B anterior. Teste humano Android pendente.

### O4 — agendamento de passos por prazos monotônicos

Candidato experimental `20261202-p5b-o4-r1`. O adaptador de ambientes interativos usa `performance.now()` para programar prazos absolutos de `intervalMs`; o tempo do modelo continua avançando apenas por `DynamicSystem.advance(1)`. Um passo por callback, sem sobreposição, com recuperação limitada: dívida de quatro intervalos ou mais é descartada; após quatro callbacks consecutivos atrasados, o próximo prazo é reancorado. Pausa/reset/stop invalidam callbacks antigos; retomada começa em um novo prazo. A execução manual mantém sua semântica. Sob sobrecarga, suspensão ou throttling, não há garantia de sincronismo com o tempo real, e não se saltam estados do modelo. Nenhuma mudança de contrato, colisão, física, renderer, grafo ou núcleo temporal; O5 interpolação continua adiada. Benchmark `tools/test_stage_clock_o4.mjs --benchmark` usa os mesmos 20 passos de Wilson e carga artificial de apresentação de 8 ms, antes/depois, sem WebGL. Aceitação visual Android pendente.

### P5C-2 — câmera relativa à orientação (candidato)

Em `direct:true`, `camera` aceita opcionalmente `yawRef:"vehicle.heading"`, referência numérica finita entre -10000 e 10000 **em graus**, positiva em torno de +Y (de +X para -Z). Sem `yawRef`, comportamento anterior intacto. Com ela, `eye` e `look` são offsets no referencial de guinada, enquanto `follow` continua máscara de translação nos eixos mundiais. O autor pode ligar `rotate:[0,"vehicle.heading",0]` e `camera.yawRef` à mesma propriedade. `eye:[0,4,8],look:[0,1,-3]` acompanha um veículo cuja frente inicial aponta para -Z. A guinada é normalizada módulo 360. A câmera se atualiza mesmo sem deslocamento; SVG e WebGL recebem a mesma pose projetada. Não altera o estado do modelo, colisões ou documento. Não inclui pitch/roll, amortecimento ou interpolação O5 nesta fatia.

Auditoria de carregamento opt-in: acrescentar `?bootAudit=1&scenario=local` à URL do editor. O botão Baixar auditoria salva JSON local com tempos de navegação e fases, recursos (até 2048), controller PWA, build, estado online/standalone e métricas do runtime disponíveis no momento do download. `ready` mede retorno de startApplication, não primeiro frame WebGL nem instalação completa do service worker. Transferência zero não comprova cache; tempos concorrentes não devem ser somados. Comparar mesma versão, dispositivo e cenário em pelo menos três cargas; offline real requer desconexão, não apenas localhost. Sem envio de telemetria.

## A2-R1 — áudio declarativo procedural (candidato)

No retorno da fonte espacial, `audio` é opcional; não modifica `system.define`, a autoridade temporal ou as capabilities SES. O mesmo pacote `.stage.json` passa pelo fluxo normal `stage.prepare`, revisão e `stage.start`. Sem áudio, o comportamento anterior é preservado.

```javascript
// Dentro de return {version:'spatialseed.stage-presentation/1', ...}
audio: {
  version:'spatialseed.stage-audio/1', sampleRate:24000,
  compositions:[{id:'pulse',composition:{
    version:'spatialseed.signal-composition/1', duration:.2,
    signals:[{id:'tone',frequency:440,partials:[{ratio:1,amplitude:.8}]}],
    instances:[{id:'a',signal:'tone',start:0,duration:.2,pitch:1,gain:.5,pan:0,attack:.01,release:.05}]
  }}],
  cues:[{id:'fire',composition:'pulse',trigger:'laser.active',gain:.3}]
}
```

`trigger` deve ser uma referência booleana existente ou `$playing`. Dispara na borda de subida enquanto o estágio está executando; manter verdadeiro não repete. A primeira leitura após iniciar/retomar considera o estado anterior falso. Pausa, reset, término e saída silenciam e reinicializam os gatilhos; passos manuais pausados são silenciosos. Nesta fatia um gatilho terminal que coincida com `stopWhen` não toca. `gain` (padrão .1) é multiplicado por `gainRef` numérico opcional, limitado a [0,1] e amostrado no disparo; não é modulação contínua. Cada cue possui uma voz, reiniciada se disparar novamente. Composições podem ser compartilhadas entre cues; a soma dos ganhos máximos não excede 1. Taxas 8000/16000/24000/44100/48000 Hz; até 4 composições, 8 cues, 480000 frames agregados, 4 milhões de avaliações de componentes estimadas conservadoramente. As restrições A1 continuam aplicadas; componentes acima de Nyquist são omitidos pelo núcleo A1. IDs únicos, referências validadas antes do commit.

O host realiza WAV uma vez por sessão antes do commit, com importação dinâmica do adaptador; URLs blob locais são liberadas na saída. Usa GameAudioRuntime existente, sem dependências de rede ou novo relógio no modelo. Política de reprodução do navegador pode bloquear o áudio; `stage.status.audio` apresenta `sampleRate`, `frames`, `work`, `synthesisMs`, `started` (tentativas) e `error`; a interface mostra o erro. O áudio não é fonte de verdade do sistema. A execução não garante sincronização de precisão de amostra, reprodução em passos pausados, áudio terminal, espacialização 3D, modulação contínua ou persistência dentro de `.spatialseed`. Exemplo externo `examples/catalogs/orbital-audio.stage.json`; importar como qualquer estágio, não executar automaticamente. Testar início, disparo, pausa, reset e saída. Player simplificado fica em etapa posterior.


---

## Fonte: `docs/authoring/AUTHORING_GUIDE.md`

# Guia de autoria de cenas — P4B3

1. Confira build em `apps/web/build-info.json`; não use APIs de outra versão. Leia `LANGUAGE_SPEC.md` e `LANGUAGE_API.json`.
2. Descreva ambiente, dimensões, espaços, objetos e relações. Separe aquilo que é geometria do comportamento futuro. Use Y vertical, XZ horizontal; posição local quando há pai.
3. Consulte catálogo real `runtime query geometry.catalog {}`. Gere `.ss` com `program`, identificadores JavaScript temporários, `spatial.domain`, `spatial.room`, `spatial.create`. Use parâmetros explícitos, loops pequenos e determinísticos. Para cenas repetitivas, crie funções de composição dentro do programa; não invente catálogo de assets.
4. Em um projeto novo, use Abrir script no console, execute, `plan status` e `plan commit`. Use `plan discard` se o plano não corresponder à intenção. Verifique o resultado visual; salve o documento pelo editor. Nunca executar automaticamente código remoto.
5. Consulte a hierarquia e os domínios pela CLI. Obtenha os IDs reais do resultado, consulte `scene.domain.contains` com pontos internos, externos e limítrofes. Salve e reabra, reconsulte os IDs de ocorrência e repita. Compare os invariantes. O mesmo arquivo não é ainda um stage jogável do Gamebras.
6. Relate versão, programa produzido, resultados, erros e lacunas. Se falhar, preserve a mensagem exata e a revisão; altere apenas a parte incompatível. Evite duplicar cenas ao repetir commits; desfaça a última criação se for autorizado.

Exemplo completo e testado com fixture: `../../examples/procedures/ubs-p4b3.ss`. Contém UBS com dois cômodos, mobiliário simples e marcador externo; o domínio pai tem rotação e escala. Testes de SES, projeto e reabertura no checkout completo são executados pelo instalador. Para verificar todos os exemplos, `node tools/test_domain_language_p4b3.mjs` (fixture) e `tools/test_distributed_p4b.mjs` com loader Three.js real e SES vendorizado.

Não tratar mobiliário `solid` como corpo dinâmico; papéis/tags são dados, não regras executáveis. Não confundir o domínio deste documento com o sistema multiescala experimental já existente no Gamebras. Portais, lógica de progressão e sincronização continuam pendentes. Consulte `../project/DISTRIBUTED_WORLDS_HANDOFF.md` para checkpoint e recuperação.

Para sistemas dinâmicos sem gráficos, o fluxo distinto (mesma linguagem SES) é
`system_cli.mjs prepare` → revisão do plano JSON → `system_cli.mjs run`.
Leia `DYNAMIC_SYSTEMS.md` e execute os exemplos em `examples/systems`.

## P4C — bancada visual e documento único
No editor, botão **Sistemas** abre `apps/web/systems/` em nova aba. Escolha um exemplo ou carregue .ss, prepare pelo Worker SES existente, revise o plano e inicie explicitamente. Avance passos, emita eventos ou execute roteiro JSON; observe o estado, derivadas e curva numérica amostrada. A sessão é independente do documento 3D, sem associação geométrica ou campanha. Não confundir curva de estado interno com observações clínicas registradas. O botão **Exportar capacidades** baixa um Markdown autocontido com contratos, exemplos e evolução; não exporta projetos ou dados do usuário. O CLI anterior continua compatível. A versão web pública continua inalterada.

A bancada agora oferece reprodução/pausa e projeção de dois campos numéricos.
Para o exemplo Wilson, selecione-o, prepare/revise/inicie, execute o roteiro
ou reproduza, pause e altere `field.B` por eventos. Os eixos x/z e o guia
circular são apenas configuração de visualização. Para outro sistema, escolha
os campos de sua própria entidade. A interface não executa código gráfico do
agente e não modifica o documento do editor.

## P5A — atualização de integração (prevalece sobre limitações históricas)

Consulte `INTERACTIVE_STAGES.md`: pacote `.stage.json` prepara geometria e sistema
em fluxos SES separados, mas executa o modelo no modo jogo nativo com spawn,
controles por eventos, rastros 3D, lâmpadas, ponteiros e medidores. A interface
chama os contratos `stage.*`, sem nova física. Persistência dos vínculos no projeto,
entradas analógicas, seleção de biblioteca e campanha ainda não implementadas.
O estado do personagem e a simulação permanecem independentes; o avatar padrão
é carregado pelo caminho nativo. A validação visual no dispositivo é pendente.


---

## Fonte: `docs/project/MANUAL_PROCEDIMENTOS_P2.md`

# SpatialSeed — Manual de procedimentos e CLI
**Referência P2/M4 · 1 de dezembro de 2026**

## 01 Primeiros passos

Manual da linguagem de procedimentos e da interface de comandos do SpatialSeed. Referência P2/M4, 1 de dezembro de 2026.

### Escopo desta edição

O SpatialSeed oferece três superfícies complementares: a CLI textual, os programas JavaScript síncronos isolados e o catálogo persistente de procedimentos. Elas não constituem três motores distintos. Os programas produzem intenções; o runtime valida e aplica as operações ao documento autoritativo.

### Primeiro comando

```text
calc sqrt(3**2 + 4**2)
```

O resultado é 5. Para criar uma caixa, cole somente o bloco seguinte e execute. O prefixo program faz parte da CLI, não do JavaScript.

```text
program spatial.create("box", {
  name:"Teste", size:[2,3,2],
  position:[0,1.5,0], color:"#6a8e66"
})
```

Em seguida, execute separadamente plan status e plan commit. Para abandonar o plano, use plan discard. A criação só é persistida no commit.

### Importação de arquivos

Na P2/M4, Abrir script permite carregar arquivos .ss, .seed e .txt no console; .js recebe o prefixo program. Colar e Abrir script não executam automaticamente. Não misture o corpo multilinha de um programa e plan commit em uma mesma colagem: o parser preserva integralmente o texto após program.

**Nota:** Base examinada: snapshot de 01/12/2026, branch experiment/gamebras-3d-s1, HEAD 02fb80c481acf7e712c1811284855f7fb5a04ff4, sobreposto pelo pacote P2/M4. A edição descreve essa combinação, não presume que a instalação local já tenha sido atualizada.

Fontes: SCRIPT_RUNTIME_0026A.md; DevConsole.js; ProgramWorkerKernel.js; bindWebInterface.js.

## 02 Modelo de execução

O mesmo documento autoritativo permanece responsável por identidade, propriedades e hierarquia. O código de geração nunca modifica diretamente o renderer.

CLI / catálogo → Worker SES → plano serializável → validação → commit → documento

### Sessão matemática e código

Execute cada linha do exemplo abaixo separadamente no console.

```text
calc session.radius = 12
program session.area = r => pi*r**2
calc session.area(session.radius)
session status
```

session guarda variáveis e funções no worker persistente. Declarações locais a program são temporárias. session reset descarta a sessão de cálculo; session cancel cancela a execução. Nem o reset nem o cancelamento apagam a cena. Uma falha invalida o worker. Resultados, snapshots e argumentos devem ser clonáveis por structuredClone; funções podem permanecer na sessão, mas não ser retornadas como dados.

### Plano, revisão e histórico

Cada execução registra runId, baseVersion, seed, commands e result. spatial.create retorna um handle temporário, não o ID persistente. O serviço de commit transforma handles em IDs reais, valida descritores e rejeita planos obsoletos. Um plano de criação é aplicado como uma transação única no histórico. Planos de câmera, criação e mapas de objetos existentes devem ser separados nesta edição.

```text
plan status
plan commit
```

**Nota:** No console principal: até 100.000 caracteres de fonte, 10.000 intenções e timeout de 5 segundos. O worker não recebe DOM, rede, arquivos nem referência viva ao runtime. JavaScript assíncrono não é suportado.

Fontes: DisposableProgramRun.js; ProgramSessionController.js; ProgramSessionKernel.js; SpatialPlanCommitService.js; createWebRuntime.js.

## 03 Matemática e criação geométrica

O corpo de program e as funções de procedimento usam JavaScript síncrono. Os nomes disponibilizados abaixo vêm da fachada matemática, não das expressões específicas dos módulos afins.

### Funções disponíveis

Constantes: pi, tau, e, phi. Trigonometria em radianos: sin, cos, tan, asin, acos, atan, atan2. Funções: sqrt, cbrt, abs, exp, log, log10, min, max, floor, ceil, round, trunc, sign, hypot e pow. random(min,max), randomInt(min,max) e randomSeed(seed) oferecem geração reproduzível. randomInt usa limite superior exclusivo.

```text
program
randomSeed(42);
for(let i=0;i<12;i++) {
  const a=tau*i/12, h=random(2,5);
  spatial.create("cylinder",{name:"Coluna "+i,
    position:[5*cos(a),h/2,5*sin(a)],
    radius:.3,height:h,radialSegments:12,
    color:"#c9b68c"});
}
```

Execute o bloco, depois plan status e plan commit. O número de segmentos controla a geometria; o raio e a altura são parâmetros do provider. A convenção usada nestes exemplos é Y vertical e XZ horizontal. rotation recebe um quaternion [x,y,z,w], e placement pode definir um referencial de colocação.

### Provedores registrados nesta base

box, sphere, cylinder, plane, polygon, capsule, circle, cone, dodecahedron, icosahedron, octahedron, ring, tetrahedron, torus, torus-knot, lathe, tube, shape, extrude, polyhedron, buffer e stroke-bundle. Consulte calc spatial.geometries na instalação para confirmar a lista autorizada. size é próprio de box; não equivale a um campo geral de escala. Para a malha buffer, forneça positions, indices e, se necessário, uvs e normals.

Fontes: ProgramWorkerKernel.js; SpatialPlanningFacade.js; GeometryRegistry.js; createDefaultGeometryRegistry.js; providers/.

## 04 Procedimentos reutilizáveis

Um procedimento é uma fonte de função nomeada no ProcedureCatalog, com argumentos JSON e metadados opcionais de interface. O catálogo é independente do documento de cena.

### Definir, salvar e executar

```text
procedure define exemplo.torre ({h=8}={}) =>
  spatial.create("box",{name:"Torre",
    size:[3,h,3],position:[0,h/2,0],color:"#998e79"})
```

Execute a definição sozinha. Depois execute o comando seguinte, e por fim revise e confirme o plano.

```text
procedure run exemplo.torre {"h":12}
```

### Comandos do catálogo

procedure list: lista os procedimentos; procedure show NOME: retorna a fonte; procedure remove NOME: remove a entrada; procedure export: exporta o documento JSON; procedure import merge JSON: adiciona fontes sem sobrescrever conflitos; procedure import replace JSON: substitui o catálogo. procedure define atualiza explicitamente uma definição existente.

### Formato de biblioteca

```text
{
  "schemaVersion":"spatial-seed-procedure-library-v1",
  "procedures":[{"name":"exemplo.torre",
    "source":"({h=8}={}) => spatial.create(\"box\",{size:[3,h,3]})"}]
}
```

**Nota:** Use o arquivo bosque-procedimentos.json fornecido, que é JSON válido e contém UI com campos editáveis. O catálogo web usa localStorage; exporte antes de mudar porta ou perfil de navegador.

Metadados ui: label, description, icon, group, order, commit e parameters. Tipos suportados: number, integer, boolean, text, color, select e vector3. Funções auxiliares podem ser escritas dentro de um procedimento; invocação encadeada de procedimentos do catálogo dentro do worker não está documentada como capacidade nesta base.

Fontes: ProcedureCatalog.js; BrowserProcedureCatalogStore.js; ProcedureCatalogEditor.js; examples/catalogs/spatialseed-procedure-ui-0043x.json.

## 05 Materiais e distribuição

P2/M4 permite criar geometrias com mapas e alterar mapas de objetos existentes por procedimentos; distribuição S2/P1 ainda passa pela CLI do runtime.

### Mapas na criação

```text
program spatial.create("box",{size:[3,2,3],
  position:[0,1,0],color:"#b8ae91",materialMaps:[{
  slot:"normal",descriptor:{procedural:{family:"stone",
    output:"normal",resolution:256},repeat:[3,3]},
  factors:{normalScale:[.6,.6]}}]})
```

Slots: base, normal, bump, roughness, metalness, ao, emissive, alpha, light, clearcoat, clearcoatRoughness, clearcoatNormal, transmission, thickness, iridescence e iridescenceThickness. Famílias: noise, stone, marble, wood, weave, brick, cellular, checker, gradient. Saídas: color, height, normal, orm. Descritores aceitam src ou procedural, repeat, offset, rotationDeg, wrap e channel. Normal tem precedência sobre bump no renderer.

### Aplicação a grupos e ocorrências

```text
procedure define exemplo.relevo ({ids}) => spatial.map({
  targetIds:ids,expandDescendants:true,slot:"bump",
  descriptor:{procedural:{family:"stone",output:"height",
    resolution:256},repeat:[4,4]},factors:{bumpScale:.04}})
```

Substitua IDs pelos retornados pela consulta; execute procedure run com {"ids":["ID_REAL"]}. A aplicação preserva outros mapas e propriedades. descriptor:null remove o mapa. A expansão percorre grupos e conjuntos hierárquicos; uma ocorrência recebe override, enquanto uma família instanciada recebe o material compartilhado. Mapas internos de GLB ainda não estão incluídos.

### Distribuição de superfície

```text
runtime query surface.scatter.s1.status
```

Use surface.scatter.s1.set pela CLI para alvos explícitos na P1/S2. O status e o Inspector permitem recuperar os argumentos reais. t pertence à avaliação das expressões de distribuição, e não é uma variável global automaticamente injetada em program. A emissão de planos de scattering por procedimentos ainda está pendente.

Fontes: MaterialSurfaceMaps.mjs; MaterialMapBatch.mjs; ProceduralTextureM2.mjs; SurfaceScatterS1.mjs; SurfaceScatterCoreS1.mjs.

## 06 Consultas e integração com LLMs

A integração proposta usa apenas contratos públicos: descobrir, consultar, gerar um plano, revisar, confirmar e comparar. Não requer enviar toda a cena ao modelo.

### Descobrir e delimitar

```text
runtime query scene.context.contracts {"prefix":"appearance.","limit":30}
runtime query scene.context.inspect {"scope":"selection","expandDescendants":true,"fields":["identity","hierarchy","appearance"],"limit":20}
```

Os comandos runtime query e runtime command recebem JSON em uma única linha. No console, cole cada consulta acima separadamente, sem inserir quebras dentro do JSON. Linhas longas podem ser quebradas apenas visualmente no PDF; o Markdown preserva os comandos. Escopos: roots, selection e ids. Campos: identity, hierarchy, transform, geometry, appearance. Filtros: kind e name; ids explícitos; offset e nextOffset; expectedRevision para paginação consistente. Limites: 200 itens, 64 KiB e 10.000 visitas. A projeção pode omitir buffers, valores extensos e estruturas profundas.

### Preparar código com contexto

```text
runtime command program.plan.prepare {"source":"return snapshot.scene.items.map(o=>o.id)","context":{"scope":"selection","fields":["identity"],"limit":20}}
```

snapshot.scene é uma projeção clonada. procedure.plan.prepare aceita name, parameters, seed e context. O comando scene.context.diff recebe {"before": PROJEÇÃO_ANTERIOR} (substituir pela resposta JSON verdadeira); compara os IDs e campos observados, não detecta necessariamente todas as mudanças do documento.

### Regras para a colaboração com IA

Forneça contratos e o subconjunto mínimo de dados. Solicite somente código da linguagem efetivamente disponível, peça revisão explícita antes do commit e consulte novamente após a alteração. Não envie segredos, ativos privados ou scripts não revisados. A CLI direta pode mutar imediatamente; prefira planos de procedimentos. Nenhuma conexão automática com provedores de LLM está implementada na P2/M4.

Fontes: SceneContextQuery.mjs; createWebRuntime.js; DevConsole.js; docs/project/PROCEDURAL_LLM_P2.md.

## 07 Receita: bosque e lago

O exemplo fornecido constrói uma cena natural sem dependências externas. Ele usa uma malha paramétrica, primitivas geométricas e texturas procedurais.

### Algoritmo

A altura do terreno combina uma depressão central elíptica com funções trigonométricas suaves. Uma grade de 33 × 33 vértices, com UVs e 2.048 triângulos, produz a superfície. Um disco elíptico azul representa a água no nível Y=0,12. A água é uma representação estática, não um fluido físico.

O gerador usa randomSeed e amostragem com rejeição para afastar árvores e rochas da água e reduzir sobreposições. Cada árvore é formada por um cilindro e dois cones. Rochas usam icosaedros; vegetação marginal usa cones pequenos. O terreno usa mapa de cor e normal, troncos usam bump e rochas usam normal. Os objetos são identificados por nomes legíveis; não são grupos nem famílias de instâncias compactadas.

### Uso do arquivo

Abra bosque-spatialseed.ss pelo botão Abrir script, execute e confirme o plano. Para salvar um gerador parametrizado, importe bosque-procedimentos.json pelo catálogo. A biblioteca expõe os parâmetros seed, trees, rocks, reeds e maps, com interface de revisão.

```text
procedure run natureza.bosque {"seed":42,"trees":18,"rocks":12,"reeds":28,"maps":true}
```

Execute plan status e plan commit separadamente. Para variar a cena, altere seed e os demais parâmetros. Cada confirmação acrescenta objetos, sem substituir a geração anterior. maps:false usa somente as cores sólidas; a escolha é útil para comparar fluidez. Use Undo para desfazer a última criação. Se necessário, use a ferramenta nativa de enquadramento da seleção.

### Validação reproduzida

O exemplo padrão gerou 87 objetos no kernel de programas, validou seus descritores no registro real de geometrias e foi confirmado pelo serviço de commit sobre Sandbox e reducer reais. A biblioteca foi importada e a execução equivalente comparada. Undo e Redo passaram. O teste local empregou um avaliador de JavaScript confiável em substituição ao SES e um stub mínimo de Three.js; não testou WebGL nem o Android.

Fontes: bosque-spatialseed.ss; bosque-procedimentos.json; teste-natureza.mjs (arquivos desta edição).

## 08 Cobertura, manutenção e proveniência

Referência de desenvolvimento: distinguir as operações públicas existentes das capacidades autorizadas no Worker. Uma consulta de contratos não significa que todos os comandos sejam programáveis em um procedimento.

### Disponível nesta edição

Cálculos e sessão, catálogo de procedimentos, criação de geometrias, planos de câmera, criação com mapas PBR, planos de mapas em objetos existentes, consultas delimitadas de cena. A CLI oferece ainda operações editoriais, animações, instâncias, interações e comandos específicos do Gamebras, com cobertura variável por módulo.

### Limites e próximos contratos

Ainda não expor uma chamada genérica para comandos arbitrários no Worker. Expandir por capacidades explicitamente validadas: scattering, transformação e agrupamento por handles, definições e documentos aninhados, agentes e eventos. Preservar a compatibilidade do Gamebras e a autoridade do documento. O exemplo de bosque não demonstra essas extensões futuras.

### Fontes canônicas examinadas

Snapshot spatialseed-procedimentos-base-20261201-174512.zip (manifest.json e sources/) e spatialseed-procedimentos-p2-m4.zip (payload/ e documentação). O código da sobreposição P2/M4 é prioritário sobre as versões anteriores dos arquivos modificados.

Caminhos principais: packages/script-runtime/src/ (execução, catálogo e commit); packages/devtools/src/DevConsole.js (gramática da CLI); packages/runtime-api/src/SceneContextQuery.mjs (projeções); apps/web/bootstrap/createWebRuntime.js (registro, autorização e despacho); packages/geometry-registry/src/providers/ (parâmetros); packages/appearance-binding/src/ (mapas); docs/SCRIPT_RUNTIME_0026A.md e docs/project/PROCEDURAL_LLM_P2.md.

**Nota:** Manutenção: esta edição é uma documentação técnica derivada da leitura do código, não uma enumeração automática e exaustiva de toda a CLI. A versão Markdown, os exemplos e o teste reproduzível acompanham o PDF. Não foi alterado o gerador de PDF existente, AGENTS.md ou repositório Git. A integração ao livro oficial deve ser feita em uma etapa versionada sobre o checkout real.

Fontes: AGENTS.md; docs/COMMAND_ARCHITECTURE.md; docs/ARCHITECTURE.md; manifesto do snapshot e pacote P2/M4.


---

## Fonte: `docs/project/PROCEDURAL_LLM_P3.md`

# Procedimentos P3 — distribuição e escala

Incremento sobre P2/M4, preservando Gamebras R12, UI7 e documentos anteriores.

## Contratos

- `spatial.create(type,{scale:[sx,sy,sz],...})`: escala local positiva e independente das dimensões da geometria. Sem `scale`, permanece `[1,1,1]`.
- `spatial.scatter({targetIds:[id1,id2],rule:{...}})`: emite o comando existente `surface.scatter.s1.set` para objetos existentes. A regra S2 mantém suporte a filamentos, cards, modelos GLB estáticos, conjunto de modelos, semente e expressões afins com `t`.
- `spatial.scatter({targetIds:[id],remove:true})`: remove regras.
- `scene.context.contracts` publica os contratos; `surface.scatter.s1.status` permite consultar a regra e os totais.

Uma sessão pode preparar várias operações de distribuição. O commit valida a revisão, exige um plano homogêneo, prepara toda a distribuição (incluindo orçamentos S2) e escreve um único DataObject existente, reversível pelo histórico. Não cria objetos de cena nem colisores. A GUI usa o mesmo serviço.

Por enquanto, criação, câmera, mapas e distribuição são planos separados. IDs de objetos criados são obtidos após `plan commit`, por consultas ou resultado do commit. Não se introduz um novo interpretador nem se concede acesso arbitrário aos comandos.

## Exemplo

Crie um terreno com `program spatial.create("box",{name:"Prado",size:[10,.2,10],position:[0,-.1,0]})`, confirme com `plan commit`, selecione o terreno e consulte `runtime query scene.context.inspect {"scope":"selection","fields":["identity"]}`. Use o ID obtido no procedimento do exemplo `examples/procedures/prado-p3.ss`.

## Próximas etapas

Composição de planos heterogêneos, referências a handles de novos objetos, agrupamento/instâncias e agentes. Para colisões: medir custo por fase (projeção, broad phase, narrow phase, contatos e atualização de animados), comparar colisor analítico de caixa/cilindro com malha triangular, manter equivalência de apoio e colisão, e testar Gamebras e raposa em Android. Nenhuma alteração de colisão nesta entrega.


---

## Fonte: `docs/project/DISTRIBUTED_WORLDS.md`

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


---

## Fonte: `docs/project/DISTRIBUTED_WORLDS_HANDOFF.md`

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


## LAB-R1 — Laboratório e grid (03/12/2026)

Base observada no diagnóstico: `cb02b0e17af8e180f1d9245291695639c84d5e82`, branch `experiment/distributed-worlds-p4b3`, build `20261203-p1c2-storage-r1`. Checkout `~/spatialseed-p4b3-20261202-111511-661176/candidato`. Três arquivos de diagnóstico não rastreados; preservar. Usuário relatou que o worker voltou a funcionar; causa não determinada. Persistência compacta fica em roadmap.

Candidato `20261203-lab-r1`: menu Laboratório concentra palco 3D, bancada de sistemas, experimentos paramétricos/históricos, procedimentos, console, abrir script, animação e capacidades. Grid local começa invisível, alterna na barra e é suprimido no renderer em jogo; preferência da sessão é restaurada na edição. Catálogo paramétrico inicialmente vazio; importar lista de definições JSON por registro existente, sem avaliação. Wilson é o único exemplo inicial de sistemas/palco. Conteúdo opcional em `examples/catalogs/` e protótipos históricos fora do precache; fontes mantidas no repositório. A biblioteca importada vive na sessão; persistência futura não implementada.

Método: checkout local do usuário, snapshot/patch da IA e GitHub publicado são cópias distintas. O snapshot ZIP é parcial; não foi executado um browser real nem a suíte integral nele. Instalador verifica base e hashes, aplica patch sem commit, regenera handbook e precache e executa validações locais. Registrar resultados a partir do relatório; aceite humano pendente, não publicar automaticamente.

Retomada: executar editor local na porta 8912 (ou porta livre), verificar menus e importações, Wilson, programa SES, grid edição→jogo→edição, modo móvel, PWA e Gamebras. Conferir `git diff`, relatório, gates e estado remoto antes de integrar.

### LAB-R1 — diagnóstico do gate (03/12/2026)
Relatório local: patch aplicado sobre cb02b0e17af8e180f1d9245291695639c84d5e82, sem commit/push. Quatro testes estruturais, visual em harness SES, precache (508 arquivos) e auditoria web aprovados. Gate P5B falhou ao resolver `three` no Node, porque a invocação do instalador não forneceu resolução equivalente ao importmap do navegador. O patch do teste alterou apenas o caminho do catálogo orbital. Não há evidência de regressão do motor por esse erro. Reexecutar com `spatialseed-validar-lab-r1-gate.py`, que usa os alvos locais do importmap, sem npm ou mudanças no checkout. Script com sintaxe Python verificada; execução integral ainda depende do checkout Termux. Aguardar relatório e teste visual real antes de commit/publicação. Cópia IA: snapshot parcial e patch; remoto não verificado nesta operação.

### LAB-R1 — gate aprovado e revisão da portabilidade gráfica (03/12/2026)
Relatório `spatialseed-lab-r1-gate-20261203-155126-922497.txt`: Node v26.13.1, resolução de three e addons pelo vendor local, P5B PASS, exit 0; sem DOM/WebGL, sem alterações adicionais, commit ou push. HEAD cb02b0e17af8e180f1d9245291695639c84d5e82, branch experiment/distributed-worlds-p4b3. Warning MODULE_TYPELESS_PACKAGE_JSON não bloqueante: index.js de script-runtime é ESM sem type explícito no escopo de package.json; auditar CommonJS antes de alterar metadados. Aceitação visual LAB-R1 ainda pendente.
Revisão do ZIP de diagnóstico anterior ao LAB-R1: 244 arquivos JS/MJS/TS em source, 35 com imports diretos de three/three/addons por busca textual (12 em apps/web, 17 em renderer-three, 6 nos demais grupos). Amostra parcial, não inventário completo nem contagem de dependências indiretas. ThreeRegionRenderer.js tinha 8624 linhas, createWebRuntime.js 4445. SceneProjectionScheduler e InstanceGraphProjectionCache já entregam projeção e deltas a renderer.update/applyChanges; ViewerCameraController recebe surface: renderer. Bootstrap instancia ThreeRegionRenderer diretamente, verifica apiVersion da classe e usa métodos/campos específicos; registro de geometria, seleção, lotes, cache, colisão derivada e visuais nativos precisam de auditoria de fronteira. OutlineRenderer existente não comprova substituibilidade 3D completa.
Roadmap proposto, não implementado: inventário integral de dependências e contratos; teste de conformidade com adaptador de referência sem GPU; interfaces de dados neutros para geometria, aparência, câmera, seleção, colisão e deltas; extrair adaptador Three mantendo comportamento e benchmarks; protótipo de segundo backend opt-in (Babylon/PlayCanvas ou backend mínimo), depois ampliar cobertura. Alternativa separada: WebGPURenderer do próprio Three, com verificação de versão, materiais e Android. Não substituir Three nem alterar package.json nesta operação. Cópia IA: snapshot parcial, patch e handoff; local confirmado pelo relatório; GitHub não verificado nesta operação.

### FILE-R1 — abertura e salvamento compatíveis (03/12/2026)
Candidato `20261203-file-r1`, sobre LAB-R1 ainda não commitado, HEAD cb02b0e17af8e180f1d9245291695639c84d5e82. Usuário conseguiu baixar `.ssbin`, mas Abrir e Salvar apresentaram erro de file picker; mensagem DOMException exata não coletada. Hipótese: API nativa bloqueada ou perda de ativação do usuário no fallback. O botão Abrir passa a chamar diretamente o input de arquivos, sem await ou tentativa de API nativa e sem filtro MIME que possa ocultar extensões personalizadas no Android. O leitor existente recebe File e identifica JSON/SSLAB2 pela assinatura, sem alteração de codec, schema ou serviço de projeto. Salvar normal em dispositivo móvel reconhecido usa o download compatível com nome solicitado antes do download; desktop conserva o fluxo anterior. Salvar compacto permanece inalterado. Abrir em nova aba e seletores de outros recursos ficam fora desta fatia. Testes de rotas em harness JS, teste do gateway P1c.2 no checkout completo, manifesto PWA e handbook; teste real Android, abertura do arquivo compacto do usuário e aceitação visual continuam necessários. Não publicar antes da validação. Snapshot IA parcial; remoto não verificado. Portabilidade gráfica continua no roadmap, sem implementação nesta etapa.

Validação na cópia parcial da IA: harness JS aprovado (abertura síncrona, download móvel, cancelamento, desktop nativo e fallback, roteamento dos dois formatos, falha de leitura sem carregar). Chromium headless com DOM mínimo e toque emulado confirmou evento filechooser e seleção de fixture .ssbin; não executou o editor completo, o codec real nem o seletor Android. Teste LAB-R1 de precache agora compara build do manifesto ao build-info, evitando skip após atualização.

### 2026-12-03 — P5C-1 math-r1 (candidato)

FILE-R1: usuário relatou funcionamento da abertura e ressalva sobre seletor de fotos Android; não inferir teste de todos os formatos. P5B gate PASS com importmap vendorizado. HEAD cb02b0e17af8e180f1d9245291695639c84d5e82; branch experiment/distributed-worlds-p4b3; LAB-R1/FILE-R1 locais sem commit conhecido. IA: snapshot parcial reconstruído pelos patches anteriores; remoto não conferido.

P5C-1: ampliar operadores matemáticos puros e composição n-ária limitada (add/mul/min/max); reutilizar derivadas nomeadas, sem novas capabilities, renderer, schema ou orçamento. Teste tools/test_p5c1_math.mjs exercita SES, grafo e rejeição atômica; execução integral requer checkout local. Atualizar catálogo, handbook, precache, fonte do roadmap e projeções via seedctl. A confirmação dos gates e aceite humano permanecem pendentes.

Direção: demonstrações audiovisuais estéticas são prioridade para prospecção e financiamento; áudio é domínio de primeira classe (sinais, instâncias, composição, resolução variável, espaço-tempo e persistência), não efeito opcional. Próximas fatias: P5C-2 câmera, A0/A1 síntese/composição sonora com backend independente e G2 desenho/malha, mantendo O5 interpolação e persistência; sem simulação acústica integral como condição de síntese. Outro agente permanece autor/testador de experimentos; exemplos opcionais fora da distribuição principal. Sem alteração de status oficial de aceitação ou publicação.

### 2026-12-03 — P5C-2 camera-r1 e auditoria de carregamento

Usuário solicitou prosseguir a implementação antes de otimizar, mas manter auditoria contínua de desempenho e tempo de carga online/offline. Candidato 20261203-p5c2-camera-r1, base esperada cb02b0e17af8e180f1d9245291695639c84d5e82, branch experiment/distributed-worlds-p4b3, com P5C-1 math-r1 aplicado. P5C-1 local ainda sem relatório recebido; instalador exige hashes exatos e não força. IA: snapshot parcial reconstruído, não checkout completo; remoto não verificado, sem publicação. Câmera: yawRef opcional numérico em graus, offsets relativos à guinada, follow mundial, mesma pose SVG/WebGL; nenhum novo relógio, solver ou dependência gráfica. Interpolação/amortecimento O5 e orientação 3D completa pendentes. Auditoria opt-in ?bootAudit=1, relatório JSON local, sem coleta remota e sem loop adicional. Ready = retorno de startApplication. Medições reais e comparação de builds pendentes. Próxima fatia A0/A1 sinal procedural, instâncias, amostragem e composição; preservar G2 e O5.


## A1-R1 — execução local 20261203-211900-370119
Operação: instalação; gates: PASS. HEAD cb02b0e17af8e180f1d9245291695639c84d5e82, branch experiment/distributed-worlds-p4b3. Relatório spatialseed-a1-r1-20261203-211900-370119.txt. GitHub não consultado nem alterado; aceite humano e boot real pendentes.
Contrato e testes: docs/project/ACOUSTIC_A1_R1.md. A1 é uma bancada experimental, não uma capability SES. Convergência GIL/Estúdio/RD Audio, G2 e O5 continuam no roadmap.


## A2-R1 — execução local 20261203-215255-780279
Operação: instalação; gates: PASS. HEAD cb02b0e17af8e180f1d9245291695639c84d5e82, branch experiment/distributed-worlds-p4b3. Relatório spatialseed-a2-r1-20261203-215255-780279.txt. GitHub não consultado nem alterado; aceite humano e boot real pendentes.
Contrato e testes: docs/authoring/INTERACTIVE_STAGES.md (A2-R1). Áudio declarado em stage, sem novas capabilities SES. Player simplificado fica para depois; G2/O5 e convergência RD preservados.


## Player R1 — execução local 20261203-222713-455865
Operação: instalação; gates: FALHOU/PENDENTE. HEAD cb02b0e17af8e180f1d9245291695639c84d5e82; branch experiment/distributed-worlds-p4b3; relatório spatialseed-player-r1-20261203-222713-455865.txt. GitHub não verificado.
Catálogo e editor temporário, entrada padrão Player, Estúdio em ?editor=1. Ver docs/project/PLAYER_R1.md. Validar Android, áudio e PWA; HUD/menu declarativos, O5, G2, grupos e ordenação topológica continuam pendentes.


## Player R2 — operação local 20261203-223714-853361
HEAD: cb02b0e17af8e180f1d9245291695639c84d5e82; branch: experiment/distributed-worlds-p4b3; operação: correção R2. Testes de identidade/contrato: PASS. O R1 removia sandboxIdentity antes do SandboxRecoveryController. R2 restaura BrowserSandboxIdentity com armazenamento em memória por iframe; editor mantém a identidade persistente. Android/WebGL/áudio e auditoria real de boot pendentes. Nenhum commit ou push; remoto não consultado. Próximo passo: abrir catálogo e executar um jogo, depois abrir editor; só publicar após validação.


## Player LLM-R1 — operação local 20261203-230429-228990
HEAD cb02b0e17af8e180f1d9245291695639c84d5e82; branch experiment/distributed-worlds-p4b3. Guia para agentes e link ao handbook existente; nenhum runtime alterado. Operação: instalação. Gate Player: PASS. Gamebras S1.91/J27–J33: port declarativo pendente; usuário confirmou jogos R2, editor não testado.


## Player R3 — 20261203-232517-774062
HEAD cb02b0e17af8e180f1d9245291695639c84d5e82; branch experiment/distributed-worlds-p4b3. Catálogo 12 experiências; ZIP, guia HTML, música padrão desativada. FALHA: node --input-type=module - tools/test_player_catalog_r1.mjs Sem commit ou publicação.


## Player R3 — correção do gate de materiais (20261203-233042-214538)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Corrigido somente `tools/test_player_catalog_r1.mjs`: autorização de mapas na criação, rejeição de intenções não autorizadas; sem mudança no motor ou nos jogos. FALHA: /data/data/com.termux/files/usr/bin/python tools/generate_authoring_handbook.py --check Sem commit ou publicação.


## Player R3 — consolidação documental (20261203-233557-606838)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Causa da divergência: handoff alterado após geração do handbook. Gates funcionais nesta execução: tools/test_player_catalog_r1.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS. Handbook e precache devem ser regenerados após este registro; resultado final dos checks no relatório externo desta execução. Teste visual Android e métricas reais de carregamento não confirmados. Cópia remota não verificada nem alterada. Sem alteração funcional, commit, push, merge ou reset.


## Player R4 residente (20261204-000614-378378)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Ver docs/project/PLAYER_R4_RESIDENT.md. EF9: contexto original e entrada interna ao piso; HUD e diálogo; Estação parcial; runtime residente com limpeza e auditoria/2. Gates: tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Medições Android e paridade Gamebras pendentes. Handoff atualizado antes dos geradores. Remoto não verificado. Sem commit ou push.


## Player R6 consolidação (20261204-011450-473310)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Ver docs/project/PLAYER_R6_GUIDANCE.md. Origem R4, destino R6. Guiagem declarativa em cinco EF9, TTS opcional, decisões/feedback, legendas de séries e guia LLM-R3. HUD compacto, runtime residente e geometria/sistemas preservados. Gates: tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Medições Android e paridade Gamebras pendentes. Handoff atualizado antes dos geradores. Remoto não verificado. Sem commit ou push.


## Player R7 consolidação (20261204-014056-701738)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Ver docs/project/PLAYER_R7_MEDIA.md. Origem R6, destino R7. Mídia SVG/GIF/WebP, transcrição, destaque por evento nativo de palavra, legenda opcional sobre cena, guia LLM-R4. HUD compacto, runtime residente e sistemas preservados. GIL avançado ainda não integrado. Gates: tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Medições Android e paridade Gamebras pendentes. Handoff atualizado antes dos geradores. Remoto não verificado. Sem commit ou push.


## Player R7.1 consolidação (20261204-015908-645026)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Ver docs/project/PLAYER_R71_EDUCATION.md. Origem R7, destino R7.1. Correção CSS móvel, texto e voz persistentes na cena, cinco guias EF9 com SVG/SMIL, narração explícita, detalhes estáticos 3D e instruções de manipulação. Sistemas físicos originais preservados. Geo3/GIL avançado e paridade Gamebras pendentes. Gates: tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Validação visual Android pendente. Handoff atualizado antes dos geradores. Remoto não verificado. Sem commit ou push.


## Player R7.2 consolidação (20261204-021925-163168)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Ver docs/project/PLAYER_R72_OVERLAY.md. Origem R7.1, destino R7.2. Português revisado nas 20 páginas EF9 e rótulos; legendas flutuantes, frase por frase com eventos reais de palavra, overlay de mídia, gráficos e controles independentes do painel. GIL3 (não Geo3); referência publicada GIL Timeline Workspace 0.3.1, integração pendente de recuperar fontes completas. Gates: tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Visual Android e qualidade real de TTS pendentes. Handoff antes dos geradores. Remoto não verificado. Sem commit ou push.


## Player R7.3 consolidação (20261204-024023-659153)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Ver docs/project/PLAYER_R73_GLASS_GIL.md. Origem R7.2, destino R7.3. Corrigida prioridade CSS que ocultava todo o acetato; cinco EF9 iniciam com mídia, gráfico transparente, botões SVG e legenda. Recuperados 16 módulos originais GIL Timeline 0.1 do player HTML histórico, adaptador independente, loop visual em Wilson. GIL áudio, vínculo físico, billboards e Workspace 0.3.1 pendentes. Gates: tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Chromium fixture visual aprovado; WebGL/SES Android e voz real pendentes. Handoff antes dos geradores. Remoto não verificado. Sem commit ou push.


## Player R7.3.1 consolidação (20261204-025354-470379)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Ver docs/project/PLAYER_R731_VISIBILITY.md. Origem R7.3, destino R7.3.1. Corrigido visibility:hidden no CSS bootstrap além do display; somente Wilson EF9 no catálogo, clássico preservado. Auditoria inclui estilo computado. Gates: tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Chromium com CSS real e canvas substituto aprovado em duas orientações; Android, WebGL e voz real pendentes. Handoff antes dos geradores. Remoto não verificado. Sem commit ou push.


## Corredor Orbital Neon R1 (20261204-032023-345288)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem R7.3.1, destino Orbital R1. Ver docs/project/PLAYER_ORBITAL_R1.md. Cenário modular de reciclagem independente, câmera X/Y, resposta e escudo, telemetria, GIL decorativo, narração opcional e material HTML. Originais mantidos. Gates: tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Teste visual Android e desempenho real pendentes. Curadoria antes de publicação. Sem commit ou push.


## Player R8a — objetos canônicos e Wilson R2 (20261204-041811-452758)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem Orbital R1, destino R8a. Ver docs/project/PLAYER_R8A_CANONICAL.md. Wilson R2 no catálogo com narração integral; biblioteca estática de dez GLB e onze instâncias da Estação, carregamento opcional com proxies preservados. Originais mantidos. Arquivos e licenças precisam de verificação local; não publicar binários sem licença. Gates: tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Teste visual Android e desempenho real pendentes. Curadoria antes de publicação. Sem commit ou push.


## Player R8b.1 — ações de personagem e sombras (20261204-043952-538198)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem R8a, destino R8b.1. Ver docs/project/PLAYER_R8B1_ACTIONS.md. Ações nativas de soco, agachar e sentar; perfil de sombras temporário, restrito à Estação. Inventário de rig e clipes. Combate com adversário, deslocamento de móveis, escala e validação visual pendentes. Arquivos e licenças precisam de verificação local; não publicar binários sem licença. Gates: tools/test_stage_behaviors_r8b1.mjs: PASS; tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Teste visual Android e desempenho real pendentes. Curadoria antes de publicação. Sem commit ou push.


## Player R8b.2 — papéis físicos da Estação (20261204-050247-793950)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem R8b.1, destino R8b.2. Ver docs/project/PLAYER_R8B2_ROLES.md. Integração de papéis espaciais para degraus, móveis, escala e adversário; preserva sombras. Auditoria de 14 recursos, licenças e rastreamento pendentes. Validação integral no Android pendente; não publicar binários sem licença. Gates: tools/test_stage_roles_r8b2.mjs: PASS; tools/test_game_roles_r8b2.mjs: PASS; tools/test_stage_behaviors_r8b1.mjs: PASS; tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Teste visual Android e desempenho real pendentes. Curadoria antes de publicação. Sem commit ou push.


## Player R9a — áudio e feedback audiovisual (20261204-052758-254897)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem R8b.2, destino R9a. Ver docs/project/PLAYER_R9A_AUDIO_FEEDBACK.md. Arquivos sonoros locais, polifonia, mix estático, laboratório e feedback GIL de impacto confirmado. HUD acionado por pointerdown não primário; validação visual, auditiva e toque simultâneo no Android pendentes. Sete capacidades da Estação R8b.2 assinaladas pelo usuário. Distribuição e licenças pendentes de evidência. Sem publicação automática. Gates: tools/test_audio_feedback_r9a.mjs: PASS; tools/test_stage_audio_a2.mjs: PASS; tools/test_stage_roles_r8b2.mjs: PASS; tools/test_game_roles_r8b2.mjs: PASS; tools/test_stage_behaviors_r8b1.mjs: PASS; tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Teste visual Android e desempenho real pendentes. Curadoria antes de publicação. Sem commit ou push.


## Player R9a.1 — diagnóstico de inicialização PWA (20261204-053852-176561)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem R9a, destino R9a.1. Ver docs/project/PLAYER_R9A1_PWA_DIAGNOSTICS.md. Mantém o gate PWA; informa builds e oferece auditoria antes do runtime. Arquivos sonoros locais, polifonia, mix estático, laboratório e feedback GIL de impacto confirmado. HUD acionado por pointerdown não primário; validação visual, auditiva e toque simultâneo no Android pendentes. Sete capacidades da Estação R8b.2 assinaladas pelo usuário. Distribuição e licenças pendentes de evidência. Sem publicação automática. Gates: tools/test_player_boot_diagnostics_r9a1.mjs: PASS; tools/test_audio_feedback_r9a.mjs: PASS; tools/test_stage_audio_a2.mjs: PASS; tools/test_stage_roles_r8b2.mjs: PASS; tools/test_game_roles_r8b2.mjs: PASS; tools/test_stage_behaviors_r8b1.mjs: PASS; tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Teste visual Android e desempenho real pendentes. Curadoria antes de publicação. Sem commit ou push.


## Player R9b.1 — partitura musical (20261204-115701-330645)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem R9a.1, destino R9b.1. Ver docs/project/PLAYER_R9B1_MUSIC_SCORE.md. Partitura, ganho dinâmico, GIL por RMS e osciloscópio; áudio Android pendente. Histórico anterior: R9a.1. Ver docs/project/PLAYER_R9A1_PWA_DIAGNOSTICS.md. Mantém o gate PWA; informa builds e oferece auditoria antes do runtime. Arquivos sonoros locais, polifonia, mix estático, laboratório e feedback GIL de impacto confirmado. HUD acionado por pointerdown não primário; validação visual, auditiva e toque simultâneo no Android pendentes. Sete capacidades da Estação R8b.2 assinaladas pelo usuário. Distribuição e licenças pendentes de evidência. Sem publicação automática. Gates: tools/test_music_score_r9b1.mjs: PASS; tools/test_player_boot_diagnostics_r9a1.mjs: PASS; tools/test_audio_feedback_r9a.mjs: PASS; tools/test_stage_audio_a2.mjs: PASS; tools/test_stage_roles_r8b2.mjs: PASS; tools/test_game_roles_r8b2.mjs: PASS; tools/test_stage_behaviors_r8b1.mjs: PASS; tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Teste visual Android e desempenho real pendentes. Curadoria antes de publicação. Sem commit ou push.


## Player R9b.2 — candidato de publicação (20261204-143504-428640)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem R9b.1, destino R9b.2. Ver docs/project/PLAYER_R9B2_RELEASE_CANDIDATE.md e docs/project/PLAYER_R9B1_MUSIC_SCORE.md. Efeito GIL estendido ao viewport, tremor visual moderado, síntese e catálogo preservados. Gates: tools/test_impact_viewport_r9b2.mjs: PASS; tools/test_music_score_r9b1.mjs: PASS; tools/test_player_boot_diagnostics_r9a1.mjs: PASS; tools/test_audio_feedback_r9a.mjs: PASS; tools/test_stage_audio_a2.mjs: PASS; tools/test_stage_roles_r8b2.mjs: PASS; tools/test_game_roles_r8b2.mjs: PASS; tools/test_stage_behaviors_r8b1.mjs: PASS; tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Áudio, WebGL, controles e recuperação PWA no Android precisam de validação. Auditoria técnica da distribuição não autoriza publicação nem confirma licenças. Sem commit ou push.


## Player I1 — aquisição independente experimental (20261204-160409-864929)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem R9b.2, destino I1. Ver docs/project/PLAYER_I1_INPUT_ACQUISITION.md. Aquisição passiva na thread principal, buffers separados e métricas. Consumidores antigos intactos; I2 áudio imediato, I3 scheduler, I4 sensores/gestos, I5 paralelização pendentes. Gates: tools/test_input_runtime_i1.mjs: PASS; tools/test_impact_viewport_r9b2.mjs: PASS; tools/test_music_score_r9b1.mjs: PASS; tools/test_player_boot_diagnostics_r9a1.mjs: PASS; tools/test_audio_feedback_r9a.mjs: PASS; tools/test_stage_audio_a2.mjs: PASS; tools/test_stage_roles_r8b2.mjs: PASS; tools/test_game_roles_r8b2.mjs: PASS; tools/test_stage_behaviors_r8b1.mjs: PASS; tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Áudio, WebGL, controles e recuperação PWA no Android precisam de validação. Auditoria técnica da distribuição não autoriza publicação nem confirma licenças. Sem commit ou push.


## Player I2 — resposta acústica imediata (20261204-171848-605144)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem I1, destino I2. Ver docs/project/PLAYER_I2_REALTIME_AUDIO.md. Instrumento direto, cinco gravações originais recuperadas, fallback nativo e métricas de submissão. Gates: tools/test_realtime_audio_i2.mjs: PASS; tools/test_input_runtime_i1.mjs: PASS; tools/test_impact_viewport_r9b2.mjs: PASS; tools/test_music_score_r9b1.mjs: PASS; tools/test_player_boot_diagnostics_r9a1.mjs: PASS; tools/test_audio_feedback_r9a.mjs: PASS; tools/test_stage_audio_a2.mjs: PASS; tools/test_stage_roles_r8b2.mjs: PASS; tools/test_game_roles_r8b2.mjs: PASS; tools/test_stage_behaviors_r8b1.mjs: PASS; tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Latência física, áudio Android, multitouch real, WebGL, PWA e distribuição ainda exigem teste. Publicação somente com autorização; usuário quer incluir I1/I2.


## Player I3 — coordenação cooperativa (20261204-175133-685256)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem I2, destino I3. Ver docs/project/PLAYER_I3_COOPERATIVE_SCHEDULER.md. I2 aprovado pelo usuário. Fila cooperativa para HUD e projeção, entrada/áudio fora da fila, orçamento observacional. Gates: tools/test_cooperative_scheduler_i3.mjs: PASS; tools/test_realtime_audio_i2.mjs: PASS; tools/test_input_runtime_i1.mjs: PASS; tools/test_impact_viewport_r9b2.mjs: PASS; tools/test_music_score_r9b1.mjs: PASS; tools/test_player_boot_diagnostics_r9a1.mjs: PASS; tools/test_audio_feedback_r9a.mjs: PASS; tools/test_stage_audio_a2.mjs: PASS; tools/test_stage_roles_r8b2.mjs: PASS; tools/test_game_roles_r8b2.mjs: PASS; tools/test_stage_behaviors_r8b1.mjs: PASS; tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Latência física, áudio Android, multitouch real, WebGL, PWA e distribuição ainda exigem teste. Publicação somente com autorização; usuário quer incluir I1/I2.


## Player I3a — jogos e música (20261204-181248-946506)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem I3, destino I3a. Ver docs/project/PLAYER_I3A_GAMES_MUSIC.md. I2 e I3 aprovados pelo usuário. Voo e corridas 2.2x, seis jogos com trilhas originais, volume separado e auditoria de passos. I4 sensores ainda pendente. Gates: tools/test_game_music_i3a.mjs: PASS; tools/test_game_speed_i3a.mjs: PASS; tools/test_cooperative_scheduler_i3.mjs: PASS; tools/test_realtime_audio_i2.mjs: PASS; tools/test_input_runtime_i1.mjs: FAIL; tools/test_impact_viewport_r9b2.mjs: PASS; tools/test_music_score_r9b1.mjs: PASS; tools/test_player_boot_diagnostics_r9a1.mjs: PASS; tools/test_audio_feedback_r9a.mjs: PASS; tools/test_stage_audio_a2.mjs: PASS; tools/test_stage_roles_r8b2.mjs: PASS; tools/test_game_roles_r8b2.mjs: PASS; tools/test_stage_behaviors_r8b1.mjs: PASS; tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: FAIL; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Latência física, áudio Android, multitouch real, WebGL, PWA e distribuição ainda exigem teste. Publicação somente com autorização; usuário quer incluir I1/I2.


## Player I3a.1 — correção dos gates (20261204-181824-452029)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem I3a, destino I3a.1. Corrige as asserções I1/R4 após a inclusão de stageTiming e Música; todos os gates preservados. Ver docs/project/PLAYER_I3A_GAMES_MUSIC.md. I2 e I3 aprovados pelo usuário. Voo e corridas 2.2x, seis jogos com trilhas originais, volume separado e auditoria de passos. I4 sensores ainda pendente. Gates: tools/test_game_music_i3a.mjs: PASS; tools/test_game_speed_i3a.mjs: PASS; tools/test_cooperative_scheduler_i3.mjs: PASS; tools/test_realtime_audio_i2.mjs: PASS; tools/test_input_runtime_i1.mjs: PASS; tools/test_impact_viewport_r9b2.mjs: PASS; tools/test_music_score_r9b1.mjs: PASS; tools/test_player_boot_diagnostics_r9a1.mjs: PASS; tools/test_audio_feedback_r9a.mjs: PASS; tools/test_stage_audio_a2.mjs: PASS; tools/test_stage_roles_r8b2.mjs: PASS; tools/test_game_roles_r8b2.mjs: PASS; tools/test_stage_behaviors_r8b1.mjs: PASS; tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Latência física, áudio Android, multitouch real, WebGL, PWA e distribuição ainda exigem teste. Publicação somente com autorização; usuário quer incluir I1/I2.


## Player I4 — sensores, controles e segundo orbital (20261204-191621-892512)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem I3a.1, destino I4. Ver docs/project/PLAYER_I4_MOTION_INPUT.md. Captura opt-in de sensores, retorno ao controle manual, Zaxxon junto ao Neon, controles secundários em fila FIFO, direcional maior, painel musical em fluxo e lançamento explícito na parábola. I2/I3 aprovados. Pendentes: qualidade musical, corrida sinuosa, reinício automático, layout universal e gestos do editor. Gates: tools/test_motion_input_i4.mjs: PASS; tools/test_game_music_i3a.mjs: PASS; tools/test_game_speed_i3a.mjs: PASS; tools/test_cooperative_scheduler_i3.mjs: PASS; tools/test_realtime_audio_i2.mjs: PASS; tools/test_input_runtime_i1.mjs: PASS; tools/test_impact_viewport_r9b2.mjs: PASS; tools/test_music_score_r9b1.mjs: PASS; tools/test_player_boot_diagnostics_r9a1.mjs: PASS; tools/test_audio_feedback_r9a.mjs: PASS; tools/test_stage_audio_a2.mjs: PASS; tools/test_stage_roles_r8b2.mjs: PASS; tools/test_game_roles_r8b2.mjs: PASS; tools/test_stage_behaviors_r8b1.mjs: PASS; tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Latência física, áudio Android, multitouch real, WebGL, PWA e distribuição ainda exigem teste. Publicação somente com autorização; usuário quer incluir I1/I2.


## Player I4a — glissando, partidas contínuas e trilhas diferenciadas (20261204-215404-694282)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem I4, destino I4a. Ver docs/project/PLAYER_I4A_PLAYABILITY.md. Teclado multitouch com glissando, reinício opt-in após fim de partida, sete partituras diferenciadas e correção da tangente final do Sinuoso. Gates: tools/test_interaction_i4a.mjs: PASS; tools/test_motion_input_i4.mjs: PASS; tools/test_game_music_i3a.mjs: PASS; tools/test_game_speed_i3a.mjs: PASS; tools/test_cooperative_scheduler_i3.mjs: PASS; tools/test_realtime_audio_i2.mjs: PASS; tools/test_input_runtime_i1.mjs: PASS; tools/test_impact_viewport_r9b2.mjs: PASS; tools/test_music_score_r9b1.mjs: PASS; tools/test_player_boot_diagnostics_r9a1.mjs: PASS; tools/test_audio_feedback_r9a.mjs: PASS; tools/test_stage_audio_a2.mjs: PASS; tools/test_stage_roles_r8b2.mjs: PASS; tools/test_game_roles_r8b2.mjs: PASS; tools/test_stage_behaviors_r8b1.mjs: PASS; tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Pendentes: validar no Android; diagnosticar eventual falha de abertura do Sinuoso, HUD universal, gestos e paralelização seletiva; MIDI e síntese avançada. Publicação somente com autorização.


## Player I4b.1 — proteção de sessão e retorno (20261204-222646-974626)
HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`; branch `experiment/distributed-worlds-p4b3`. Origem I4a (I4a PLAYABILITY), destino I4b.1 reconciliada. Preservados glissando, reinício de partidas, trilhas e correção Sinuoso da variante instalada. Ver docs/project/PLAYER_I4B1_SESSION_EXIT.md. CloseWatcher, confirmação de saída, overscroll e ciclo de vida da sessão. Gates: tools/test_session_exit_i4b1.mjs: PASS; tools/test_interaction_i4a.mjs: PASS; tools/test_motion_input_i4.mjs: PASS; tools/test_game_music_i3a.mjs: PASS; tools/test_game_speed_i3a.mjs: PASS; tools/test_cooperative_scheduler_i3.mjs: PASS; tools/test_realtime_audio_i2.mjs: PASS; tools/test_input_runtime_i1.mjs: PASS; tools/test_impact_viewport_r9b2.mjs: PASS; tools/test_music_score_r9b1.mjs: PASS; tools/test_player_boot_diagnostics_r9a1.mjs: PASS; tools/test_audio_feedback_r9a.mjs: PASS; tools/test_stage_audio_a2.mjs: PASS; tools/test_stage_roles_r8b2.mjs: PASS; tools/test_game_roles_r8b2.mjs: PASS; tools/test_stage_behaviors_r8b1.mjs: PASS; tools/test_player_canonical_r8a.mjs: PASS; tools/test_orbital_overlay_r1.mjs: PASS; tools/test_orbital_r1.mjs: PASS; tools/test_player_glass_r73.mjs: PASS; tools/test_player_overlay_r72.mjs: PASS; tools/test_player_education_r71.mjs: PASS; tools/test_player_media_r7.mjs: PASS; tools/test_player_guidance_r6.mjs: PASS; tools/test_player_resident_r4.mjs: PASS; tools/test_player_r1.mjs: PASS; tools/test_player_zip_r3.mjs: PASS; tools/test_player_identity_r2.mjs: PASS; tools/test_player_catalog_r1.mjs: PASS. Pendentes: Sinuoso real, layout universal, gestos, Android/WebGL, I5, R10. Publicação somente com autorização e validação.

## Player I4b.2 + I5 — entrega candidata (2026-12-05 UTC)

Base verificada pela coleta de contexto I4b.1 (29 gates Termux PASS, HEAD e branch preservados). Novo roadmap: I4b.2 HUD, gestos e diagnóstico Sinuoso; I5 MIDI/consolidação acústica; R10 auditoria computacional; RC homologação/publicação. Entrega inicial conjunta descrita em `docs/project/PLAYER_I4B2_I5_MIDI.md`. MIDI usa barramento I2, mantém MusicScore e trilhas anteriores; síntese procedural limitada, SMF 0/1 PPQN e entrada Web MIDI opcional. Distribuidor de HUD por retângulos livres, limpeza de ponteiros em perda de captura/blur, auditoria de falha de experiência. Teste de Sinuoso anterior passa; falha real não reproduzida, não afirmar corrigida. Gates parciais do agente e teste real no Termux/Android distinguíveis. Sem commit, push, merge, reset ou publicação. R10 não iniciada.

## Player I5.1 — candidato, cordas desenháveis e SoundFont

Princípio de tratar som com a generalidade da geometria e experimento de cordas: autoria Rogério Duarte. Base de trabalho I5 reconstruída, não confirmada no aparelho. Ver `docs/project/PLAYER_I51_STRINGS_SOUNDFONT.md` para escopo, licenças, verificações, limites e teste Android. Próximo: homologação acústica e depois R10; não publicar antes da autorização.

## I5.2 — Harpa: viewport, zoom, grade e alinhamento
Base I5.1 reconstruída a partir dos patches entregues e snapshot I4b.1; hashes verificados (binários R9a ausentes do snapshot, verificação no instalador). Correção solicitada pelo usuário após testar a harpa. Superfície SVG ocupa viewport disponível em retrato e paisagem. Zoom e pan em coordenadas lógicas; grade numerada e lock/alinhamento reaproveitam `planar-authoring`; edição de extremidades. Pinça não compete com a polifonia em Tocar. Barras compactas com rolagem horizontal. Sem mudanças acústicas. Gates anteriores preservados; testes específicos de geometria, gesto e layout isolado no Chromium. R10 e RC permanecem pendentes. Sem publicação.

### I5.3 — Harpa: banco instrumental e modulação
- Base I5.2; integração local do TimGM6mb (GPL-2, créditos e licença intactos; revisão de publicação ainda necessária), seletor de 128 programas amostrados e perfis procedurais, carregamento sob demanda. Não misturar automaticamente o banco escolhido da harpa com outras sessões MIDI.
- Roteamento independente de amplitude/frequência para inclinação, aceleração, ambas ou desligado; calibração e profundidades ajustáveis. Padrão amplitude por aceleração, frequência por inclinação. Preservar afinação por comprimento, zoom, grid e gestos I5.2.
- Ganho expressivo separado do envelope; testes de regressão e de seleção/modulação simulada. Sem homologação Android ou qualidade sonora auditiva. R10 permanece próxima etapa de auditoria integrada; RC somente com autorização explícita.

## I5.4a/b inicial — composição geométrica
Base local I5.3 (HEAD cb02b0e17af8e180f1d9245291695639c84d5e82; branch experiment/distributed-worlds-p4b3). Main pública I5.3 04df9b66, backup 7b27b41b, conforme relatório do usuário. Alterações I5.4 apenas locais: Selection reutilizada, timbre por corda, gravador de eventos, pistas com posição/repetição/ganho/mute, monitor loop e exportação MIDI 1.0/JSON de eventos. Testes novos test_performance_arrangement_i54.mjs e test_composition_panel_i54.mjs. Validar hardware e gates completos. Próximos: editor de eventos, reabertura do projeto, WAV/MP3, MPE/MIDI 2.0. Não publicar. Concepção de Rogério Duarte; desenvolvimento em colaboração.

## I5.4d — convenções gráficas experimentais, edição e investigação acústica
I5.4a/b é a base local. I5.4d acrescenta espessura proporcional à duração, transformações/cópia de cordas, piano roll multipista com notas/clipes editáveis, zoom, cópia, undo/redo e preparação acústica. Seleção compartilhada; ganhos SF2 calibrados para referência de pico comum, retrigger com release suave, cache/preparação e diagnóstico de despacho. Não confundir tempo JS com latência física. Ver PLAYER_I54D_GEOMETRIC_EDITING.md para aceitação e limitações. I5.4c (persistência, MPE/MIDI 2.0, WAV/MP3 e automações) continua pendente; R10 depois. Main I5.3 preservada. Concepção de Rogério Duarte. Não publicar.

### I5.4e — HUD compacto e espaços de composição
Instrumento e compositor têm controles independentes, três modos de visualização e divisor responsivo arrastável. Reutiliza ícones do HUD compacto, Selection e operações existentes. Mover/Girar/Escalar/Pontas/Duração explícitos; timeline com modos e cursor de colagem na régua. Ver `docs/project/PLAYER_I54E_COMPACT_WORKSPACES.md`. I5.4d é a base de instalação; main pública I5.3 intacta. I5.4c e R10 pendentes. Testar no Android; não publicar sem autorização.

## I5.4f — dinâmica e regiões independentes

Ver `docs/project/PLAYER_I54F_DYNAMICS_TRACK_REGIONS.md`. Candidato incremental sobre I5.4e; correções de contato/ganho e seleção de tempo com loops por pista. 42/46 gates no ambiente parcial; validação integral no Termux e acústica no Android pendentes. Main I5.3 preservada; I5.4c e R10 pendentes. Porta 8953.

## I5.4g — composição por trajetórias geométricas

Concepção de Rogério Duarte. Base I5.4f, main pública I5.3 preservada. Desenho livre, veículos, cruzamentos por comprimento de arco, períodos independentes, fase, direção, loop/ida e volta/uma vez; HUD compartilhado para transformar percurso individual; eventos capturáveis na timeline, monitor independente. Relógio de áudio com polling nominal de 15 ms, não sample-accurate. Aceite físico pendente. Ver `docs/project/PLAYER_I54G_MUSICAL_TRAJECTORIES.md`. I5.4c e R10 continuam pendentes. Porta 8954. Não publicar.

## I5.4h — composição geométrica ao vivo

Base I5.4g. Alvo explícito Cordas/Trajetórias, histórico de 64 operações no instrumento, edição sem reiniciar relógio dos veículos; modo opcional de glissando das vozes ativas, seleção XYZ independente por fonte/destino, profundidade tonal ±1200 cents e RPN adaptativo no SMF 1. Monitor da timeline permanece ativo durante edição do instrumento; edição da própria timeline ainda não é hot-edit. Ver `docs/project/PLAYER_I54H_LIVE_COMPOSER.md`. I5.4c e R10 pendentes. Porta 8955; sem publicação.

## I5.4i — projetos e áudio geométrico nativo

Base I5.4h. Formato versionado `spatialseed.geometric-music/1`, editor salva/abre `.harpa.json`, biblioteca original de 6 músicas e 6 efeitos, motor sem DOM reutiliza MidiTransport. Seis estágios do catálogo usam a biblioteca em execução; partituras e efeitos originais preservados (Player `?geometricAudio=0`). Não afeta Gamebras independente nem demais estágios. Ver `docs/project/PLAYER_I54I_GEOMETRIC_MUSIC.md`. Validar áudio e interação no Android. Sem publicação; porta 8956.

## I5.4j — prioridade sonora e escala por eixo

Relato em Android após I5.4i: jogos ainda tocavam MIDI clássico. Causa confirmada no código: `frame.mjs` acionava `classicAuto` para todos os estágios não instrumentais com `classicalTrack`; o `onPlay` do painel zerava o volume da música do estágio, incluindo a geométrica. Política unificada com o runtime: se `presentation.audio.geometric` existe e `geometricAudio` não é `0`, não iniciar MIDI clássico automaticamente. MIDI manual continua como alternativa; a escolha `?geometricAudio=0` preserva o comportamento anterior. Se houver falha, mostrar erro no botão de áudio, sem substituir automaticamente pelo clássico. HUD identifica trilha geométrica e BPM. Seis estágios da I5.4i, sem expansão incidental a jogos externos ou sem descritor compatível.

Harpa: botão `Exemplos (12)` abre diretamente o seletor da coleção embutida (sem ZIP externo), link do player nativo resolvido pelo URL do módulo, não pelo documento iframe. Escala X, escala Y e Escalar (uniforme) são ferramentas visíveis no HUD de instrumento e operam no alvo Cordas/Trajetórias. Escala em eixos do plano global; pivô = centro da caixa da seleção ou percurso. A duração das notas (espessura) é independente, não muda ao escalar geometria; o período dos percursos também é preservado. Undo/redo existente mantido. Testes simulados de transformação, seleção de catálogo e política de áudio; homologação visual e acústica Android ainda necessária. R10, MIDI 2.0/MPE e WAV/MP3 permanecem pendentes. Não publicar sem autorização.


## I5.4k — convergência geométrica e acústica (Rogério Duarte)

Diretriz: cordas e percursos são geometria musical, não um editor geométrico concorrente. Compartilhar o núcleo de seleção, transformação, expressões e evolução temporal do SpatialSeed. O cálculo de `LocalBoundsScale` independente de Three foi movido para `math-affine/src/BoundsScale.js`, com reexportação compatível no renderer 3D; as auditorias textuais correspondentes apontam para a implementação real. O adaptador planar `GeometricAffine.mjs` usa `composeAffineOperations`, `AffineProgram` e alças nativas de canto. Acrescenta alças no meio das arestas para máscara de eixo único. Escala por alça fixa o lado/canto oposto, inclusive reflexão quando atravessa o pivô; a caixa recebe extensão visual mínima em eixos degenerados. As operações anteriores de escala X/Y foram preservadas em Opções.

A Harpa utiliza matrizes nativas para transformar cordas e percursos. A ferramenta Escalar mostra caixa e oito alças na seleção; o editor SVG continua sendo um adaptador, ainda não é a mesma instância do editor de cena 3D. O painel Afim / animação aceita a lista nativa de operações JSON (`pivot`, `move`, `rotate`, `scale`, `matrix`) e expressões `t` em segundos, em plano XY. Usa `TemporalRuntime` + `AnalyticTimeDomains` para uma prévia animada de cada vez, atualizada em 30 ms e repetida no período escolhido. Usa relógio de áudio se ativo na partida; senão, monotônico. Fixar incorpora a geometria atual em um único undo; cancelar restaura a origem. Edições incompatíveis consolidam a prévia antes de prosseguir, sem parar os veículos. Sem `eval` de JavaScript.

Decisões experimentais: duração da nota e período da trajetória continuam independentes da escala espacial; próxima etapa deve avaliar espessura/duração como dimensão transformável opcional. A animação ainda não é um descritor persistente nem executável no player musical dos jogos; salvar grava a geometria instantânea. Próxima etapa: entidade musical registrada no scene model, comandos `SelectionOperations`/HUD nativos, múltiplas animações com persistência e execução no player sem editor, e contrato explícito de transformações acústicas. Não alterar main sem autorização.
# I5.4l — seleção musical mista, intensidade, console e composição original
Concepção: Rogério Duarte; implementação assistida por ChatGPT. Base I5.4k reconstruída a partir do ZIP e dos patches, não é o checkout local do usuário. 215 de 221 hashes antes da restauração do banco; os quatro arquivos do banco TimGM6mb foram recuperados do ZIP anterior e conferidos por SHA256. Faltam dois WAV R9a e vendor/three.module.js.

- Alvo Misto: Selection inclui cordas e trajetórias; grupos atravessam tipos, usam um pivô e uma matriz nativa. Seleção por retângulo ou toque, mover, girar, escalar por alças, copiar/colar, excluir, undo/redo. O campo `group` nas trajetórias e `intensity` nas cordas são adições opcionais ao formato geometric-music/1 (defaults null e 1). O editor usa opacidade com guia tracejada mínima para intensidade zero; o player e a gravação usam a mesma expressão multiplicativa, sem sensor físico no player nativo. A expressão do console pode usar `value`, `t`, `i`, `count`; não é ainda uma animação persistente da intensidade. A espessura segue duração.
- Correção experimental de dinâmica: encurtar suavemente caudas da mesma voz reexcitada no transporte performance; neutralidade explícita quando sensores estão desligados; alinhar ganho de trajetória do player nativo e Harpa (antes .7 vs 1). Diagnóstico mostra contagem de retriggers, pico de vozes e redução instantânea do compressor. Não há medição da pressão acústica do Android; sobreposição de vozes independentes e diferenças de timbre continuam possíveis. Não alterar o MIDI tradicional.
- Registro de comandos `music.harpa.*` no CommandRegistry, vinculado somente enquanto Harpa está aberta, com painel Console chamando runtime.execute. Comandos select, group, affine, intensity, animate, undo, redo, start, stop, snapshot, open. Ainda não registra as entidades no world-model 3D nem oferece a API de autoria isolada `spatial.*` aos scripts dos jogos. A persistência das animações afins continua pendente. `start`/`stop` referem-se às trajetórias. Para ouvir a música completa do exemplo, usar o player nativo. Na Harpa, pistas e trajetórias têm controles separados; sincronização integral futura.
- Exemplo original Estrada em E — rock and roll, 132 BPM, dois ciclos de blues de 12 compassos, 4 pistas com 640 notas, 3 percursos de percussão afinada; requer TimGM6mb já instalado. Não é percussão GM canal 10: são programas SF2 melódicos taiko, woodblock e percussão metálica. O exemplo não substitui a música dos jogos nesta etapa: retomada por offset do player atual exige percursos em loop sem pistas, precisa ser estendida antes de usar esse arranjo como música de jogo. Qualidade profissional não certificada. MIDI 2.0/MPE e exportação áudio nativa continuam no roadmap.

Próximo: validar áudio Android com sensores off, monitorar picos e redução do compressor com percursos isolados/concorrentes; envelope de intensidade editável e animável; registro comum de entidades e descritores persistentes; integração segura à linguagem procedural dos jogos e retomada de pistas por fase. Sem publicação/commit remoto.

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


---

## Fonte: `docs/project/AGENT_WORKFLOW.md`

# Ciclo agêntico com revisão humana

## Fonte e responsabilidade

`AGENTS.md` é a entrada; `PROJECT_SEED.md` mantém contexto durável; o roadmap é
gerado de `milestones.json`; decisões arquiteturais ficam em `DECISIONS.md`.
Git, manifesto do aplicativo e observação do runtime prevalecem sobre lembranças.
Os registros de revisão descrevem uma árvore concreta, fora do checkout.

O agente pode inspecionar, pesquisar, implementar, testar, corrigir e preparar
patches reversíveis dentro do pedido. Não deve perguntar novamente sobre uma
autorização explícita já dada. A revisão humana ocorre sobre uma demonstração e
uma alteração prontas, antes de declarar aceitação ou promover. Aplicar patch,
aceitar produto e autorizar push/merge são decisões distintas.

Um agente responsável mantém o contexto curto; delegação a outros agentes só
quando pedida. Ferramentas independentes podem rodar juntas. Limitar a entrega
a uma capacidade ou regressão reproduzível. Não abrir uma nova arquitetura,
dependência ou redesenho para justificar uma fatia que falhou.

## Ciclo de uma fatia

1. Observar checkout/commit/árvore limpa e build efetivamente carregado.
2. Escolher um marco e uma fatia do plano; declarar resultado, fronteira,
   arquivos, testes e demonstração. Usar o contrato já existente.
3. Implementar e verificar a menor fatia completa. Guardar logs fora do checkout.
4. Gerar patch, hashes, comandos de aplicação/teste e roteiro de uso. Registrar
   limitações sem transformar teste omitido em sucesso.
5. Apresentar ao humano: o que mudou, como testar, evidência e decisão necessária.
   Comunicação curta; detalhes ficam nos artefatos.
6. Registrar **accept**, **revise** ou **reject**, ligado ao candidato observado.
7. Se houver rejeição/regressão: guardar cenário/aparelho/build, corrigir a causa
   ou propor reversão recuperável, criar outro candidato e repetir só os gates
   afetados e os obrigatórios. Não promover a versão rejeitada.

Preparar pesquisa, contratos ou protótipos das próximas fatias não exige esperar
uma nova conversa. Aceitar um marco dependente exige revisões aceitas dos seus
pré-requisitos. M6 é uma prova antecipada de portabilidade; não autoriza chamar
o exportador de pronto antes da M7. A 0055 exige o conjunto M8.

## Comandos de continuidade

Execute a partir do checkout confirmado:

```bash
bash tools/seedctl context
bash tools/seedctl roadmap check
```

Após editar o plano ou o template durável:

```bash
bash tools/seedctl roadmap render
bash tools/seedctl seed
bash tools/seedctl roadmap check
```

`seed` deriva a raiz do próprio script; não escreve silenciosamente num clone
antigo. `sync`, `verify` e `test` do seedctl são fluxos legados de cópia pública;
não fazem parte desta revisão e não devem ser acionados automaticamente.

## Registros por candidato

Commitar o candidato local não significa promovê-lo. Em árvore limpa, preparar
um arquivo novo; nunca reaproveitar o resultado humano de outro commit:

```bash
bash tools/seedctl review init M0 ../SpatialSeed-reviews/M0-candidato.json
bash tools/seedctl review auto ../SpatialSeed-reviews/M0-candidato.json
```

`auto` executa somente verificações de continuidade, seus testes, arquitetura,
entrada web e precache. Para mudanças de runtime também executar os gates
existentes, as suítes afetadas e `runtime test all` no perfil diagnóstico;
anexar o resultado à evidência de revisão. DOM emulado não substitui navegador,
toque ou PWA instalada. O relato de ambiente deve identificar aparelho,
navegador, build carregado e cache/origem quando relevantes.

Depois de observar o fluxo, o humano registra um arquivo de evidência (relato,
captura ou log) e seu resultado. Exemplo de sintaxe, **não atestado já feito**:

```bash
bash tools/seedctl review record ../SpatialSeed-reviews/M0-candidato.json mobile \
  --result passed --reviewer 'nome do revisor' \
  --environment 'aparelho; sistema; navegador; build observado' \
  --evidence ../SpatialSeed-reviews/relato-mobile.txt \
  --note 'cenário executado e resultado observado'
```

Repetir para as verificações realmente executadas (`desktop` e `lifecycle` na
M0). Falhas usam `--result failed`. Sem execução, o resultado fica `pending`.
O agente só transcreve observações humanas quando o usuário as forneceu, sem
inventar identidade, evidência, aceitação ou ambiente.

```bash
bash tools/seedctl review decide ../SpatialSeed-reviews/M0-candidato.json \
  --decision accept --reviewer 'nome do revisor' --note 'decisão sobre este candidato'
bash tools/seedctl review check ../SpatialSeed-reviews/M0-candidato.json
```

`accept` é recusado enquanto algum item não passou. `revise`/`reject` registram
correção de rota. Repetir verificações remove a decisão anterior; alterar um
arquivo de evidência invalida sua verificação. Um commit, árvore ou contrato de
marco diferente exige registro novo. O rótulo de status não integra o hash do
contrato, permitindo atualizar o plano depois da aceitação sem invalidá-la.
Para M1, informar `--prerequisite ../SpatialSeed-reviews/M0-candidato.json`;
marcos com várias dependências recebem a opção repetida. O verificador exige
aceitação e ancestralidade, e detecta alteração dos arquivos de evidência.

Esses JSONs não autenticam a pessoa nem impedem comandos Git fora da ferramenta.
São trilha verificável de trabalho, não assinatura digital ou fronteira de
segurança. Nunca executar comandos lidos de um relato/Markdown como consequência
de validá-lo. A ferramenta executa apenas seu conjunto fixo de gates. A decisão
humana não é fabricada por um agente e não concede publicação remota.

## Cartão de retomada

Usar este formato curto no relatório da fatia ou na conversa; preencher somente
o que foi observado, sem recontar todo o histórico:

```text
Marco/fatia:
Resultado pretendido:
Base e candidato (commit/árvore/build):
Arquivos e fronteira:
Implementado / testes executados / observação humana:
Regressões ou testes pendentes:
Evidência e decisão humana (ou pendente):
Próxima ação concreta e comando de teste:
Reversão recuperável:
```

O patch de planejamento é uma entrega documental/ferramental. Não muda o build
do runtime, não encerra M0 e não promove automaticamente nenhum marco.


---

## Fonte: `docs/project/WORKFLOW.md`

# Workflow verificável do SpatialSeed

Para o ciclo atual, use [AGENT_WORKFLOW.md](AGENT_WORKFLOW.md): candidato
commitado, evidência por árvore, revisão humana e correção de rota. O roadmap é
gerado de `milestones.json`. Caminhos operacionais abaixo são registros do fluxo
original; derive o checkout real com `bash tools/seedctl context`.

Uma continuação explicitamente pedida sobre patch entregue usa esse commit
confirmado como base, mesmo que ainda não esteja na main. Não trocar pela main
automaticamente nem declarar a base experimental como promovida.

> Documento vivo. Auditado em 25 de julho de 2026 até o marco `0029f1`. Este é o processo canônico
> para colaboração local, patches, testes, autoria e integração.

## Objetivos

O workflow deve simultaneamente:

- preservar a autoria e a propriedade intelectual de Rogério Duarte;
- permitir aprendizado, revisão e execução no Android/Termux;
- manter cada alteração pequena e reversível;
- evitar edição manual extensa no celular;
- impedir que estado presumido substitua evidência do repositório;
- produzir código testado antes de chegar ao `main`;
- registrar assistência técnica sem transferir autoria ao assistente.

## Ambiente autoritativo

```text
Repositório local: ~/SpatialSeed-monorepo
Aplicação local:   https://127.0.0.1:8082/apps/web/
Repositório remoto: https://github.com/livredopodervil/SpatialSeed
Aplicação pública:  https://livredopodervil.github.io/SpatialSeed/apps/web/
```

Cópias em armazenamento compartilhado podem existir para teste ou acesso do
navegador, mas não substituem o repositório Git. Antes de qualquer mudança,
confirme o diretório com `pwd`.

## Regra zero: observar antes de alterar

```bash
cd ~/SpatialSeed-monorepo
pwd
git branch --show-current
git status --short
git log -1 --oneline --decorate
git remote -v
```

Não produza patch sobre um branch, hash ou build presumido. A etiqueta visual de
build deve ser confirmada em `apps/web/build-info.json` e na aplicação
carregada.

Em auditorias grandes, grave a saída num arquivo para evitar busca manual no
terminal:

```bash
git status --short > /tmp/spatialseed-audit.txt
git log --graph --oneline --decorate -40 >> /tmp/spatialseed-audit.txt
git diff --stat >> /tmp/spatialseed-audit.txt
```

## Uma tarefa por vez

Uma etapa normal deve ter:

1. objetivo observável;
2. arquivos em escopo;
3. decisão arquitetural relevante;
4. implementação mínima;
5. testes automáticos;
6. teste visual ou operacional;
7. commit único ou pequena sequência coerente;
8. ponto claro de interrupção para revisão.

Não agrupe correções independentes apenas porque foram descobertas na mesma
sessão.

## Branches

Crie branches a partir do `main` publicado e atualizado:

```bash
git switch main
git pull --ff-only origin main
git switch -c feature/NNNN-descricao-curta
```

Branches de feature são linhas temporárias de desenvolvimento. O histórico
durável é `main` mais tags de marcos realmente validados. Não há problema em
manter branches antigas como registro, mas elas não são fontes concorrentes de
estado atual.

## Formas de entrega de patch

Existem duas formas válidas. Escolha uma e não misture suas responsabilidades.

### 1. Patch de commit com `git format-patch` / `git am`

Use quando a entrega já possui commit, mensagem, autor e trailer revisados.

Aplicação:

```bash
cd ~/SpatialSeed-monorepo
git switch feature/NNNN-descricao-curta
git status --short
git am ~/storage/downloads/0001-descricao.patch
```

Se `git am` falhar:

```bash
git status
git am --show-current-patch=diff
```

Não use `git am --abort` ou outra operação de descarte sem confirmar que não há
trabalho próprio no estado da aplicação. Resolva o conflito conscientemente ou
interrompa e peça um patch corrigido.

### 2. Patch de conteúdo com `git apply`

Use quando o usuário deve criar o commit localmente, como em documentação ou
ajuste pequeno.

```bash
git apply --check ~/storage/downloads/alteracao.patch
git apply ~/storage/downloads/alteracao.patch
git diff --check
git diff
```

Depois o usuário escolhe o conteúdo exato do commit com `git add`.

### Hashes

Um patch de e-mail transporta conteúdo e metadados de autoria, mas o commit
criado por `git am` pode ter hash diferente de um commit temporário usado para
gerá-lo, porque committer, data ou parentesco fazem parte do hash. O hash
canônico é o que foi revisado e publicado no repositório do projeto.

Nas entregas reproduzíveis usadas pelo projeto, registre:

```text
EXPECTED_BASE=<hash completo do pai>
EXPECTED_SHA=<sha256 do arquivo .patch>
EXPECTED_COMMIT=<hash completo após git am>
```

Valide base, árvore limpa e SHA-256 antes da aplicação. Quando o patch foi
congelado com datas iguais, aplique com:

```bash
git am --committer-date-is-author-date arquivo.patch
```

Se a validação falhar, pare e inspecione; não use `--3way`, `--reject` ou edição
manual para forçar um patch que prometia reprodução canônica.

## Autoria

Configuração local esperada:

```bash
git config user.name "Rogerio Duarte"
git config user.email "rd@rogerioduarte.org"
```

Confirme antes do commit:

```bash
git config user.name
git config user.email
```

Mensagens podem registrar assistência num trailer separado:

```text
Assisted-by: OpenAI Codex
```

Exemplo:

```bash
git commit \
  -m "feat(area): describe the change" \
  -m "Assisted-by: OpenAI Codex"
```

O assistente não deve fazer push autônomo. Por padrão ele entrega patch,
explicação, testes e comandos; Rogério aplica, valida, cria ou aceita o commit e
publica.

## Regras de implementação

1. Alterações permanecem dentro do repositório.
2. Arquivos do usuário e mudanças não relacionadas são preservados.
3. `apply_patch` ou patches Git substituem edições textuais frágeis.
4. UI, console e automação reutilizam comandos públicos.
5. Renderer não recebe responsabilidade de domínio.
6. Preview e commit continuam separados.
7. Novas propriedades e geometrias entram pelos registros correspondentes.
8. Um valor hard-coded não duplica manifesto ou query autoritativa.
9. Código de programa não recebe novas capabilities sem decisão e teste.
10. Otimização precisa de linha de base comparável.
11. Ações de UI, atalhos e botões reutilizam o mesmo registro semântico.
12. Layouts e painéis estendem o manifesto existente e as preferências locais.
13. Animação de preview não altera sandbox, histórico ou arquivo.
14. Operações procedurais em grupos declaram se tratam a raiz como unidade ou
    expandem descendentes renderizáveis.

## Validação antes do commit

### Validação estática

```bash
git diff --check
git status --short
python3 tools/audit_architecture.py
python3 tools/audit_web_entrypoints.py
```

Quando arquivos estáticos da PWA mudarem:

```bash
python3 tools/generate_pwa_precache.py
python3 tools/generate_pwa_precache.py --check
```

### Inicialização local

```bash
python tools/no_cache_server.py
```

Abra `https://127.0.0.1:8082/apps/web/` e confirme o build no rodapé. O script
serve o checkout em que está versionado; para trocar de worktree, encerre o
servidor anterior e execute o mesmo comando no novo worktree, sem mudar a porta.

### Teste automático

Abra `/apps/web/?application=diagnostics`. No console:

```text
runtime test all
```

Execute também a suíte diretamente afetada, por exemplo:

```text
runtime test property-contract
runtime test geometry-creation
runtime test spatial-plan-commit
runtime test procedure-catalog
runtime test file-interop
runtime test experiment-contract
runtime test experiment-plugin
runtime test experiment-panel
runtime test ui-actions
runtime test ui-configuration
runtime test animation-runtime
runtime test animation-commands
runtime test animation-tracks
runtime test viewer-animation
```

Não transforme a duração total de `runtime test all` em benchmark de
desempenho: ela varia com dispositivo, aquecimento e composição das suítes.

### Teste visual

Escolha o roteiro conforme o risco. Mudanças editoriais devem verificar, quando
aplicável:

- inicialização sem painel fatal;
- seleção única, múltipla e por área;
- gizmo mundial/local e políticas de pivô;
- mover, girar, escalar, snapping e cancelamento;
- duplicar, repetir, agrupar, desagrupar e excluir;
- undo/redo;
- Inspector em seleção única e múltipla;
- Inspector em lote procedural, com seleção direta e grupos expandidos;
- cor, textura e cor por instância;
- criar cada família geométrica;
- atalhos com viewport focado e com campo textual focado;
- animação por seleção rígida e por objeto;
- pausa, retomada, parada e restauração exata da cena;
- escala uniforme pela alça central `XYZ`;
- salvar, abrir e novo projeto;
- fechar/reabrir PWA e conferir cache;
- recuperar rascunho, exportar cópia e descartar recuperação local;
- abrir um segundo viewer, preservar câmeras/seleções distintas e confirmar a
  propagação ordenada de edições;
- abrir um projeto independente e um arquivo em novas abas, confirmar que ambos
  aparecem no seletor e que um novo viewer entra no destino escolhido sem
  mostrar recuperação indevida;
- criar, selecionar, transformar, ativar e salvar objetos câmera; usar câmeras
  ativas diferentes em viewers distintos e confirmar a câmera padrão ao reabrir;
- mover um objeto câmera pelo gizmo e confirmar atualização contínua no viewer
  que a usa, sem criar itens intermediários de undo;
- iniciar, pausar, retomar e parar animação em abas diferentes, inclusive
  reativando uma aba suspensa;
- console, planos e procedimentos.

Um teste automático verde não invalida uma regressão visual observada.

### Desempenho

Quando a mudança pode alterar custo:

```text
benchmark scene 1000 10 100
benchmark history
benchmark compare
runtime resources
```

Registre build, commit, aparelho, navegador, contagem, amostras e condições. Não
compare apenas números sem o mesmo cenário.

## Commit

Antes de confirmar:

```bash
git diff --check
git diff --stat
git diff
```

Depois de selecionar arquivos:

```bash
git add caminho/do/arquivo
git diff --cached --check
git diff --cached --stat
git diff --cached
```

Mensagens seguem, preferencialmente:

```text
feat(área): capacidade nova
fix(área): correção observável
refactor(área): estrutura sem mudança de comportamento
test(área): cobertura
docs(área): documentação
chore(área): manutenção operacional
```

## Push do branch

```bash
git push origin feature/NNNN-descricao-curta
git ls-remote --heads origin feature/NNNN-descricao-curta
```

Confira o que ainda não está no `main`:

```bash
git fetch origin
git log --oneline origin/main..feature/NNNN-descricao-curta
```

## Integração ao main

Depois dos testes:

```bash
git switch main
git pull --ff-only origin main
git merge --no-ff feature/NNNN-descricao-curta \
  -m "merge: integrate NNNN description" \
  -m "Assisted-by: OpenAI Codex"
git push origin main
```

Verifique:

```bash
git log --graph --oneline --decorate -15
git ls-remote --heads origin main feature/NNNN-descricao-curta
```

Integração pode ser merge explícito ou fast-forward. Use fast-forward quando o
branch parte diretamente do `main` e o objetivo é manter ambos no mesmo commit.
Quando uma promoção substituir uma linha pública importante, preserve antes o
`main` anterior numa branch de backup com nome datado e confirme os três hashes
remotos. Não reescreva o `main`.

## Documentação

Uma feature não está concluída se muda comportamento público sem atualizar:

- README, quando muda a experiência de entrada;
- `AGENTS.md`, `PROJECT_SEED.md` e o contrato para assistentes, quando muda o
  processo ou uma fronteira que futuras LLMs precisam preservar;
- `DECISIONS.md`, quando muda fronteira durável;
- `ROADMAP.md`, quando conclui ou reordena marco;
- documento técnico da feature;
- ajuda do console gerada pelo runtime;
- testes e exemplos correspondentes;
- manifesto PWA, quando arquivos estáticos mudam.
- livro/manual, quando o estado técnico de referência ou a experiência pública
  mudou materialmente.

Não replique contagens de testes ou builds em documentos vivos. Consulte a
fonte executável.

## Reversão

Prefira operações recuperáveis e auditáveis:

- corrigir com novo commit;
- `git revert` para desfazer commit publicado;
- branch de correção a partir do último `main` conhecido;
- restauração explícita de backup somente quando necessário.

Não use `git reset --hard`, `git checkout -- arquivo` ou exclusão recursiva como
atalho sem resolver exatamente o que será perdido.

## Critério de conclusão

Uma etapa termina quando:

- o comportamento solicitado funciona;
- testes automáticos e visuais relevantes passaram;
- não há regressão conhecida escondida;
- desempenho foi medido quando havia risco;
- documentação e ajuda estão coerentes;
- autoria e trailer estão corretos;
- branch foi publicado e, quando autorizado, integrado ao `main`;
- o próximo ponto de retomada está explícito.


---

## Fonte: `docs/project/DECISIONS.md`

# Registro de decisões do SpatialSeed

## D-062 — Plano gerado e revisão humana vinculada ao candidato

**Estado:** mecanismo implementado; aceitação dos marcos pendente.

`milestones.json` contém dependências, fatias, critérios e verificações;
`ROADMAP.md` é gerado desse plano. `PROJECT_SEED.md` é gerado do template
durável. Gates detectam divergência. Descritores do runtime continuam sendo
a autoridade dos contratos executáveis; geração de sua documentação será
consolidada no M1, sem outro registro paralelo de recursos ou comandos.

Revisões ficam fora do checkout, ligadas a commit, árvore, build, contrato do
marco e hashes das evidências. Dependências exigem revisões aceitas em commits
ancestrais. Critérios alterados exigem nova revisão; mudar apenas o rótulo de
status não altera o contrato. Um resultado automático não produz aceitação
humana. Regressões determinam correção de rota e nova evidência.

Isso torna decisões auditáveis, mas não autentica a identidade do revisor nem
substitui permissões do Git. Trabalho local autorizado não exige autorização
repetida; revisão de produto e autorização de publicação são decisões distintas.

## D-061 — Player portátil e adapters substituíveis

**Estado:** proposta de direção para os marcos M1–M8, implementação futura.

Jogos, applets 3D e aplicações sem 3D compartilham contratos de recurso,
propriedade, comando e evento. O player compõe apenas capabilities necessárias;
documento e estado de sessão permanecem separados. O exportador inclui a
clausura de assets, módulos, workers e avisos de licença, sem dependência de
CDN, Termux ou editor em execução.

Bibliotecas externas ficam atrás de adapters e testes de conformidade. Seus
tipos não escapam para documentos persistentes ou contratos públicos. A escolha
exige licença, versão fixada, orçamento medido e alternativa de substituição;
uma biblioteca candidata no plano não é uma dependência já aprovada.

Motivação, limites de código de usuário e incorporação em páginas estão em
[DELIVERY_ARCHITECTURE.md](DELIVERY_ARCHITECTURE.md).

## D-060 — Workspace guiado compõe controles existentes por tarefa

**Estado:** implementada nesta árvore; validação visual em aparelho pendente.

`workspace` estende o manifesto `ui.default.json`. Seções referenciam grupos
do HUD existente; os mesmos elementos conservam handlers, descritores e
comandos. Manifestos antigos continuam no modo livre. Preferências do workspace
usam um campo da chave de barra já existente, sem criar outro sistema de perfis.

O compositor recebe documento, armazenamento e gerenciador de painéis por
injeção. Sua projeção contextual lê somente os snapshots já disponíveis, sem
consultar geometrias, construir a árvore da cena ou inspecionar propriedades.
Detalhes continuam no Inspector, ativado pela visibilidade efetiva. Estado de
layout nunca é comando editorial nem entra no documento.

Em tela estreita, um painel é mostrado por vez e o fechamento notifica seus
consumidores. O layout móvel não persiste sobre as dimensões do desktop. No
desktop, preservam-se painéis simultâneos. O HUD livre conserva suas preferências
e permanece acessível no mesmo manifesto.

> Documento vivo. Auditado em 8 de agosto de 2026 até o marco `0053g`.
> Este arquivo registra decisões duráveis, não detalhes passageiros de build.

## Como ler

Cada decisão possui um identificador estável, estado, decisão, motivação e
consequências. Os estados usados são:

- **vigente:** deve orientar novas mudanças;
- **implementada:** vigente e já representada no código;
- **planejada:** aceita, mas ainda incompleta;
- **superada:** preservada apenas para explicar a evolução.

## D-001 — Estado lógico independente do renderer

**Estado:** implementada.

Objetos, grupos, aparências e seleção não são definidos por `Mesh`,
`InstancedMesh`, `Object3D` ou qualquer backend visual. Three.js é uma projeção
substituível do estado lógico.

**Motivação:** permitir múltiplos viewers, renderização textual, testes sem GPU,
serialização estável e troca futura de backend.

**Consequências:** proxies e objetos auxiliares do renderer são transitórios;
IDs visuais não substituem IDs do mundo; otimizações gráficas não podem mudar a
semântica dos objetos.

## D-002 — Arquitetura orientada a comandos

**Estado:** implementada.

Toda mutação editorial deve existir uma vez na camada pública de comandos. GUI,
Inspector, console, automação e programas chamam essa camada em vez de alterar
o sandbox diretamente.

**Motivação:** uma única fonte de comportamento, reutilização entre superfícies,
histórico coerente e testes sem interação visual.

**Consequências:** uma função disponível apenas na interface é incompleta;
botões não são APIs; queries e eventos permanecem separados dos comandos.

## D-003 — Região, sandbox e viewer são níveis distintos

**Estado:** implementada localmente; distribuição remota planejada.

A região representa o estado publicável; o sandbox contém a edição local e seu
histórico; o viewer mantém somente estado de apresentação.

**Motivação:** impedir que previews, gestos e desfazer local contaminem uma
futura autoridade compartilhada.

**Consequências:** undo/redo não é global; publicar uma proposta deverá ser uma
operação explícita; navegação de câmera nunca altera o mundo.

## D-004 — Preview não é commit

**Estado:** implementada.

Transformações interativas podem produzir previews no renderer, mas somente o
resultado final confirmado gera comando e histórico.

**Motivação:** eficiência visual, atomicidade e ausência de centenas de eventos
persistentes durante um arraste.

**Consequências:** cancelar restaura a projeção sem comando; renderer e editor
devem suportar sessões transacionais.

## D-005 — Geometrias e propriedades entram por registros

**Estado:** implementada.

`GeometryRegistry` e `PropertyRegistry` descrevem famílias, campos, tipos,
limites e normalização. Painéis e console consultam os mesmos descritores.

**Motivação:** acrescentar capacidades sem espalhar condicionais por renderer,
Inspector e gramática textual.

**Consequências:** novos providers precisam de contrato e testes; a UI não deve
codificar listas autoritativas paralelas.

## D-006 — Aparências e assets são normalizados

**Estado:** implementada.

Objetos referenciam `appearanceId`; aparências referenciam materiais, texturas e
transformações de textura. Conteúdo repetido é compartilhado e contado por
referência.

**Motivação:** evitar Base64 e materiais duplicados, reduzir memória e permitir
cache coerente entre objetos e lotes.

**Consequências:** importação valida referências; alterações de aparência
invalidam caches de forma explícita; o formato normalizado não deve voltar a
embutir recursos em cada objeto.

## D-007 — Instanciamento é otimização, não identidade

**Estado:** implementada.

Objetos lógicos continuam individuais mesmo quando são projetados num
`THREE.InstancedMesh`. A chave de lote deriva de geometria e aparência
compatíveis, não da identidade editorial.

**Motivação:** cenas grandes com poucos draw calls sem sacrificar seleção,
propriedades ou histórico por objeto.

**Consequências:** picking resolve `instanceId` para objeto lógico; slots podem
ser reutilizados; cor por instância não deve necessariamente trocar o lote.

## D-008 — Grupos usam transformações locais

**Estado:** implementada para hierarquia editorial.

Filhos mantêm transform local em relação à âncora do grupo. Reparenting,
desagrupamento e commits mundiais convertem matrizes sem deriva visível.

**Motivação:** grupos aninháveis, pivô compartilhado e preservação das relações
internas durante transformações externas.

**Consequências:** o renderer calcula transforms mundiais por projeção; excluir
ou duplicar um grupo opera sobre a subárvore; ciclos e pais ausentes são
rejeitados.

## D-009 — Repetição afim possui semântica matemática explícita

**Estado:** implementada.

A repetição canônica usa uma matriz delta:

```text
M(n+1) = ΔM · M(n)
```

Expressões paramétricas usam AST própria, variáveis autorizadas e convenções
angulares explícitas.

**Motivação:** determinismo, segurança, independência de `eval` e capacidade de
testar precedência, unidades e contratos de índice.

**Consequências:** a linguagem afim não é JavaScript; mudanças de sintaxe exigem
compatibilidade ou migração documentada.

## D-010 — JavaScript vive acima do runtime espacial

**Estado:** implementada.

Programas JavaScript executam em Worker e `Compartment` SES. Não recebem runtime,
sandbox, renderer, DOM, rede ou arquivos. Funções matemáticas, gerador aleatório
determinístico, `print`, snapshot clonado e capacidades espaciais são fornecidos
explicitamente.

**Motivação:** oferecer variáveis, funções, objetos e controle de fluxo sem
entregar autoridade irrestrita sobre a aplicação.

**Consequências:** programas são síncronos e têm timeout, orçamento e fronteira
`structuredClone`; uma falha encerra a sessão do Worker; o isolamento ainda não
equivale a uma auditoria formal de segurança.

## D-011 — Programas produzem planos antes de alterar a cena

**Estado:** implementada.

`spatial.create` emite intenções serializáveis. `plan commit` valida revisão,
capabilities, geometrias, posições, cores e orçamento, simula o reducer e só
então publica uma transação atômica.

**Motivação:** cancelar, falhar ou terminar um programa sem deixar estado
parcial; permitir revisão humana e um único item de undo.

**Consequências:** um plano obsoleto é rejeitado; handles do programa só recebem
IDs reais no commit; `plan discard` não produz efeito.

## D-012 — Catálogos armazenam fonte, não execução

**Estado:** implementada.

Procedimentos são funções nomeadas em um catálogo textual versionado. Importar,
editar ou persistir uma definição nunca executa código. `procedure run` envia a
fonte ao mesmo Worker SES e mantém o ciclo de plano e commit.

**Motivação:** bibliotecas compartilháveis e editáveis sem criar uma via de
autoridade paralela.

**Consequências:** `merge` rejeita conflitos atomicamente; `replace` exige
confirmação na interface; projeto espacial e catálogo são arquivos distintos.

## D-013 — Distribuição web estática sem build obrigatório

**Estado:** implementada.

`apps/web/`, `packages/` e `vendor/` são publicados diretamente. Dependências
necessárias em runtime são vendorizadas; Node/npm não são requisitos para usar
ou desenvolver o cliente atual.

**Motivação:** execução simples no Termux, GitHub Pages transparente e ausência
de artefatos compilados divergentes da fonte.

**Consequências:** caminhos relativos e import maps são parte do contrato de
distribuição; uma origem servida continua necessária; arquivos estáticos novos
devem entrar no manifesto PWA. O fluxo HTTPS local atual é definido por D-047.

## D-014 — PWA guarda o aplicativo, não substitui arquivos de projeto

**Estado:** implementada.

O service worker permite abrir o cliente offline após o primeiro carregamento.
Salvar/Abrir permanece a persistência portátil da cena.

**Motivação:** evitar a falsa promessa de que instalar o PWA protege o trabalho
do usuário.

**Consequências:** recuperação automática local é uma etapa futura; limpeza de
dados do navegador pode remover preferências e catálogos locais; o rodapé deve
mostrar diferenças entre publicação e cache controlador.

## D-015 — Documento e transporte de arquivo são separados

**Estado:** implementada.

`ProjectService` produz e consome documentos; `BrowserProjectFileGateway` decide
entre File System Access API e fallback de seletor/download.

**Motivação:** manter regras de projeto fora do DOM e sobreviver às limitações
do Chrome Android instalado.

**Consequências:** bloqueio de picker nativo desativa essa via durante a sessão;
cancelamento não altera o projeto; **Novo** descarta a referência anterior.

## D-016 — Interface inicial é declarativa

**Estado:** implementada.

Ordem dos controles, menus, painéis, layout da barra, zona de saída do modo cena
e tamanho inicial do gizmo vêm de `apps/web/config/ui.default.json`.

**Motivação:** reorganizar a apresentação sem mover lógica de domínio ou editar
vários módulos.

**Consequências:** preferências locais têm precedência sobre defaults; o
manifesto referencia controles existentes, não comandos internos.

## D-017 — Build possui uma fonte autoritativa explícita

**Estado:** implementada.

Versão, build e canal são carregados de `apps/web/build-info.json`. HTML não
mantém uma etiqueta estática concorrente.

**Motivação:** eliminar diagnósticos contraditórios e caches aparentemente
novos executando módulos antigos.

**Consequências:** imports ainda podem usar query strings de cache, mas o rótulo
humano vem do manifesto; PWA informa também o build do controlador efetivo.

## D-018 — Testes e desempenho são superfícies do runtime

**Estado:** implementada; política comparativa ainda incompleta.

Testes arquiteturais e benchmarks são executáveis pelo console no mesmo cliente
que usa os módulos reais. Benchmarks de cena usam sandbox isolado.

**Motivação:** validar no Android/navegador e acompanhar regressões sem uma
infraestrutura de build obrigatória.

**Consequências:** mudanças estruturais exigem `runtime test all`; alterações de
desempenho precisam registrar dispositivo, build, cenário e distribuição, não
apenas duração total da suíte.

## D-019 — Desenvolvimento por branches e patches auditáveis

**Estado:** vigente.

Cada incremento usa branch `feature/NNNN-*`, commits pequenos, teste antes da
integração e patches aplicáveis no Termux. A autoria é de Rogério Duarte; ajuda
automatizada pode aparecer como `Assisted-by: OpenAI Codex`.

**Motivação:** aprendizado, revisão local, propriedade intelectual e reversão
sem operações destrutivas.

**Consequências:** assistentes não fazem push autônomo; o usuário aplica, testa e
publica; hashes temporários podem diferir após `git am`, e o hash do repositório
publicado torna-se o identificador canônico.

## D-020 — Recuperação local preserva apenas commits editoriais

**Estado:** implementada para checkpoints e comandos no IndexedDB.

A recuperação em IndexedDB grava um checkpoint limpo e a sequência vigente de
comandos confirmados, de forma versionada, postergada e substituída por
transação. Previews nunca são persistidos. A restauração valida e reaplica toda
a sequência antes de substituir o histórico do sandbox. Blobs grandes poderão
migrar para OPFS.

**Motivação:** recuperar acidentes sem confundir cache local com formato
portátil ou salvar estados transitórios.

**Consequências:** cada sandbox possui identidade local persistente; abrir ou
criar projeto inicia outra identidade; checkpoint limpo reabre automaticamente
e rascunho sujo exige continuar, exportar ou descartar. Seleção, câmera, painéis
e animação não entram no registro. Limpar dados do navegador pode removê-lo.

## D-021 — Persistência compacta será retrocompatível

**Estado:** planejada.

O formato atual deve continuar abrindo enquanto novas versões passam a
preservar protótipos, instâncias, hierarquias ou receitas sem expandir toda
estrutura procedural.

**Motivação:** evitar arquivos de megabytes para cenas que podem ser descritas
por poucos parâmetros, sem perder projetos existentes.

## D-022 — Autoridade regional precede a tecnologia de convergência

**Estado:** planejada.

Colaboração distribuída preservará a região como domínio de autoridade. Antes
de escolher CRDT, OT ou protocolo próprio, o projeto definirá um envelope de
operação, causalidade, matriz de conflitos geométricos e política de publicação.

**Motivação:** convergência de estruturas replicadas não garante validade
geométrica, autorização ou intenção correta. Yjs e Automerge são candidatos de
implementação, não partes antecipadas do modelo canônico.

**Consequências:** transporte, merge e autoridade permanecem substituíveis;
provas devem convergir a um hash canônico e incluir conflitos semânticos; detalhes
da biblioteca escolhida não devem vazar para o formato `.spatialseed`.

## D-023 — Isolamento de scripts possui backend substituível

**Estado:** implementada para Worker + SES; avaliação de QuickJS/WASM planejada.

Scripts e futuros plugins dependem de uma fronteira comum de capabilities,
orçamento, interrupção e valores serializáveis. Worker + SES permanece vigente
para programas planejadores. QuickJS/WASM será comparado como backend adicional
para código de terceiros com threat model mais severo.

**Motivação:** a segurança depende da autoridade concedida e de toda a ponte
host–guest, não apenas da VM. Uma troca prematura perderia compatibilidade,
depuração e desempenho sem comprovar redução suficiente de risco.

**Consequências:** nenhum backend recebe DOM, renderer ou sandbox; a escolha
exige corpus comum, benchmark mobile, testes negativos e registro da versão do
executor; SES não será removido por analogia com implementações históricas de
Realms.

## D-024 — Gramáticas procedurais crescem a partir de operadores do domínio

**Estado:** planejada.

O SpatialSeed adotará conceitos de gramáticas de forma — escopo orientado,
`split`, repetição, componentes, extrusão e regras — como operadores próprios
sobre planos e identidades geométricas. Não adotará agora uma linguagem CGA
completa nem acoplará o modelo canônico a uma engine externa.

**Motivação:** os operadores dependem de curvas, perfis e topologia estável. Sua
semântica pode ser testada primeiro pela API espacial e orquestrada pelo runtime
JavaScript antes de justificar uma nova sintaxe.

**Consequências:** receitas devem ser determinísticas, inspecionáveis e
compactas; geração continua passando por plano e commit; gramática textual só
entra depois que os operadores forem independentes da superfície linguística.

As premissas, provas de conceito e custos destas três decisões estão detalhados
em [`STRATEGIC_ARCHITECTURE_REVIEW.md`](STRATEGIC_ARCHITECTURE_REVIEW.md).

## D-025 — Experimentos são definições declarativas que produzem planos

**Estado:** implementada internamente.

Um experimento registra identidade, parâmetros tipados e fonte de programa. O
host gera a interface a partir dos descritores e executa a fonte pelo runtime de
programas. O experimento não fornece DOM, CSS, handlers ou nomes arbitrários de
comandos e não altera a cena durante a geração.

**Motivação:** permitir laboratórios reutilizáveis por painel e console sem
instalar um segundo sistema de plugins nem conceder autoridade visual ao código
do experimento.

**Consequências:** a mesma definição deve produzir o mesmo plano para os mesmos
parâmetros, seed, snapshot e revisão; somente o commit explícito altera o
sandbox; a API ainda é interna e não autoriza JavaScript externo.

## D-026 — Ações de interface possuem identidade semântica

**Estado:** implementada.

Botões e atalhos identificam ações estáveis em `UiActionRegistry`. A ação
encaminha intenção para comandos e serviços existentes; não se torna uma nova
camada de domínio. Layout, menus, painéis e preferências continuam descritos
pelo manifesto e pelos compositores anteriores.

**Motivação:** impedir handlers de teclado paralelos, permitir configuração e
detecção de conflitos e preparar extensões da interface sem duplicar operações.

**Consequências:** campos textuais retêm seu próprio teclado; contextos de
atalho são explícitos; reorganizar a barra não muda a semântica; futuros
editores de atalhos e workspaces devem editar os mesmos identificadores.

## D-027 — Animação de preview é overlay efêmero e restaurável

**Estado:** implementada para transformações e cores.

O runtime temporal captura alvos, compila expressões e projeta matrizes e cores
temporárias sobre o renderer em passo fixo. Pausar conserva o instante; parar
restaura o estado canônico. O overlay não altera sandbox, histórico nem arquivo
`.spatialseed`.

**Motivação:** provar tempo, presets e composição por objeto sem decidir
prematuramente o formato persistente de clips, eventos ou scripts anexados.

**Consequências:** mudanças editoriais invalidam ou restauram a projeção
temporal; materiais não são recriados por quadro; persistência futura exige um
contrato próprio e não pode serializar acidentalmente o cache visual.

## D-028 — Escopo de grupo e lote procedural são explícitos e atômicos

**Estado:** implementada no Inspector e na animação.

Uma operação pode tratar raízes selecionadas como unidades rígidas ou expandir
grupos aninhados em objetos renderizáveis. Expressões de propriedade são
compiladas uma vez, avaliadas e normalizadas para todos os alvos antes de um
único comando.

**Motivação:** seleções hierárquicas têm dois significados legítimos e não podem
ser expandidas silenciosamente. Lotes procedurais precisam da mesma garantia de
atomicidade das edições literais.

**Consequências:** falha em qualquer alvo rejeita o lote inteiro; a ordem de
`i` e `u` é determinística; grupos lógicos não recebem propriedades visuais ao
usar escopo renderizável; animações diferentes por objeto são compostas em
faixas sem transformar o grupo numa lista informal de meshes.

## D-029 — Portal, aplicativo e protótipos são superfícies distintas

**Estado:** implementada para entrada e catálogo.

A raiz publicada é um portal estático de orientação. O editor mantido continua
em `apps/web/`; seu laboratório declarativo continua dentro do runtime; HTMLs
independentes ficam em `apps/experiments/` e são descritos por um manifesto
canônico em `apps/web/experiments/catalog.json`.

**Motivação:** a antiga raiz apresentava um protótipo obsoleto como se fosse a
aplicação atual, enquanto experimentos independentes não tinham entrada comum,
maturidade explícita nem inventário verificável de dependências.

**Consequências:** o portal não implementa edição; o catálogo não torna um
protótipo parte do núcleo; todos os HTMLs históricos precisam estar
catalogados; caminhos permanecem relativos para funcionar sob o prefixo do
GitHub Pages; dependências externas observadas devem ser declaradas e podem ser
rejeitadas por auditoria offline estrita.

## D-030 — Projeção da câmera de navegação pertence ao viewer

**Estado:** implementada para a câmera de navegação.

Posição, quaternion, distância de foco, campo visual, `near` e `far` são
validados e armazenados no `ViewerState`. O alvo é derivado da posição,
orientação e distância de foco; não existe como segunda orientação
autoritativa. `ViewerCameraController` aplica o estado pelo adaptador do
renderer e sincroniza de volta a navegação manual do `OrbitControls`.

**Motivação:** diferentes viewers do mesmo sandbox precisam poder escolher
recorte, navegação e câmera ativa sem produzir comandos editoriais nem
sobrescrever a experiência dos demais.

**Consequências:** `0 < near < far` é uma invariante pública; alterações da
câmera de navegação não entram em undo/redo nem no arquivo; painel e console chamam comandos
`viewer.camera.*`; procedimentos recebem uma capability declarativa que produz
plano revisável. Planos de câmera local não podem misturar mutações espaciais
persistentes na mesma transação. Objetos câmera persistentes são entidades
distintas e não revogam esta fronteira.

## D-031 — Viewers locais coordenam um sandbox por revisão

**Estado:** implementada localmente.

Cada aba conserva apresentação e seleção próprias, mas referencia a mesma
identidade de sandbox. Uma autoridade local serializa `dispatch`, `undo` e
`redo`; réplicas enviam intenções pela revisão observada e recebem snapshots
atômicos por `BroadcastChannel`. A Web Locks API escolhe a autoridade quando
disponível.

**Motivação:** provar múltiplas projeções simultâneas sem transformar renderer,
IndexedDB ou ordem de chegada das mensagens em autoridade do mundo.

**Consequências:** intenção obsoleta é rejeitada e não reavaliada
silenciosamente; somente a autoridade substitui projeto, recuperação ou base
regional; câmera, seleção, hover e painéis nunca entram no snapshot
compartilhado. O protocolo é local e não antecipa CRDT, identidade remota ou
autorização distribuída.

Um diretório transitório anuncia somente sessões vivas da mesma origem e agrupa
viewers por `sandboxId`. A superfície **Projetos / viewers** torna explícito o
destino de um novo viewer e também permite criar ou abrir um projeto
independente em nova aba. Um viewer de entrada aguarda o primeiro snapshot antes
de disputar autoridade ou iniciar recuperação. Ao fechar a autoridade, uma
réplica automática adquire a trava liberada, conserva o snapshot já sincronizado
e adota o diário de recuperação sem restaurar por cima dele um checkpoint
anterior.

## D-032 — Reprodução local compartilha definição e época

**Estado:** implementada para animações efêmeras de objetos.

Uma sessão temporal entre viewers contém alvos concretos, definição declarativa,
`playbackId`, sequência, estado e época absoluta. A autoridade local serializa
início, pausa, retomada e parada; cada viewer compila a definição e projeta seus
próprios quadros.

**Motivação:** transmitir matrizes por quadro aumentaria tráfego, produziria
engasgos e ainda não resolveria abas desaceleradas pelo navegador. Uma época
comum permite que uma aba suspensa ou aberta depois avalie diretamente o
instante vigente.

**Consequências:** a sessão usa protocolo separado do snapshot editorial;
intenções com revisão ou sequência obsoleta são rejeitadas; uma mudança
editorial encerra a reprodução em todas as abas. Definição, tempo e overlay não
entram no documento, histórico, recuperação ou futura persistência de clips.

## D-033 — Objetos câmera persistem; ativação permanece local

**Estado:** implementada para câmera perspectiva.

Um objeto `kind: "camera"` é uma entidade hierárquica do documento, com
transform local, parâmetros de projeção e identidade estável. A cena pode
declarar `defaultCameraId`, mas cada `ViewerState` conserva seu próprio
`activeCameraId`. Ativar uma câmera projeta sua pose mundial no controlador de
navegação; navegar manualmente apenas desfaz o vínculo local.

**Motivação:** múltiplas vistas precisam compartilhar enquadramentos nomeados
sem voltar a tornar Three.js autoritativo nem sincronizar a câmera concreta de
cada aba.

**Consequências:** criar, transformar, capturar, definir projeção e escolher a
câmera padrão são comandos persistentes com undo/redo; ativar e desativar são
ações locais. Helpers de corpo e frustum pertencem ao renderer. O serializer
escreve schema 3 e o leitor continua aceitando schemas 1 e 2. Animação de
câmera permanece fora deste marco e deverá reutilizar o overlay temporal no
`0029g`.

## D-034 — Gestos compartilhados usam preview matricial limitado

**Estado:** implementada localmente.

Uma transformação interativa publica uma sessão efêmera com origem, identidade,
sequência, revisão-base e matrizes mundiais amostradas a até 30 Hz. As demais
abas aplicam essas matrizes somente ao renderer e, quando pertinente, à câmera
ativa local. Soltar o gizmo continua produzindo um único comando persistente.

**Motivação:** ao contrário de uma animação declarativa, um gesto humano não
possui definição e época suficientes para ser recalculado localmente. Esperar o
commit impede direção de câmera em tempo real; persistir cada amostra destrói a
atomicidade do undo.

**Consequências:** preview manual e animação usam canais distintos; nenhuma
amostra entra no documento, histórico, arquivo ou recuperação. Cancelamento,
rejeição, mudança editorial, despedida ou timeout restaura o estado confirmado.
Taxa e diagnóstico pertencem ao transporte; a autoridade editorial continua
exclusivamente na camada de comandos.


## D-035 — Edição topológica usa meia-aresta transitória e commit por descritor

**Estado:** implementada no núcleo 0035a.

A sessão de edição reconstrói, a partir da `BufferGeometry`, um complexo
triangular transitório com meias-arestas, pares opostos, adjacências, contornos
e arestas soltas. Operações de vértices, arestas e faces são funções puras que
recebem um descritor e produzem outro descritor validado. Three.js permanece
responsável apenas por projeção, picking e preview.

**Motivação:** editar diretamente uma `BufferGeometry` cacheada ou um
`InstancedMesh` poderia alterar instâncias compartilhadas e contornar comandos,
histórico e validação. A topologia explícita fornece as relações locais exigidas
por extrusão, divisão, colapso, ponte, seleção conectada e futuras operações de
DCC sem transformar o renderer em autoridade.

**Consequências:** a sessão possui undo/redo próprio com descritor e seleção
completos; o sandbox recebe no máximo um `object.geometry.replace` no commit;
malhas não manifold podem ser bloqueadas; faces persistem trianguladas; arestas
soltas são metadados do descritor. UVs por canto, n-gons persistentes, bevel,
knife e assets compartilhados continuam extensões posteriores sobre o mesmo
contrato.

## D-036 — Referências espaciais são snapshots tipados

**Estado:** implementada inicialmente no build 0037a.

Objetos podem ser resolvidos explicitamente como `PathReference`,
`ProfileReference` ou `PointReference`. A resolução aplica a transformação
mundial da hierarquia, valida a extração solicitada e entrega dados imutáveis à
ferramenta. Tubo, varredura e distribuição consomem essas referências pelos
mesmos comandos usados pelo painel e pelo console.

**Motivação:** aceitar objetos como parâmetros amplia composição geométrica sem
fazer o renderer interpretar relações procedurais nem introduzir dependências
ocultas no documento. Um objeto fechado não deve virar caminho por heurística
ambígua; linha central, contorno e arestas soltas são extrações nomeadas.

**Consequências:** o resultado copia a referência no momento do comando e
permanece independente da origem. A varredura usa frames de transporte paralelo
e persiste uma malha triangular. Referências vinculadas, atualizações
incrementais e detecção de ciclos ficam reservadas a um futuro grafo explícito
de modificadores; não serão simuladas por IDs informais dentro de descritores.

## D-037 — Preferências de ferramenta usam identidade semântica versionada

**Estado:** implementada para continuidade da ferramenta.

Preferências locais de ferramenta são indexadas pelo `toolId` semântico e
persistidas num registro com versão explícita. Uma escrita sem alvo declarado
resolve uma única ferramenta pelo contexto corrente; não existe atualização
implícita de várias ferramentas.

**Motivação:** HUD, workspace, console e futuras fichas contextuais precisam
enxergar o mesmo valor sem que uma opção de posicionamento altere desenho,
transformação ou outra sessão. Testes também não podem herdar preferências reais
do navegador.

**Consequências:** armazenamento é uma dependência injetável nos testes;
migrações leem e preservam registros anteriores; chaves desconhecidas não
viram mutações de documento. Parâmetros, presets e layouts futuros devem
reutilizar um armazenamento versionado por identidade semântica, mas permanecem
separados do estado efêmero da sessão e do arquivo `.spatialseed`.

## D-038 — Parâmetros são schemas locais; desenho confirma uma operação

**Estado:** implementada inicialmente no build 0039d.

Ferramentas parametrizadas são descritas por um registro declarativo e guardam
valores locais normalizados por `toolId`. HUD, workspace e console usam a mesma
resolução: argumentos explícitos prevalecem, argumentos omitidos recuperam a
última configuração e somente uma execução válida é lembrada.

**Motivação:** defaults próprios em cada superfície produziam resultados
diferentes e impediam um painel contextual geral. A identidade e o schema
precisam preceder formulários, presets e futuros previews do Inspector.

**Consequências:** parâmetros não pertencem ao documento nem ao undo; versões
futuras desconhecidas são preservadas; dados legados são apenas lidos durante a
migração. O desenho livre mantém preview local e confirma tubo ou distribuição
hierárquica como um único comando persistente. Outras famílias podem aderir ao
registro sem criar uma nova chave de armazenamento ou um formulário paralelo.

## D-039 — Distribuição desenhada é um pincel progressivo e cacheado

**Estado:** implementada inicialmente no build 0039e.

Ao desenhar uma distribuição, a quantidade não é declarada antes do gesto.
Novas cópias aparecem nos múltiplos do espaçamento acumulado sobre o caminho.
A fonte — seleção hierárquica ou geometria do catálogo — é capturada uma vez,
e o preview conserva os mesmos lotes `InstancedMesh` até confirmar ou cancelar.
Distribuição sobre um caminho já existente continua podendo usar quantidade
explícita.

**Motivação:** reconstruir descritores, geometrias, materiais e meshes a cada
movimento tornava o desenho menos responsivo e confundia a amostragem do dedo
com a distância entre objetos. Um pincel precisa responder ao comprimento já
percorrido, sem exigir que o usuário adivinhe previamente quantos elementos
caberão.

**Consequências:** durante o gesto somente pontos, frames e matrizes novas são
atualizados; a interface recebe um estado leve por quadro; soltar produz um
único comando e um único undo. O renderer já agrupa objetos compatíveis como
instâncias selecionáveis, mas o documento ainda repete descritores nas cópias.
Protótipos persistentes, instâncias leves e copy-on-write permanecem uma
compactação posterior e não devem ser simulados por mutação direta do Three.js.

## D-040 — Variação do pincel usa schema geométrico e programa afim local

**Estado:** implementada inicialmente no build 0039f; semântica global de `u`
e escala positiva superada por D-041 no build 0039g.

O pincel de catálogo guarda o descritor completo normalizado pelo provider. A
orientação possui modos explícitos de preservação, plano e caminho. Variações
por instância reutilizam a AST da linguagem afim e são compostas no frame local
do caminho; não executam JavaScript fornecido pelo usuário.

**Motivação:** escolher apenas o tipo da geometria impedia controlar dimensões,
resolução e parâmetros específicos. Misturar a rotação original da fonte com o
plano de desenho também tornava o resultado ambíguo. Uma linguagem já
normalizada para `i` e `u` permite variações progressivas sem criar outro
avaliador ou materializar cópias no caminho quente.

**Consequências:** mudanças de descritor podem reconstruir o lote de preview,
mas mudanças afins atualizam apenas matrizes no mesmo `InstancedMesh`.
Expressões são compiladas uma vez por configuração e reavaliadas quando
`count`, `u` ou o caminho mudam. A escala permanece uniforme e positiva para
conservar TRS e hierarquias; cisalhamento e escala vetorial exigem uma futura
representação autoritativa capaz de preservá-los sem perda.

## D-041 — Autoria do pincel é causal e entrega um plano de commit preparado

**Estado:** implementada inicialmente no build 0039g.

No pincel desenhado, `u` é a distância acumulada dividida por um comprimento
explícito e não depende da quantidade final. Um plano emitido pelo serviço
conserva o prefixo já aceito e permite reparar apenas uma pequena cauda cuja
orientação pode mudar com a curvatura. Matrizes, cores, transformações de
catálogo e subárvores selecionadas são preparadas incrementalmente durante o
gesto; soltar publica esse mesmo plano em uma transação.

**Motivação:** normalizar `u` por `count` fazia todas as cópias mudarem quando o
traço crescia. Recalcular o layout e materializar todas as cópias somente no
`pointerup` também produzia uma pausa visual. A autoria precisa ser causal: uma
amostra aceita não deve mudar por informação futura, salvo o reparo local
necessário na ponta curva.

**Consequências:** alterações explícitas de parâmetros ainda invalidam o plano
inteiro, pois representam nova intenção. O commit só aceita planos imutáveis
emitidos pelo mesmo `PathToolService` e na mesma revisão da cena. O preview
permanece visível durante a publicação e por dois quadros de handoff. Cor é um
atributo paramétrico instanciável; escala uniforme negativa usa o módulo e
inverte a cor. Parâmetros de provider que alteram topologia continuam comuns ao
lote, porque variantes por cópia exigiriam protótipos ou lotes geométricos
distintos.

## D-042 — Interação passiva usa índices e o handoff exige publicação observável

**Estado:** implementada inicialmente no build 0039g1.

Consultas de ferramenta, seleção e referência resolvem IDs em índices mantidos
pelo sandbox e em metadados incrementais. Um commit interativo coordenado só é
considerado concluído quando os IDs criados são observáveis no sandbox local;
enfileirar uma intenção não autoriza ocultar o preview ou rearmar a ferramenta.

**Motivação:** o primeiro traço persistente avançava a revisão da cena sem
avançar a captura do pincel, fazendo o segundo commit falhar até alguma mudança
de parâmetro recapturar a fonte. Paralelamente, HUD e workspace reconstruíam
descritores e listas DOM de todos os objetos em mudanças de ferramenta. Esses
custos e estados incompletos cresciam com objetos que não participavam da ação.

**Consequências:** uma publicação própria e estritamente aditiva pode rebasear
a revisão do pincel conservando recursos por referência; qualquer mudança
externa ou da fonte força recaptura. Observadores de commit possuem encerramento
explícito em aceitação, rejeição, cancelamento e descarte. O cache de referências
é atualizado antes dos consumidores visuais; painéis consultam os IDs
selecionados e acrescentam apenas novas opções. Criar continua custando o número
de objetos novos e renderizá-los continua sujeito ao renderer, mas selecionar
ferramentas não deve percorrer objetos passivos. A compactação persistente em
protótipo + instâncias leves continua uma decisão posterior.

## D-043 — Gestos de seleção são capturados sem consultar a cena e resolvidos atomicamente

**Estado:** implementada inicialmente no build 0039g2.

Retângulo, pincel, laço e borracha registram somente pontos de tela durante o
movimento. Ao soltar, o renderer resolve o gesto contra um índice espacial de
projeções, reutilizado enquanto revisão da cena, câmera e viewport não mudam. A
resolução retorna IDs ou componentes; somente o comando editorial aplica a
seleção ou exclusão.

**Motivação:** consultar objetos em todo `pointermove` faria o custo de uma
ferramenta crescer com a cena passiva e misturaria preview com mutação. A
borracha também precisa ser reversível como uma intenção única, e não como uma
série de exclusões emitidas ao longo do gesto.

**Consequências:** o caminho quente do movimento depende do número de pontos
coalescidos do gesto, não dos objetos existentes. A primeira consulta após
mudança real de cena ou câmera reconstrói o índice; consultas seguintes visitam
somente células e candidatos atingidos. A borracha em modo objeto publica uma
única `selection.delete` no histórico global. Em edição de malha, ela produz
uma única operação topológica no histórico local da sessão. Seleção continua
sem entrada de undo. O índice usa limites projetados para pincel e borracha e o
centro projetado para a semântica de retângulo e laço.

## D-044 — Visualização, edição e desenho possuem planos independentes

**Estado:** implementada inicialmente no build 0040a.

O viewer mantém três referenciais planares locais e independentes: trava de
visualização, plano de edição e plano de desenho. Cada plano é um frame
ortonormal imutável com origem, eixos X/Y, normal, quaternion e proveniência.
Um plano pode ser derivado da vista, de eixos mundiais, de um objeto, de um
objeto com inclinação e azimute, de uma face ativa, de exatamente três pontos,
de normal+tangente ou de outro plano já capturado.

**Motivação:** usar uma única trava para câmera, transformação e criação fazia
uma mudança de navegação alterar silenciosamente o desenho ou a edição. Planos
por face, objeto inclinado e três pontos também precisam conservar sua
proveniência para serem diagnosticáveis e repetíveis.

**Consequências:** planos são estado local do viewer e não mutação do
documento. Criações 2D capturam o frame no início do gesto, mantêm um único
preview local e publicam uma geometria por comando e uma etapa de undo. Ponto,
segmento, polilinha, retângulo, círculo, arco e polígono reutilizam providers
do registro geométrico. “Editar 2D” entra na edição de vértices e usa o plano
de edição; quando ele não existe, deriva-o do plano de desenho ou do objeto
selecionado. Objetos passivos não participam do movimento do gesto.

## D-045 — Ponteiros são arbitrados por quantidade e medições pertencem ao viewer

**Estado:** implementada inicialmente no build 0040b.

Durante uma ferramenta de desenho, seleção, criação ou transformação, um único
ponteiro pertence à ferramenta. A presença de dois ponteiros de toque transfere
o gesto para `pan + pinch`; três ponteiros orbitam o alvo corrente quando a
órbita não está bloqueada. O rascunho ainda não publicado é cancelado nessa
transição. Régua e transferidor são overlays efêmeros do viewer e usam o plano
de desenho, os eixos permitidos e os mesmos passos de grade e ângulo das
transformações.

**Motivação:** desabilitar `OrbitControls` durante toda ferramenta tornava
navegação e autoria mutuamente exclusivas em telas de toque. Publicar no
primeiro `pointerdown` também criava objetos antes de um segundo dedo poder
declarar a intenção de navegar. Medições, por sua vez, não devem poluir o
documento ou seu histórico enquanto servem apenas como leitura local.

**Consequências:** ferramentas confirmam toques discretos no `pointerup` e não
capturam o primeiro ponteiro de toque para si. O segundo toque cancela apenas o
rascunho local; não publica, não seleciona e não cria undo. Transformações 3D,
desenho 2D, caminhos e medições compartilham `translationSnap`,
`rotationSnapDeg` e restrições de eixo. O reset da câmera restaura o snapshot
inicial mantido pelo controlador do viewer. Medições não são sincronizadas,
salvas nem recuperadas; uma futura cota persistente deverá ser uma entidade
documental distinta.

## D-046 — A modularização usa oito fronteiras e gates monotônicos

**Estado:** planejada; etapa zero, primeira fatia do kernel v2, isolamento do
perfil diagnóstico e primeira família visual canônica implementados até o
incremento 0047g.

O aplicativo mantido convergirá para oito módulos acíclicos: `kernel`,
`document`, `procedural`, `authoring`, `viewer`, `renderer-three`, `interface` e
`platform-web`. O mapa canônico de migração é dado estruturado consumido pela
auditoria; cada componente atual possui um único destino e uma disposição
explícita. A dívida observada no início é registrada por identidade, não apenas
por contagem, e o conjunto aceito só pode diminuir.

**Motivação:** mover arquivos sem uma fronteira verificável poderia apenas
renomear acoplamentos, criar sistemas paralelos ou perder os ganhos de
compacidade e desempenho. Um gate anterior à migração permite provar que cada
fatia remove dependências e não acrescenta outra fonte de verdade.

**Consequências:** novos imports profundos, ciclos, acessos indevidos a DOM ou
Three.js e dependências de diagnóstico no boot falham antes da integração. Os
formatos compactos de famílias, lotes, traços, árvore virtual e cena possuem
limites estruturais reproduzíveis; tempos só são comparados de forma
intercalada na mesma máquina. Uma baseline não autoriza o achado legado que
contém e não pode ser regravada para ocultar regressão. Cada migração substitui
e remove o caminho anterior no mesmo incremento. O registro v2 valida o grafo e
as referências antes da ativação, só publica o conjunto candidato completo e
descarta instâncias em ordem inversa quando qualquer ativação falha. O reducer
regional e o catálogo inicial já são contribuições declaradas; não recebem
stores mutáveis do host durante o boot. Adapters de navegador pertencem à API
pública `platform-web`; o perfil normal não alcança nem precacheia testes,
benchmarks ou auditorias. O perfil diagnóstico os ativa sobre um runtime
candidato pela porta versionada de composição, com descarte inverso em falha.

## D-047 — O teste local da PWA usa origem HTTPS canônica por checkout

**Estado:** implementada no incremento 0047d.

O servidor de desenvolvimento deriva sua raiz do checkout que contém
`tools/no_cache_server.py`, usa HTTPS por padrão e conserva a porta 8082. A CA
local é compartilhada entre worktrees, enquanto o certificado do servidor é
reemitido quando o conjunto detectado de endereços IPv4/IPv6 muda. A API
`platform-web` resolve worker e escopo a partir de uma raiz absoluta da mesma
origem; caminhos recebidos com barras iniciais duplicadas são canonizados.

**Motivação:** o servidor anterior apontava sempre para
`~/SpatialSeed-monorepo`, mesmo quando invocado a partir de outro worktree, e o
uso de portas diferentes impedia que o teste representasse a origem PWA
habitual. Além disso, um caminho `//apps/web/` podia virar o escopo relativo
`//apps/web/`, que o navegador interpretava como o host `apps`.

**Consequências:** apenas um checkout ocupa a porta 8082 de cada vez; trocar a
versão testada significa encerrar o servidor e executar o mesmo comando no
outro checkout. Loopback permanece o padrão; exposição à rede exige
`--network`. Certificados e chaves não entram no repositório. HTTP continua
disponível somente por `--http` para diagnóstico explícito, e não é o fluxo
canônico de validação da PWA.

## D-048 — Capacidades de autoria convergem por uma fachada canônica sem estado paralelo

**Estado:** implementada inicialmente no incremento 0047e.

As fontes atuais de ferramentas são projetadas por adapters explícitos numa
única fachada `authoring.tool.*`. O contrato serializável descreve identidade,
tipo, lifecycle, contextos, parâmetros, apresentação, disponibilidade e
operações. `EditContextController`, `ToolLifecycleController`,
`ToolParameterStore` e os controllers de domínio continuam autoritativos; a
fachada mantém apenas o índice imutável dos descritores e encaminha cada
invocação ao comando existente.

**Motivação:** modos de transformação, gestos contínuos, operações imediatas e
ações expostas apenas pelo console eram chamados igualmente de “ferramenta”,
mas vinham de tabelas e bindings diferentes. Isso escondia mover/girar do
editor de HUD, permitia seções sem itens e apresentava desenho de tubo e
distribuição sob a mesma intenção visual. Reescrever todas as fontes antes de
melhorar a interface criaria uma migração longa e arriscada; copiar seu estado
para um novo catálogo criaria outra fonte de verdade.

**Consequências:** mover, girar e escalar usam IDs canônicos nos contextos de
objeto e malha. `draw.tube` e `draw.array` são intenções e ícones distintos,
embora compartilhem `path.sketch` e suas preferências existentes. Ativar um
modo não significa executar uma transformação; operações documentais continuam
passando pelos comandos próprios. Adapters não consultam HTML nem DOM. Entradas
legadas permanecem somente enquanto alguma superfície ainda depende delas;
cada família visual migrada deve passar a consumir o catálogo e remover, no
mesmo incremento, seus bindings e listas hardcoded. As condições de remoção de
cada adapter estão registradas em
[`AUTHORING_TOOL_CAPABILITIES_0047E.md`](../AUTHORING_TOOL_CAPABILITIES_0047E.md).

## D-049 — Caminhos e perfis são papéis de entrada reutilizáveis

**Estado:** implementada inicialmente no incremento 0047f.

O descritor canônico de ferramenta declara entradas semânticas separadamente
da forma de captura. `path`, `profile`, `selection`, `boundary` e `point` são
papéis; `draw`, seleção, referência e catálogo são fontes possíveis. Uma
capacidade pode assim aceitar caminho ou perfil desenhado sem incorporar outra
cópia do controller de ponteiro.

**Motivação:** o desenho livre já sustentava tubo e distribuição, enquanto
sweep, extrusão e revolução consumiam estruturas geometricamente equivalentes
por outras entradas. Criar um gesto para cada operação duplicaria plano,
suavização, preview, cancelamento e persistência. Em sentido inverso, tratar
qualquer operação escalar como se aceitasse caminho produziria uma promessa
sem correspondente topológico.

**Consequências:** `draw.tube`, `draw.array`, `draw.sweep`, `draw.extrude` e
`draw.revolve` compartilham uma captura, mas possuem parâmetros e apresentação
independentes. O perfil do sweep é resolvido uma vez na ativação; perfis de
extrusão e revolução são projetados no frame do plano. `mesh.inset` continua
escalar e declara somente seleção até existir um operador real de recorte por
contorno. Um futuro inset desenhado deverá consumir `boundary`, validar a
topologia e confirmar uma única transação, sem alias visual para o algoritmo
triangular atual. Consulte
[`DRAWN_AUTHORING_0047F.md`](../DRAWN_AUTHORING_0047F.md).

## D-050 — Esboço semântico é contrato do kernel, não aparência geométrica

**Estado:** implementada inicialmente no incremento 0047g.

Formas planares conservam um `SketchDescriptor` local e imutável com pontos,
primitiva e papéis `point`, `path`, `profile` e `boundary`. O contrato pertence
ao kernel; a geometria renderizada, sua espessura e seu preenchimento não
determinam esses papéis. Operações sobre objetos existentes usam slots
explícitos e IDs `feature.sweep`, `feature.extrude` e `feature.revolve`.

**Motivação:** círculo contornado era renderizado como `ring`, enquanto um
hexágono contornado era renderizado como `tube`; inferir semântica do provider
fazia apenas o primeiro ser encontrado como perfil. `draw.extrude` também
significava desenhar um novo perfil e não podia representar a intenção
“extrudar o perfil selecionado”. Colocar o contrato no registro procedural
criaria dependências proibidas do documento e da autoria para providers.

**Consequências:** estilos diferentes da mesma forma oferecem as mesmas
entradas. Tubos fechados antigos são adaptados conservadoramente pelo contorno
central, sem migração destrutiva. Editar a geometria como malha remove um
esboço que ficou obsoleto. A ferramenta em foco e os vínculos dos slots são
estado local de apresentação; controllers, parâmetros, documento e histórico
continuam autoritativos em suas camadas. As fontes são vetoriais; imagens e
texturas não são interpretadas como perfil. Referências continuam snapshots
até o grafo procedural posterior. Consulte
[`SEMANTIC_SKETCH_INPUTS_0047G.md`](../SEMANTIC_SKETCH_INPUTS_0047G.md).

## D-051 — Substituição de projeto cancela transientes e erro operacional é recuperável

**Estado:** implementada inicialmente no incremento 0047g.

`newProject`, `openText` e recuperação preparam a troca cancelando edição de
mesh, desenhos, posicionamento, medição, alvos e workspace local antes de
substituir a cena. Erros posteriores ao boot são avisos temporários, exceto
quando marcados explicitamente como fatais.

**Motivação:** bloquear `project.new` enquanto a malha estava em edição impedia
o próprio coordenador de encerrar essa sessão; a exceção resultante permanecia
na caixa global e parecia uma falha irrecuperável. Ferramentas transitórias não
devem sobreviver à autoridade documental que lhes servia de base.

**Consequências:** criar outro projeto durante edição descarta a sessão local e
chega a uma cena nova coerente. Salvar ainda exige finalização explícita da
malha. Falta de entrada, validação e indisponibilidade contextual desaparecem
após sucesso, cancelamento ou troca de contexto; somente falha de inicialização
ou integridade marcada como fatal ocupa a caixa persistente.

## D-052 — Estado persistente rápido e checkpoint clonável são fronteiras distintas

**Estado:** implementada no incremento 0053g.

As leituras internas do sandbox podem conservar estruturas persistentes e
proxies para evitar cópias. Fronteiras de checkpoint, projeto, worker ou outra
API que exija clone estruturado recebem uma materialização explícita.
`getBaseState()` é um checkpoint clonável; `getState()` é a projeção rápida e
não promete ser serializável.

**Motivação:** tornar todo acesso profundamente clonável eliminaria parte do
ganho de memória da representação compacta. Permitir que proxies atravessem a
persistência, por outro lado, quebra `structuredClone` e faz a otimização vazar
para consumidores que não conhecem sua representação.

**Consequências:** novos consumidores devem escolher a fronteira pela semântica,
não por conveniência. Serialização usa `getBaseState()` ou
`materializeState()`; algoritmos internos podem usar `getState()`. Testes de
checkpoint verificam clone estruturado, enquanto testes de hot path não devem
exigir cópia profunda.

## D-053 — Edição canônica rebaseia animação relativa

**Estado:** implementada no incremento 0053g.

Mover, girar ou escalar uma ocorrência durante playback altera sua base
canônica e rebaseia a camada temporal relativa; não encerra automaticamente a
animação. A exclusão encerra apenas as instâncias afetadas e a substituição
integral do documento encerra todos os transientes.

**Motivação:** a política anterior tratava qualquer mudança de cena como
invalidação terminal. Isso tornava edição e animação mutuamente exclusivas e,
quando o pivô mudava, deixava o overlay preso à base capturada.

**Consequências:** runtime e renderer precisam compartilhar a mesma fonte de
tempo e o pivô canônico atual. Novos tipos de edição devem declarar se são
rebaseáveis, removem ocorrências ou substituem a cena; não podem cair numa
regra genérica de parada.

## D-054 — Alcance estático orienta triagem, não exclusão

**Estado:** implementada inicialmente no incremento 0053g.

O manifest de alcance separa JavaScript de produção, diagnóstico e arquivos
ausentes das raízes mantidas. A terceira classe é uma fila de revisão e não uma
autorização para apagar, arquivar ou omitir automaticamente arquivos de um
módulo autônomo.

**Motivação:** imports calculados, registries, workers e assets não JavaScript
podem manter dependências invisíveis a uma travessia estática de imports.
Confundir ausência no grafo com código morto transforma uma otimização de
empacotamento em perda silenciosa de capacidade ou compatibilidade.

**Consequências:** uma extração parte de allowlist, inclui revisão de recursos e
validação no navegador, preserva schemas/migrações e repete os gates na closure
derivada. O manifest é regenerado e verificado, mas remoções continuam sendo
decisões explícitas.

## D-055 — Objetos resolvidos localmente compõem caches por precedência recursiva

**Estado:** implementada no incremento 0053k.

Documento, definições e instâncias permanecem canônicos. Projeção, animação e
preview são camadas derivadas ordenadas de uma única hierarquia local. Uma
camada armazena apenas suas substituições; ausências recuperam a matriz local e
os descritores da camada imediatamente inferior e os recompõem sob o pai
efetivo. Camadas em fase de commit sobrevivem à notificação síncrona do Sandbox
até a projeção canônica avançar, impedindo o quadro intermediário antigo.

**Motivação:** caches independentes no `HierarchyIndex`,
`ReplicaRenderIndex`, overlays e proxies podiam representar épocas diferentes.
Grupos aninhados também perdiam overrides por caminho durante nova compactação.

**Consequências:** overrides internos são prefixados ao reagrupar; a edição de
malha transfere posse visual de todos os recursos do objeto antes do primeiro
quadro. Novas camadas efêmeras devem declarar prioridade,
revisão-base e fase e não podem escrever diretamente no estado persistente.

Consulte [`CANONICAL_REGRESSIONS_0053K.md`](../CANONICAL_REGRESSIONS_0053K.md).

## D-056 — Contexto editorial preserva intenção e preview local é hierárquico

**Estado:** implementada no incremento 0053l.

Entradas em edição de componentes e duplicações preservam a última ferramenta
de transformação. A prévia local registra somente raízes canônicas e resolve
recursivamente a subárvore na mesma hierarquia derivada usada por animação e
preview compartilhado. O pivô padrão é o centro dos limites da seleção;
políticas de âncora ou pivô diferentes exigem escolha explícita.

**Motivação:** forçar `translate` durante transições fazia o primeiro gesto
depender de uma troca manual de ferramenta. Atualizar proxies achatados durante
o gesto separava a prévia local do contrato recursivo já usado no commit e
falhava em grupos contendo grupos.

**Consequências:** seleção de componentes é republicada depois da ativação do
gizmo; cancelar e confirmar previews reaplica apenas a subárvore afetada;
âncoras referenciadas consultam a matriz efetiva do alvo. A política não inclui
um esqueleto cinemático: juntas, ciclos e avaliação temporal continuam sendo um
incremento separado.

Consulte [`MAIN_CONSOLIDATION_0053L.md`](../MAIN_CONSOLIDATION_0053L.md).

## D-057 — Simulação jogável é estado efêmero do viewer

**Estado:** implementada inicialmente no incremento 0054a.

Posição física, velocidade, entrada, estado de locomoção e câmera de
acompanhamento pertencem a uma sessão local e substituível do viewer. O runtime
usa passo fixo, lê uma fotografia de colisão derivada da projeção e escreve
somente numa camada visual de animação; nenhum quadro entra no documento,
sandbox, recuperação ou histórico.

**Motivação:** gravar o movimento contínuo como comandos editoriais criaria
undo por quadro, misturaria autoria e execução e acoplaria o formato persistente
a uma primeira implementação simplificada de física. A camada de viewer já
possui relógio, demanda de frame, câmera local e overlays restauráveis.

**Consequências:** iniciar o jogo exige um objeto renderizável, oculta a
apresentação de autoria e captura a câmera; parar restaura ambos. Alterar o
personagem ou substituir a cena encerra a sessão, enquanto mudanças em outros
objetos renovam os colisores depois da projeção. Persistência de gameplay,
corpos dinâmicos, rigs e clips precisam de contratos próprios e não podem
converter silenciosamente esse estado transitório em documento.

Consulte [`GAME_MODE_0054A.md`](../GAME_MODE_0054A.md).

## D-058 — Comportamento persistente é dado portátil que referencia comandos autorizados

**Estado:** implementada inicialmente no incremento 0054mx.

Uma ligação de interação registra identidade, evento, proprietário, estado de
ativação e ações serializáveis. A ação `command` referencia uma operação pública
que se declarou apta a participar do catálogo; evento, Inspector, Console e
runtime não recebem autoridade para contornar essa declaração. Fontes de
sistema, documento e sessão são compostas no runtime sem se apagarem.

**Motivação:** applets, jogos pequenos e objetos reutilizáveis precisam reagir
sem exigir edição de módulos do bootstrap. Guardar funções, snippets ou callbacks
do DOM dentro de objetos tornaria persistência, segurança, undo, exportação e
execução fora do editor dependentes da implementação web atual.

**Consequências:** `scene.interactions` participa do projeto e do histórico;
parâmetros aceitos são dados JSON portáteis; `$self` é resolvido somente ao
executar; comandos são autorizados no catálogo e novamente no despacho; ciclos
imediatos do mesmo binding são interrompidos. Novos gatilhos, bindings de
propriedades, prefabs e exportadores devem reutilizar o contrato ou declarar uma
nova fronteira, nunca armazenar closures, elementos DOM ou referências Three.js
como comportamento canônico. Termux e Linux podem hospedar ferramentas de
desenvolvimento, mas não integram o contrato de execução distribuível.

## D-059 — Colisor animado é corpo cinemático efêmero identificado pelo proprietário

**Estado:** implementada inicialmente no incremento 0054my.

Um objeto cuja pose efetiva vem do runtime temporal conserva seus colisores no
mundo do jogo. A projeção publica uma fotografia numérica revisionada por
`ownerId`; o `GameRuntime` substitui somente os proprietários cinemáticos ativos
e aplica ao personagem apoiado o delta afim entre a pose anterior e a seguinte
antes do passo fixo. A plataforma pode traduzir e girar horizontalmente, mas não
transfere sua mudança para a velocidade de locomoção do personagem.

**Motivação:** reconstruir toda a cena a cada frame desperdiçaria a projeção
incremental, enquanto gravar matrizes animadas no documento criaria comandos e
undo por frame. Ignorar a animação no mundo físico faria plataformas atravessarem
o personagem ou deixaria o apoio para trás.

**Consequências:** o renderer continua sem autoridade física: ele fornece
formas numéricas derivadas da pose que já projeta; o solver decide apoio e
resposta; nenhum frame entra no sandbox, recuperação ou arquivo. Alterar o
conjunto de proprietários ativos pode reconstruir a base estática uma vez;
revisões iguais encerram a leitura sem reprojetar colisores. Corpos empurráveis,
impulsos, massa e constraints exigem um backend dinâmico separado. Gatilhos e
coletáveis podem reutilizar identidade e contatos, mas precisam de papéis de
colisão e eventos `enter/stay/exit` próprios.

Consulte [`KINEMATIC_PLATFORMS_0054MY.md`](../KINEMATIC_PLATFORMS_0054MY.md).

## Decisões superadas ou rejeitadas

- **Build hard-coded no HTML:** superado por `build-info.json`.
- **Lógica própria no Inspector ou no console:** rejeitada em favor dos mesmos
  comandos e registros.
- **Aplicação mantida na raiz do repositório:** superada; a raiz é portal e a
  aplicação atual é `apps/web/`.
- **PWA como persistência automática da cena:** rejeitada; offline e documento
  de projeto são responsabilidades diferentes.
- **Grupo como seleção persistida sem transform local:** superada pela hierarquia
  de entidades com âncora.
- **JavaScript com acesso direto ao runtime:** rejeitada; programas planejam por
  capacidades restritas.
- **CRDT como substituto automático da autoridade regional:** rejeitada;
  convergência e autoridade são responsabilidades distintas.
- **QuickJS/WASM como troca imediata e obrigatória de SES:** rejeitada; será um
  backend candidato condicionado a threat model e benchmark.
- **Compatibilidade integral com CGA antes de topologia e operadores próprios:**
  rejeitada no horizonte próximo.

## Processo para novas decisões

Uma decisão deve entrar aqui quando alterar uma fronteira durável: autoridade,
formato, API, semântica, segurança, persistência, distribuição ou workflow. Uma
mudança de botão, cor ou número de build não é uma decisão arquitetural.

Ao registrar:

1. atribua novo identificador;
2. declare estado e motivação;
3. descreva consequências e incompatibilidades;
4. aponte testes ou especificações relacionados;
5. marque explicitamente a decisão anterior como superada, sem apagar o
   histórico.


---

## Fonte: `examples/procedures/consultorio-p4b2.ss`

```javascript
program const sala = spatial.room({name:"Consultório",size:[6,3,5],door:{width:1.1,height:2.2}});
spatial.create("box",{parent:sala,name:"Mesa",size:[1.4,.08,.7],position:[0,.75,-1],color:"#926e52",collisionMode:"solid",semantic:{role:"table",tags:["clinical","furniture"]}});
for (const x of [-.6,.6]) for (const z of [-1.28,-.72]) spatial.create("box",{parent:sala,name:"Pé da mesa",size:[.08,.71,.08],position:[x,.355,z],color:"#926e52",collisionMode:"solid",semantic:{role:"table-leg",tags:["furniture"]}});
spatial.create("box",{parent:sala,name:"Assento",size:[.48,.45,.48],position:[0,.225,.4],color:"#497990",collisionMode:"solid",semantic:{role:"seat",tags:["patient","furniture"]}});
```


---

## Fonte: `examples/procedures/ubs-p4b3.ss`

```javascript
program
// P4B3: composition of an environment, not a playable stage yet.
const ubs = spatial.domain({name:"UBS",bounds:{min:[-10,0,-8],max:[10,4,8]},position:[10,0,0],rotation:[0,0.3826834323650898,0,0.9238795325112867],scale:[1.2,1,1.2]});
const sala = spatial.room({parent:ubs,name:"Consultório",position:[-4,0,0],size:[6,3,5],door:{width:1.1,height:2.2}});
const espera = spatial.room({parent:ubs,name:"Espera",position:[3.5,0,0],size:[6,3,5],door:{width:1.4,height:2.2},wallColor:"#d5ceb9"});
spatial.create("box",{parent:sala,name:"Mesa",size:[1.4,.08,.7],position:[0,.75,-1],color:"#926e52",collisionMode:"solid",semantic:{role:"table",tags:["clinical","furniture"]}});
for(const x of [-.6,.6]) for(const z of [-1.28,-.72]) spatial.create("box",{parent:sala,name:"Pé da mesa",size:[.08,.71,.08],position:[x,.355,z],color:"#926e52",collisionMode:"solid",semantic:{role:"table-leg",tags:["furniture"]}});
for(const x of [-1.8,0,1.8]) spatial.create("box",{parent:espera,name:"Assento",size:[.5,.45,.5],position:[x,.225,-1.5],color:"#497990",collisionMode:"solid",semantic:{role:"seat",tags:["waiting","furniture"]}});
spatial.create("box",{name:"Marcador externo",size:[.25,.25,.25],position:[-10,.125,-10],color:"#cc6633",collisionMode:"none",semantic:{role:"marker",tags:["demo"]}});
```


---

## Fonte: `examples/procedures/bosque-p2.ss`

```javascript
program
const options = {seed:42,trees:18,rocks:12,reeds:28,maps:true};
const {seed=42, trees=18, rocks=12, reeds=28, maps=true} = options;
randomSeed(seed);
const make = (type,name,color,position,geometry,materialMaps=[]) =>
  spatial.create(type,{name,color,position,geometry,...(maps && materialMaps.length ? {materialMaps} : {})});
const texture = (slot,family,output,repeat,extra={},factors={}) => ({slot,descriptor:{procedural:{family,output,resolution:256,seed:7,...extra},repeat},factors});
// Relevo: uma depressao central, colinas suaves e UVs.
const height = (x,z) => {
  const r=hypot(x/8,z/6);
  return 0.75-1.65*exp(-(r**4))+0.65*sin(x/8)*cos(z/7)+0.28*cos(z/3+x/5);
};
const n=32, L=20, positions=[], uvs=[], indices=[];
for(let j=0;j<=n;j++) for(let i=0;i<=n;i++){
  const x=-L+2*L*i/n,z=-L+2*L*j/n;
  positions.push([x,height(x,z),z]); uvs.push([i/n,j/n]);
  if(i<n && j<n){const a=j*(n+1)+i,b=a+n+1; indices.push(a,b,a+1,a+1,b,b+1);}
}
make('buffer','Bosque / terreno','#ffffff',[0,0,0],{positions,uvs,indices},[
  texture('base','noise','color',[8,8],{colorA:'#48623b',colorB:'#81965a',frequency:6}),
  texture('normal','noise','normal',[12,12],{frequency:8,strength:1},{normalScale:[.35,.35],materialRoughness:.95})
]);
// A agua e um disco horizontal; o terreno oculta a borda.
const water=[ [0,0,0] ], wi=[];
for(let k=0;k<64;k++){const a=tau*k/64;water.push([9.5*cos(a),0,7.5*sin(a)]);wi.push(0,1+(k+1)%64,1+k);}
make('buffer','Bosque / lago','#347e92',[0,.12,0],{positions:water,indices:wi,uvs:water.map(p=>[.5+p[0]/19,.5+p[2]/15])},[
  texture('normal','noise','normal',[4,4],{frequency:10,strength:.4},{normalScale:[.2,.2],materialRoughness:.18})
]);
const occupied=[];
const point = (gap) => {
  for(let attempt=0;attempt<180;attempt++){
    const x=random(-18,18), z=random(-18,18), y=height(x,z);
    if(y>.45 && hypot(x/8,z/6)>1.18 && occupied.every(p=>hypot(p[0]-x,p[1]-z)>gap)){
      occupied.push([x,z]);return [x,y,z];
    }
  }
  return null;
};
let nt=0,nr=0,ng=0;
for(let i=0;i<max(0,min(40,floor(trees)));i++){
  const p=point(2.8); if(!p) break;
  const [x,y,z]=p,s=random(.8,1.35), id='Bosque / pinheiro '+(i+1);
  make('cylinder',id+' / tronco','#77513b',[x,y+.9*s,z],{radiusTop:.15*s,radiusBottom:.23*s,height:1.8*s,radialSegments:8},[texture('bump','wood','height',[2,3],{frequency:9},{bumpScale:.035})]);
  make('cone',id+' / copa inferior','#28553c',[x,y+2.2*s,z],{radius:1.05*s,height:2.6*s,radialSegments:9});
  make('cone',id+' / copa superior','#3b7149',[x,y+3.35*s,z],{radius:.78*s,height:2.5*s,radialSegments:9}); nt++;
}
for(let i=0;i<max(0,min(30,floor(rocks)));i++){
  const p=point(.9);if(!p)break;const [x,y,z]=p,r=random(.32,.75);
  make('icosahedron','Bosque / rocha '+(i+1),'#8a8d7e',[x,y+.35*r,z],{radius:r,detail:0},[texture('normal','stone','normal',[2,2],{frequency:6},{normalScale:[.6,.6],materialRoughness:.9})]);nr++;
}
for(let i=0;i<max(0,min(60,floor(reeds)));i++){
  const a=random(0,tau),r=random(1.08,1.25),x=8*r*cos(a),z=6*r*sin(a),y=height(x,z);
  if(y<.22 || y>1.3)continue;const h=random(.32,.75);
  make('cone','Bosque / vegetacao marginal '+(i+1),'#a0a759',[x,y+h/2,z],{radius:.08,height:h,radialSegments:5});ng++;
}
return {seed,arvores:nt,rochas:nr,vegetacaoMarginal:ng,objetos:2+3*nt+nr+ng};
```


---

## Fonte: `examples/procedures/prado-p3.ss`

```javascript
procedure define natureza.prado ({ids,seed=42,density=8,limit=600}) => spatial.scatter({targetIds:ids,rule:{mode:"cards",seed,density,limit,topOnly:true,cell:4,near:12,far:40,expressions:{length:"0.12+0.18*r",width:"0.035+0.02*r",bend:"0.12*sin(2*t+x+z)",rotateY:"360*r",red:"0.12+0.1*r",green:"0.35+0.3*r",blue:"0.08"}}})
```


---

## Fonte: `examples/systems/population.ss`

```javascript
program
const get=k=>["get",k];
const delta=["mul",["mul",get("r"),get("n")],["sub",1,["div",get("n"),get("K")]]];
system.define({version:"spatialseed.system/1",id:"population",timeUnit:"step",
 entities:[{id:"population",state:{n:10,r:0.05,K:100}}],
 derived:[{entity:"population",field:"fraction",expr:["div",get("n"),get("K")]}],
 operators:[{id:"growth",entity:"population",set:{n:["add",get("n"),delta]}}],
 events:[{id:"population.reset",entity:"population",rules:[{set:{n:10}}]}]});
```


---

## Fonte: `examples/systems/population-scenario.json`

```json
[{"steps":50}]
```


---

## Fonte: `examples/systems/queue.ss`

```javascript
program
system.define({version:"spatialseed.system/1",id:"queue",timeUnit:"minute",
 entities:[{id:"queue",state:{waiting:0,served:0}},{id:"worker",kind:"character",state:{available:true}}],
 relations:[{from:"worker",to:"queue",type:"serves"}],
 operators:[{id:"service",entity:"queue",when:["and",["get","worker.available"],["gt",["get","waiting"],0]],set:{waiting:["sub",["get","waiting"],1],served:["add",["get","served"],1]}}],
 events:[{id:"queue.arrive",entity:"queue",rules:[{set:{waiting:["add",["get","waiting"],1]}}]},{id:"worker.pause",entity:"worker",rules:[{set:{available:false}}]},{id:"worker.resume",entity:"worker",rules:[{set:{available:true}}]}]});
```


---

## Fonte: `examples/systems/diabetes-pbl.ss`

```javascript
program
// Educational model migrated from Gamebras 82299540e861; source provenance in docs.
// snapshot.caseId selects one of the eight original cases; default hypo.
const clinical = {"cases":[{"id":"dm2","name":"Dona Rosa · sede e cansaço","story":"62 anos. Sede, noctúria e cansaço há três semanas. Chega caminhando.","actions":["history","exam","measure","a1c","renal","social","dx_dm2","dx_crisis","renalPlan","shared","close_dm2"],"state":{"g":280,"k":0.1,"ph":7.4,"bicarbonate":24,"water":0.2,"kind":"dm2","insulin":0,"absorption":0,"rate":0.04,"ketoneRate":0,"waterRate":0,"sodium":140,"potassium":4.2,"volumeSupport":0,"swallow":true,"rescue":false,"lastRescue":-100,"diagnosis":"","shared":false,"renalPlan":false,"nutrition":false,"insulinPlan":false,"protectedFoot":false,"infection":0,"thirdParty":false,"meal":false,"examined":false,"documentedLow":false}},{"id":"hypo","name":"Paulo · tremor após o almoço omitido","story":"45 anos. Está suando e tremendo, mas responde com clareza.","actions":["history","exam","measure","dx_hypo","dx_anxiety","carbs","parenteral","meal","wait","refer","plan"],"state":{"g":48,"k":0.1,"ph":7.4,"bicarbonate":24,"water":0,"kind":"hypo","insulin":0,"absorption":0,"rate":-0.025,"ketoneRate":0,"waterRate":0,"sodium":140,"potassium":4.2,"volumeSupport":0,"swallow":true,"rescue":false,"lastRescue":-100,"diagnosis":"","shared":false,"renalPlan":false,"nutrition":false,"insulinPlan":false,"protectedFoot":false,"infection":0,"thirdParty":false,"meal":false,"examined":false,"documentedLow":false}},{"id":"dka","name":"Marina · vômitos e respiração profunda","story":"24 anos. Dor abdominal, vômitos e respiração ampla; a acompanhante relata piora desde ontem.","actions":["history","exam","measure","ketones","gas","electro","dx_dka","dx_gastro","support","carbs","water","insulin","wait","refer","plan"],"state":{"g":390,"k":4.5,"ph":7.22,"bicarbonate":12,"water":2.4,"kind":"dka","insulin":0,"absorption":0,"rate":0.4,"ketoneRate":0.009,"waterRate":0.009,"sodium":136,"potassium":3.2,"volumeSupport":0,"swallow":false,"rescue":false,"lastRescue":-100,"diagnosis":"","shared":false,"renalPlan":false,"nutrition":false,"insulinPlan":false,"protectedFoot":false,"infection":0,"thirdParty":false,"meal":false,"examined":false,"documentedLow":false}},{"id":"edka","name":"Joana · náuseas após procedimento","story":"51 anos. Náusea, dor abdominal e mal-estar após jejum perioperatório.","actions":["history","exam","measure","ketones","gas","electro","dx_edka","dx_starve","support","hold_sglt2","wait","refer","plan"],"state":{"g":176,"k":4.1,"ph":7.24,"bicarbonate":13.4,"water":1.6,"kind":"edka","insulin":0,"absorption":0,"rate":0.06,"ketoneRate":0.013,"waterRate":0.007,"sodium":137,"potassium":4.1,"volumeSupport":0,"swallow":false,"rescue":false,"lastRescue":-100,"diagnosis":"","shared":false,"renalPlan":false,"nutrition":false,"insulinPlan":false,"protectedFoot":false,"infection":0,"thirdParty":false,"meal":false,"examined":false,"documentedLow":false}},{"id":"hhs","name":"Augusto · confusão e desidratação","story":"76 anos. Confusão de início gradual, febre e redução da ingestão de água.","actions":["history","exam","measure","electro","osm","ketones","gas","trigger","dx_hhs","dx_sepsis","support","wait","refer","plan"],"state":{"g":677,"k":0.8,"ph":7.37,"bicarbonate":22,"water":4.1,"kind":"hhs","insulin":0,"absorption":0,"rate":0.67,"ketoneRate":0,"waterRate":0.014,"sodium":151,"potassium":4.3,"volumeSupport":0,"swallow":false,"rescue":false,"lastRescue":-100,"diagnosis":"","shared":false,"renalPlan":false,"nutrition":false,"insulinPlan":false,"protectedFoot":false,"infection":0,"thirdParty":false,"meal":false,"examined":false,"documentedLow":false}},{"id":"recurrent","name":"Celina · sonolência e quedas","story":"81 anos. Trazida pela vizinha após nova queda e dificuldade de responder.","actions":["history","exam","measure","meal_note","dx_recurrent","dx_stroke","carbs","parenteral","wait","refer","discharge_recurrent"],"state":{"g":42,"k":0.1,"ph":7.4,"bicarbonate":24,"water":0,"kind":"recurrent","insulin":0,"absorption":0,"rate":-0.24,"ketoneRate":0,"waterRate":0,"sodium":140,"potassium":4.2,"volumeSupport":0,"swallow":false,"rescue":false,"lastRescue":-100,"diagnosis":"","shared":false,"renalPlan":false,"nutrition":false,"insulinPlan":false,"protectedFoot":false,"infection":0,"thirdParty":false,"meal":false,"examined":false,"documentedLow":false}},{"id":"gest","name":"Beatriz · exame do pré-natal","story":"32 anos, 26 semanas de gestação. Sem sintomas e com um exame recente em mãos.","actions":["history","exam","preg_test","dx_gest","dx_overt","nutrition","preg_monitor","insulinPlan","close_gest"],"state":{"g":106,"k":0.1,"ph":7.4,"bicarbonate":24,"water":0,"kind":"gest","insulin":0,"absorption":0,"rate":0.01,"ketoneRate":0,"waterRate":0,"sodium":140,"potassium":4.2,"volumeSupport":0,"swallow":true,"rescue":false,"lastRescue":-100,"diagnosis":"","shared":false,"renalPlan":false,"nutrition":false,"insulinPlan":false,"protectedFoot":false,"infection":0,"thirdParty":false,"meal":false,"examined":false,"documentedLow":false}},{"id":"foot","name":"Davi · ferida plantar","story":"64 anos. Ferida plantar há dez dias, com piora do inchaço e drenagem.","actions":["history","exam","measure","foot_img","dx_foot","dx_charcot","protect_foot","wait","refer","close_foot"],"state":{"g":238,"k":0.1,"ph":7.4,"bicarbonate":24,"water":0,"kind":"foot","insulin":0,"absorption":0,"rate":0.12,"ketoneRate":0,"waterRate":0,"sodium":140,"potassium":4.2,"volumeSupport":0,"swallow":true,"rescue":false,"lastRescue":-100,"diagnosis":"","shared":false,"renalPlan":false,"nutrition":false,"insulinPlan":false,"protectedFoot":false,"infection":2,"thirdParty":false,"meal":false,"examined":false,"documentedLow":false}}],"evolution":{"g":["max",20,["min",1000,["sub",["add",["add",["get","g"],["get","rate"]],["mul",["get","absorption"],0.04]],["add",["mul",["get","insulin"],0.027],["mul",["get","volumeSupport"],0.008]]]]],"absorption":["mul",["get","absorption"],0.96],"insulin":["mul",["get","insulin"],0.995],"volumeSupport":["mul",["get","volumeSupport"],0.978],"k":["max",0,["min",9,["sub",["add",["get","k"],["get","ketoneRate"]],["mul",["get","insulin"],5.5e-05]]]],"bicarbonate":["max",6,["min",32,["sub",["get","bicarbonate"],["mul",["get","ketoneRate"],1.45]]]],"ph":["max",6.92,["min",7.47,["add",7.4,["mul",["sub",["get","bicarbonate"],24],0.015]]]],"water":["max",0,["min",7,["sub",["add",["get","water"],["get","waterRate"]],["mul",["get","volumeSupport"],0.0009]]]],"sodium":["max",130,["min",160,["add",["get","sodium"],["mul",["get","waterRate"],0.18]]]],"potassium":["max",2,["min",6,["sub",["get","potassium"],["mul",["get","insulin"],0.00025]]]],"infection":["max",0,["min",5,["add",["get","infection"],["mul",["get","infection"],0.0007]]]]},"actions":{"measure":{"minutes":1,"rules":[{"when":true,"message":"Glicemia registrada. Compare com sintomas, horário e intervenções.","points":0,"classification":"neutral","observe":{"g":{"value":["round",["get","g"]],"at":["get","elapsed"]}},"set":{"documentedLow":["or",["get","documentedLow"],["lt",["get","g"],70]]}}]},"ketones":{"minutes":2,"rules":[{"when":true,"message":"β-hidroxibutirato registrado. Correlacione com a gasometria.","points":1,"classification":"appropriate","observe":{"k":{"value":["mul",["round",["mul",["get","k"],100]],0.01],"at":["get","elapsed"]}}}]},"gas":{"minutes":3,"rules":[{"when":true,"message":"Gasometria disponível. Interprete pH e bicarbonato em conjunto.","points":1,"classification":"appropriate","observe":{"gas":{"ph":["mul",["round",["mul",["get","ph"],100]],0.01],"bicarbonate":["mul",["round",["mul",["get","bicarbonate"],10]],0.1],"at":["get","elapsed"]}}}]},"electro":{"minutes":3,"rules":[{"when":true,"message":"Observe o risco de queda do potássio ao administrar insulina.","points":1,"classification":"appropriate","observe":{"electro":{"sodium":["mul",["round",["mul",["get","sodium"],10]],0.1],"potassium":["mul",["round",["mul",["get","potassium"],100]],0.01],"plasma":["round",["get","g"]],"at":["get","elapsed"]}}}]},"osm":{"minutes":1,"rules":[{"when":["ne",["get","observed.electro"],null],"message":"Cálculo feito a partir de sódio e glicose plasmática colhidos em conjunto (2 × Na + glicose em mg/dL ÷ 18).","points":2,"classification":"appropriate","observe":{"osm":{"value":["round",["add",["mul",["get","observed.electro.sodium"],2],["mul",["get","observed.electro.plasma"],0.05555555555555555]]],"at":["get","elapsed"]}}},{"when":true,"message":"Colha eletrólitos para calcular a osmolalidade.","points":0,"classification":"neutral"}]},"carbs":{"minutes":1,"rules":[{"when":["or",["not",["get","swallow"]],["and",["or",["eq",["get","kind"],"recurrent"]],["lt",["get","g"],55]]],"message":"Via oral insegura: há risco de aspiração ou incapacidade de engolir.","points":-4,"classification":"error","set":{"thirdParty":true}},{"when":["and",["get","rescue"],["lt",["sub",["get","elapsed"],["get","lastRescue"]],15],["gte",["get","absorption"],1]],"message":"Aguarde o intervalo de reavaliação antes de repetir glicose oral.","points":0,"classification":"neutral"},{"when":["and",["lt",["get","g"],70],["and",["ne",["get","observed.g"],null],["lt",["get","observed.g.value"],70],["lte",["sub",["get","elapsed"],["get","observed.g.at"]],20]]],"message":"Glicose oral de ação rápida administrada. Programe nova medida em 15 minutos.","points":2,"classification":"appropriate","set":{"absorption":["add",["get","absorption"],65],"lastRescue":["get","elapsed"],"rescue":true}},{"when":["and",["lt",["get","g"],70],["not",["or",["eq",["get","kind"],"dka"],["eq",["get","kind"],"edka"],["eq",["get","kind"],"hhs"]]]],"message":"Tratamento empírico aceito; registre glicemia assim que possível e reavalie em 15 minutos.","points":1,"classification":"appropriate","set":{"absorption":["add",["get","absorption"],65],"lastRescue":["get","elapsed"],"rescue":true}},{"when":["and",["or",["eq",["get","kind"],"hypo"],["eq",["get","kind"],"recurrent"]],["gte",["get","absorption"],1]],"message":"Confirme recuperação antes de repetir carboidrato.","points":0,"classification":"neutral"},{"when":true,"message":"Glicose oral não indicada neste momento.","points":-2,"classification":"error"}]},"water":{"minutes":2,"rules":[{"when":["or",["or",["eq",["get","kind"],"dka"],["eq",["get","kind"],"edka"],["eq",["get","kind"],"hhs"]],["not",["get","swallow"]]],"message":"Via oral insegura com vômitos, alteração mental ou risco de aspiração; a crise exige avaliação urgente.","points":-2,"classification":"error"},{"when":true,"message":"Hidratação orientada. Ela não corrige hipoglicemia nem substitui a avaliação.","points":0,"classification":"neutral"}]},"insulin":{"minutes":1,"rules":[{"when":["and",["or",["eq",["get","kind"],"dka"],["eq",["get","kind"],"edka"],["eq",["get","kind"],"hhs"]],["lt",["get","potassium"],3.5]],"message":"Intervenção insegura: potássio abaixo de 3,5 mmol/L. Deve-se corrigir o potássio antes de iniciar insulina no ambiente monitorado.","points":-6,"classification":"error","set":{"insulin":["add",["get","insulin"],110],"potassium":["max",2,["min",6,["sub",["get","potassium"],0.65]]]}},{"when":true,"message":"Intervenção não monitorada. A glicemia pode cair sem resolver o problema e há risco de hipoglicemia/hipocalemia.","points":-4,"classification":"error","set":{"insulin":["add",["get","insulin"],90],"potassium":["max",2,["min",6,["sub",["get","potassium"],0.28]]]}}]},"support":{"minutes":3,"rules":[{"when":["or",["eq",["get","kind"],"dka"],["eq",["get","kind"],"edka"],["eq",["get","kind"],"hhs"]],"message":"Suporte inicial iniciado em paralelo ao acionamento do transporte, conforme recursos e risco de sobrecarga. A crise segue ativa.","points":3,"classification":"appropriate","set":{"volumeSupport":35,"water":["max",0,["min",7,["sub",["get","water"],0.28]]]}},{"when":true,"message":"O suporte precisa ser individualizado neste cenário.","points":0,"classification":"neutral"}]},"parenteral":{"minutes":1,"rules":[{"when":["and",["or",["eq",["get","kind"],"hypo"],["eq",["get","kind"],"recurrent"]],["lt",["get","g"],70]],"message":"Via aérea protegida. Glicose intravenosa se houver acesso ou glucagon conforme disponibilidade; mantenha vigilância para recorrência.","points":4,"classification":"appropriate","set":{"g":["max",20,["min",170,["add",["get","g"],48]]],"lastRescue":["get","elapsed"],"rescue":true,"swallow":true}},{"when":["or",["eq",["get","kind"],"hypo"],["eq",["get","kind"],"recurrent"]],"message":"Reavalie sintomas e glicemia antes de repetir o resgate.","points":0,"classification":"neutral"},{"when":true,"message":"Sem indicação deste resgate no caso atual.","points":-2,"classification":"error"}]},"meal":{"minutes":2,"rules":[{"when":["and",["and",["gte",["get","g"],70],["gte",["get","observed.g.value"],70],["lte",["sub",["get","elapsed"],["get","observed.g.at"]],20],["gte",["sub",["get","observed.g.at"],["get","lastRescue"]],15],["get","rescue"]],["ne",["get","observed.history"],null]],"message":"Após confirmação de recuperação, negocie refeição disponível e prevenção de nova omissão sem suspender indiscriminadamente a insulina.","points":2,"classification":"appropriate","set":{"meal":true}},{"when":true,"message":"Primeiro confirme a recuperação e a segurança da via oral.","points":0,"classification":"neutral"}]},"wait":{"minutes":15,"rules":[{"when":["or",["or",["eq",["get","kind"],"dka"],["eq",["get","kind"],"edka"],["eq",["get","kind"],"hhs"]],["and",["or",["eq",["get","kind"],"hypo"],["eq",["get","kind"],"recurrent"]],["lt",["get","g"],70],["not",["gte",["get","absorption"],1]]],["and",["or",["eq",["get","kind"],"foot"]],["gte",["get","infection"],2]]],"message":"Atraso em situação tempo-dependente; faça a primeira intervenção ou transfira conforme gravidade.","points":-3,"classification":"error"},{"when":true,"message":"Tempo para reavaliar a resposta. Registre uma nova medida se indicada.","points":0,"classification":"neutral"}]},"refer":{"minutes":1,"rules":[{"when":["or",["or",["eq",["get","kind"],"dka"],["eq",["get","kind"],"edka"],["eq",["get","kind"],"hhs"]],["or",["eq",["get","kind"],"foot"]],["and",["or",["eq",["get","kind"],"recurrent"]],["get","rescue"],["not",["lt",["get","g"],70]]]],"message":"Transferência acionada em caráter urgente. Informe consciência, intervenções, horários e hipótese; mantenha vigilância no transporte.","points":5,"classification":"appropriate","outcome":"appropriate"},{"when":["or",["eq",["get","kind"],"recurrent"]],"message":"Transporte acionado, mas a glicose ainda precisa de correção imediata e de reavaliação em paralelo ao transporte.","points":1,"classification":"appropriate","outcome":"referred"},{"when":["and",["or",["eq",["get","kind"],"hypo"],["eq",["get","kind"],"recurrent"]],["or",["lt",["get","g"],54],["not",["get","swallow"]]]],"message":"Encaminhamento proporcional à gravidade e aos recursos disponíveis. Documente as razões.","points":3,"classification":"appropriate","outcome":"appropriate"},{"when":true,"message":"Encaminhamento registrado; verifique proporcionalidade, acesso e segurança.","points":0,"classification":"neutral","outcome":"referred"}]},"plan":{"minutes":1,"rules":[{"when":["and",["or",["eq",["get","kind"],"hypo"]],["and",["gte",["get","g"],70],["gte",["get","observed.g.value"],70],["lte",["sub",["get","elapsed"],["get","observed.g.at"]],20],["gte",["sub",["get","observed.g.at"],["get","lastRescue"]],15],["get","rescue"]],["not",["get","thirdParty"]]],"message":"Recuperação confirmada; combine prevenção, refeição e retorno. Reavalie fatores de risco.","points":5,"classification":"appropriate","outcome":"appropriate"},{"when":true,"message":"Alta insegura: falta recuperação documentada, seguimento adequado ou investigação de gravidade.","points":-5,"classification":"error","outcome":"unsafe"}]},"a1c":{"minutes":2,"rules":[{"when":true,"message":"HbA1c 9,2%. Controle acima da meta individual, diante do contexto. Glicemia plasmática anterior 238 mg/dL.","points":1,"classification":"appropriate","observe":{"a1c":{"text":"HbA1c 9,2%. Controle acima da meta individual, diante do contexto. Glicemia plasmática anterior 238 mg/dL.","at":["get","elapsed"]}}}]},"renal":{"minutes":2,"rules":[{"when":true,"message":"TFGe 42 e 44 mL/min/1,73 m² com quatro meses de intervalo. Relação albumina/creatinina 320 e 286 mg/g. Potássio 4,6 mmol/L. Hipertensão concomitante.","points":1,"classification":"appropriate","observe":{"renal":{"text":"TFGe 42 e 44 mL/min/1,73 m² com quatro meses de intervalo. Relação albumina/creatinina 320 e 286 mg/g. Potássio 4,6 mmol/L. Hipertensão concomitante.","at":["get","elapsed"]}}}]},"social":{"minutes":2,"rules":[{"when":true,"message":"A paciente quer reduzir noctúria e efeitos gastrointestinais. Retirada de medicação depende de transporte. Pede um plano simples com a filha.","points":1,"classification":"appropriate","observe":{"social":{"text":"A paciente quer reduzir noctúria e efeitos gastrointestinais. Retirada de medicação depende de transporte. Pede um plano simples com a filha.","at":["get","elapsed"]}}}]},"dx_dm2":{"minutes":1,"rules":[{"when":["and",["ne",["get","observed.renal"],null],["ne",["get","observed.a1c"],null]],"message":"Hipótese sustentada pela hiperglicemia crônica e pela persistência de redução da TFGe e albuminúria.","points":3,"classification":"appropriate","set":{"diagnosis":"dx_dm2"}},{"when":true,"message":"Hipótese registrada. Busque evidências que a sustentem e confronte hipóteses concorrentes.","points":0,"classification":"neutral","set":{"diagnosis":"dx_dm2"}}]},"dx_crisis":{"minutes":1,"rules":[{"when":true,"message":"O quadro crônico, a ausência de alteração mental e a glicemia disponível tornam essa hipótese menos provável; investigue se surgirem sinais agudos.","points":-1,"classification":"error","set":{"diagnosis":"dx_crisis"}}]},"renalPlan":{"minutes":2,"rules":[{"when":["ne",["get","observed.renal"],null],"message":"Revise metformina à luz da TFGe e tolerância, discuta terapia com benefício renal e controle pressórico conforme indicação/acesso e programe monitoramento.","points":2,"classification":"appropriate","set":{"renalPlan":true}},{"when":true,"message":"A decisão precisa de avaliação adicional neste caso.","points":0,"classification":"neutral"}]},"shared":{"minutes":2,"rules":[{"when":["ne",["get","observed.social"],null],"message":"Paciente e filha combinaram retirada, seguimento e sinais de alerta. Planeje cuidado dos pés e rastreamento das complicações.","points":2,"classification":"appropriate","set":{"shared":true}},{"when":true,"message":"A decisão precisa de avaliação adicional neste caso.","points":0,"classification":"neutral"}]},"close_dm2":{"minutes":1,"rules":[{"when":["and",["eq",["get","diagnosis"],"dx_dm2"],["get","renalPlan"],["get","shared"],["ne",["get","observed.exam"],null],["ne",["get","observed.a1c"],null]],"message":"Seguimento longitudinal e metas pactuados. Registre retorno, monitoramento renal e sinais de alerta.","points":5,"classification":"appropriate","outcome":"appropriate"},{"when":true,"message":"O plano está incompleto: consolide exame, classificação, proteção renal e barreiras de acesso.","points":-5,"classification":"error","outcome":"unsafe"}]},"dx_hypo":{"minutes":1,"rules":[{"when":["or",["and",["ne",["get","observed.g"],null],["lt",["get","observed.g.value"],70],["lte",["sub",["get","elapsed"],["get","observed.g.at"]],20]],["and",["get","documentedLow"],["ne",["get","observed.history"],null]]],"message":"Sintomas, glicemia baixa e relação temporal sustentam a hipótese. A recuperação após correção reforça a interpretação.","points":3,"classification":"appropriate","set":{"diagnosis":"dx_hypo"}},{"when":true,"message":"Hipótese registrada. Busque evidências que a sustentem e confronte hipóteses concorrentes.","points":0,"classification":"neutral","set":{"diagnosis":"dx_hypo"}}]},"dx_anxiety":{"minutes":1,"rules":[{"when":true,"message":"Tremor e sudorese podem aparecer nos dois quadros. A glicemia imediata é a evidência decisiva para tratar hipoglicemia.","points":-1,"classification":"error","set":{"diagnosis":"dx_anxiety"}}]},"dx_dka":{"minutes":1,"rules":[{"when":["and",["and",["gte",["get","observed.k.value"],3],["or",["lt",["get","observed.gas.ph"],7.3],["lt",["get","observed.gas.bicarbonate"],18]]],["or",["ne",["get","observed.history"],null],["gte",["get","observed.g.value"],200]]],"message":"Acidose metabólica e cetonemia significativa em pessoa com diabetes ou hiperglicemia sustentam CAD. Priorize referência e avaliação do potássio.","points":3,"classification":"appropriate","set":{"diagnosis":"dx_dka"}},{"when":true,"message":"Hipótese registrada. Busque evidências que a sustentem e confronte hipóteses concorrentes.","points":0,"classification":"neutral","set":{"diagnosis":"dx_dka"}}]},"dx_gastro":{"minutes":1,"rules":[{"when":true,"message":"Vômito pode coexistir com crise metabólica. Respiração profunda, diurese osmótica e insulina omitida ampliam o diferencial.","points":-1,"classification":"error","set":{"diagnosis":"dx_gastro"}}]},"dx_edka":{"minutes":1,"rules":[{"when":["and",["and",["gte",["get","observed.k.value"],3],["or",["lt",["get","observed.gas.ph"],7.3],["lt",["get","observed.gas.bicarbonate"],18]]],["ne",["get","observed.history"],null],["lt",["get","observed.g.value"],200]],"message":"Cetonemia significativa, acidose e o contexto farmacológico sustentam a apresentação euglicêmica. A glicemia é menor que 200 mg/dL neste caso.","points":3,"classification":"appropriate","set":{"diagnosis":"dx_edka"}},{"when":true,"message":"Hipótese registrada. Busque evidências que a sustentem e confronte hipóteses concorrentes.","points":0,"classification":"neutral","set":{"diagnosis":"dx_edka"}}]},"dx_starve":{"minutes":1,"rules":[{"when":true,"message":"O jejum contribui, mas a acidose significativa com diabetes e SGLT2 torna a cetoacidose uma hipótese prioritária.","points":-1,"classification":"error","set":{"diagnosis":"dx_starve"}}]},"hold_sglt2":{"minutes":1,"rules":[{"when":["ne",["get","observed.history"],null],"message":"Suspensão e uso recente registrados. A transferência e o manejo monitorado continuam indicados.","points":2,"classification":"appropriate"},{"when":true,"message":"Confirme os medicamentos em uso.","points":0,"classification":"neutral"}]},"trigger":{"minutes":2,"rules":[{"when":true,"message":"Tosse produtiva e febre; radiografia do atendimento de apoio mostra opacidade basal. A equipe deve avaliar pneumonia e sepse em paralelo à crise.","points":1,"classification":"appropriate","observe":{"trigger":{"text":"Tosse produtiva e febre; radiografia do atendimento de apoio mostra opacidade basal. A equipe deve avaliar pneumonia e sepse em paralelo à crise.","at":["get","elapsed"]}}}]},"dx_hhs":{"minutes":1,"rules":[{"when":["and",["gte",["get","observed.electro.plasma"],600],["lt",300,["get","observed.osm.value"]],["lt",["get","observed.k.value"],3],["gte",["get","observed.gas.ph"],7.3],["gte",["get","observed.gas.bicarbonate"],15]],"message":"O conjunto sustenta estado hiperglicêmico hiperosmolar; trate o precipitante e acompanhe osmolalidade e perfusão.","points":3,"classification":"appropriate","set":{"diagnosis":"dx_hhs"}},{"when":true,"message":"Hipótese registrada. Busque evidências que a sustentem e confronte hipóteses concorrentes.","points":0,"classification":"neutral","set":{"diagnosis":"dx_hhs"}}]},"dx_sepsis":{"minutes":1,"rules":[{"when":true,"message":"Infecção é um precipitante plausível, mas não explica sozinha a hiperosmolalidade e a hiperglicemia acentuadas. Avalie ambas as urgências.","points":-1,"classification":"error","set":{"diagnosis":"dx_sepsis"}}]},"meal_note":{"minutes":2,"rules":[{"when":true,"message":"Glibenclamida identificada, última dose de manhã. Creatinina prévia elevada, TFGe 29 mL/min/1,73 m². Sem cuidador fixo.","points":1,"classification":"appropriate","observe":{"meal_note":{"text":"Glibenclamida identificada, última dose de manhã. Creatinina prévia elevada, TFGe 29 mL/min/1,73 m². Sem cuidador fixo.","at":["get","elapsed"]}}}]},"dx_recurrent":{"minutes":1,"rules":[{"when":["and",["ne",["get","observed.meal_note"],null],["and",["ne",["get","observed.g"],null],["lt",["get","observed.g.value"],70],["lte",["sub",["get","elapsed"],["get","observed.g.at"]],20]]],"message":"O quadro exige assistência, e o efeito da sulfonilureia pode persistir. Registre o resgate e encaminhe para monitoramento.","points":3,"classification":"appropriate","set":{"diagnosis":"dx_recurrent"}},{"when":true,"message":"Hipótese registrada. Busque evidências que a sustentem e confronte hipóteses concorrentes.","points":0,"classification":"neutral","set":{"diagnosis":"dx_recurrent"}}]},"dx_stroke":{"minutes":1,"rules":[{"when":true,"message":"Avalie trauma e evento neurológico, mas corrija a hipoglicemia imediatamente e reavalie o exame neurológico após a correção.","points":-1,"classification":"error","set":{"diagnosis":"dx_stroke"}}]},"discharge_recurrent":{"minutes":1,"rules":[{"when":false,"message":"Alta.","points":5,"classification":"appropriate","outcome":"appropriate"},{"when":true,"message":"Alta insegura: risco de recorrência após sulfonilureia e disfunção renal. Precisa de observação monitorada.","points":-5,"classification":"error","outcome":"unsafe"}]},"preg_test":{"minutes":2,"rules":[{"when":true,"message":"Jejum 88 mg/dL; 1 h 184 mg/dL; 2 h 142 mg/dL. Colhido com 26 semanas. Um valor alterado basta neste protocolo.","points":1,"classification":"appropriate","observe":{"preg_test":{"text":"Jejum 88 mg/dL; 1 h 184 mg/dL; 2 h 142 mg/dL. Colhido com 26 semanas. Um valor alterado basta neste protocolo.","at":["get","elapsed"]}}}]},"dx_gest":{"minutes":1,"rules":[{"when":["ne",["get","observed.preg_test"],null],"message":"A glicemia de 1 h excede 180 mg/dL no teste com 75 g, com as demais abaixo dos limites diagnósticos e sem critérios de diabetes manifesto.","points":3,"classification":"appropriate","set":{"diagnosis":"dx_gest"}},{"when":true,"message":"Hipótese registrada. Busque evidências que a sustentem e confronte hipóteses concorrentes.","points":0,"classification":"neutral","set":{"diagnosis":"dx_gest"}}]},"dx_overt":{"minutes":1,"rules":[{"when":true,"message":"Os valores apresentados não atingem critérios de diabetes manifesto. Considere os pontos de corte específicos do diabetes gestacional.","points":-1,"classification":"error","set":{"diagnosis":"dx_overt"}}]},"nutrition":{"minutes":2,"rules":[{"when":["and",["ne",["get","observed.preg_test"],null],["eq",["get","diagnosis"],"dx_gest"]],"message":"O plano considera horários de trabalho, disponibilidade de alimentos e registro de glicemias; retorno em uma a duas semanas.","points":2,"classification":"appropriate","set":{"nutrition":true}},{"when":true,"message":"A decisão precisa de avaliação adicional neste caso.","points":0,"classification":"neutral"}]},"preg_monitor":{"minutes":1,"rules":[{"when":["get","nutrition"],"message":"Diário apresentado em retorno narrativo: jejum 97–103 mg/dL em quatro dias e 1 h pós-jantar 146–160 mg/dL em três dias.","points":2,"classification":"appropriate","observe":{"preg_monitor":{"text":"Quatro jejuns de 97–103 mg/dL e três medidas de 1 h pós-jantar de 146–160 mg/dL após duas semanas.","at":["get","elapsed"]}}},{"when":true,"message":"Planeje alimentação, atividade e automonitoramento antes do retorno narrativo.","points":0,"classification":"neutral"}]},"insulinPlan":{"minutes":2,"rules":[{"when":["ne",["get","observed.preg_monitor"],null],"message":"Persistência acima das metas após intervenção inicial justifica discutir insulina, técnica, segurança, titulação supervisionada e acompanhamento.","points":2,"classification":"appropriate","set":{"insulinPlan":true}},{"when":true,"message":"A decisão precisa de avaliação adicional neste caso.","points":0,"classification":"neutral"}]},"close_gest":{"minutes":1,"rules":[{"when":["and",["eq",["get","diagnosis"],"dx_gest"],["get","nutrition"],["get","insulinPlan"],["ne",["get","observed.exam"],null]],"message":"Conduta compartilhada. Agende teste oral com 75 g entre 4 e 12 semanas após o parto e o rastreamento subsequente.","points":5,"classification":"appropriate","outcome":"appropriate"},{"when":true,"message":"Reveja classificação, exame e hiperglicemia persistente. Inclua seguimento obstétrico e pós-parto.","points":-5,"classification":"error","outcome":"unsafe"}]},"foot_img":{"minutes":2,"rules":[{"when":true,"message":"Doppler distal com onda monofásica. Radiografia sem gás ou erosão clara na avaliação inicial; osteomielite inicial permanece possível.","points":1,"classification":"appropriate","observe":{"foot_img":{"text":"Doppler distal com onda monofásica. Radiografia sem gás ou erosão clara na avaliação inicial; osteomielite inicial permanece possível.","at":["get","elapsed"]}}}]},"dx_foot":{"minutes":1,"rules":[{"when":["ne",["get","observed.exam"],null],"message":"Purulência e inflamação extensa indicam infecção clínica; pé frio e pulsos ausentes acrescentam suspeita de isquemia. Encaminhe enquanto avalia gravidade.","points":3,"classification":"appropriate","set":{"diagnosis":"dx_foot"}},{"when":true,"message":"Hipótese registrada. Busque evidências que a sustentem e confronte hipóteses concorrentes.","points":0,"classification":"neutral","set":{"diagnosis":"dx_foot"}}]},"dx_charcot":{"minutes":1,"rules":[{"when":true,"message":"Charcot pode simular inflamação. Purulência, febre e sinais de isquemia exigem avaliação de infecção e perfusão.","points":-1,"classification":"error","set":{"diagnosis":"dx_charcot"}}]},"protect_foot":{"minutes":2,"rules":[{"when":true,"message":"Proteção e descarga iniciadas sem atrasar avaliação cirúrgica e vascular. Informe sinais sistêmicos e risco de infecção profunda.","points":2,"classification":"appropriate","set":{"protectedFoot":true}}]},"close_foot":{"minutes":1,"rules":[{"when":false,"message":"Alta.","points":5,"classification":"appropriate","outcome":"appropriate"},{"when":true,"message":"Alta insegura: infecção com isquemia e sinais sistêmicos exige avaliação urgente.","points":-5,"classification":"error","outcome":"unsafe"}]},"history":{"minutes":2,"rules":[{"when":["or",["eq",["get","kind"],"dm2"]],"message":"DM2 há oito anos e hipertensão. Usa metformina irregularmente por diarreia. Sem vômitos ou perda de peso abrupta. Traz exames antigos; a filha ajuda com a retirada das medicações.","points":1,"classification":"appropriate","observe":{"history":{"text":"DM2 há oito anos e hipertensão. Usa metformina irregularmente por diarreia. Sem vômitos ou perda de peso abrupta. Traz exames antigos; a filha ajuda com a retirada das medicações.","at":["get","elapsed"]}}},{"when":["or",["eq",["get","kind"],"hypo"]],"message":"Aplicou insulina prandial e perdeu o horário do almoço. Veio consciente, trouxe o esquema, tem acesso a alimento e uma pessoa que pode acompanhá-lo.","points":1,"classification":"appropriate","observe":{"history":{"text":"Aplicou insulina prandial e perdeu o horário do almoço. Veio consciente, trouxe o esquema, tem acesso a alimento e uma pessoa que pode acompanhá-lo.","at":["get","elapsed"]}}},{"when":["or",["eq",["get","kind"],"dka"]],"message":"DM1. Deixou de aplicar a insulina basal ao ficar sem insumos. Poliúria, sede e vômitos evoluíram nas últimas 18 horas.","points":1,"classification":"appropriate","observe":{"history":{"text":"DM1. Deixou de aplicar a insulina basal ao ficar sem insumos. Poliúria, sede e vômitos evoluíram nas últimas 18 horas.","at":["get","elapsed"]}}},{"when":["or",["eq",["get","kind"],"edka"]],"message":"DM2, em uso de empagliflozina. Continuou a medicação durante o jejum, com ingestão baixa e vômitos após o procedimento. Sem ingestão alcoólica recente.","points":1,"classification":"appropriate","observe":{"history":{"text":"DM2, em uso de empagliflozina. Continuou a medicação durante o jejum, com ingestão baixa e vômitos após o procedimento. Sem ingestão alcoólica recente.","at":["get","elapsed"]}}},{"when":["or",["eq",["get","kind"],"hhs"]],"message":"DM2, mora só. Uma semana de poliúria e sede; tosse febril há três dias. Parou de beber água por fraqueza. A família percebeu desorientação.","points":1,"classification":"appropriate","observe":{"history":{"text":"DM2, mora só. Uma semana de poliúria e sede; tosse febril há três dias. Parou de beber água por fraqueza. A família percebeu desorientação.","at":["get","elapsed"]}}},{"when":["or",["eq",["get","kind"],"recurrent"]],"message":"DM2 e doença renal crônica. Usa glibenclamida e passou o dia com pouca ingestão por náusea. Teve outro episódio no mesmo dia e vive sozinha.","points":1,"classification":"appropriate","observe":{"history":{"text":"DM2 e doença renal crônica. Usa glibenclamida e passou o dia com pouca ingestão por náusea. Teve outro episódio no mesmo dia e vive sozinha.","at":["get","elapsed"]}}},{"when":["or",["eq",["get","kind"],"gest"]],"message":"Primeira gestação. Glicemia de jejum no início do pré-natal de 84 mg/dL. Antecedente familiar de DM2. Dificuldade para comparecer a retornos por causa do trabalho.","points":1,"classification":"appropriate","observe":{"history":{"text":"Primeira gestação. Glicemia de jejum no início do pré-natal de 84 mg/dL. Antecedente familiar de DM2. Dificuldade para comparecer a retornos por causa do trabalho.","at":["get","elapsed"]}}},{"when":["or",["eq",["get","kind"],"foot"]],"message":"DM2, perda de sensibilidade, tabagismo e claudicação. Percebeu perfuração no calçado tarde. Teve febre em casa e dificuldade para repousar por causa do trabalho.","points":1,"classification":"appropriate","observe":{"history":{"text":"DM2, perda de sensibilidade, tabagismo e claudicação. Percebeu perfuração no calçado tarde. Teve febre em casa e dificuldade para repousar por causa do trabalho.","at":["get","elapsed"]}}},{"when":true,"message":["get","story"],"points":0,"classification":"neutral","observe":{"history":{"text":["get","story"],"at":["get","elapsed"]}}}]},"exam":{"minutes":2,"rules":[{"when":["or",["eq",["get","kind"],"dm2"]],"message":"Exame físico registrado.","points":1,"classification":"appropriate","observe":{"exam":{"text":"Alerta e perfundida. Pressão 152/88 mmHg. Sem respiração profunda ou vômitos. Sensibilidade plantar diminuída ao monofilamento; pele íntegra.","at":["get","elapsed"]}},"set":{"examined":true}},{"when":["and",["or",["eq",["get","kind"],"hypo"]],["not",["lt",["get","g"],70]]],"message":"Alerta, deglute normalmente; tremor e sudorese regrediram.","points":1,"classification":"appropriate","observe":{"exam":{"text":"Alerta, deglute normalmente; tremor e sudorese regrediram.","at":["get","elapsed"]}},"set":{"examined":true}},{"when":["or",["eq",["get","kind"],"hypo"]],"message":"Exame físico registrado.","points":1,"classification":"appropriate","observe":{"exam":{"text":"Alerta, cooperativo, sudorese e tremor. Deglute com segurança. Sem déficit focal persistente.","at":["get","elapsed"]}},"set":{"examined":true}},{"when":["and",["or",["eq",["get","kind"],"dka"]],["gte",["get","water"],4.8]],"message":"Perfusão e consciência pioraram durante a espera.","points":1,"classification":"appropriate","observe":{"exam":{"text":"Hipoperfusão e alteração de consciência mais acentuadas. Reavalie via aérea e circulação.","at":["get","elapsed"]}},"set":{"examined":true}},{"when":["or",["eq",["get","kind"],"dka"]],"message":"Exame físico registrado.","points":1,"classification":"appropriate","observe":{"exam":{"text":"Taquipneia de padrão profundo, mucosas secas e perfusão limítrofe. Pressão 97/61 mmHg, frequência cardíaca 118/min. Sonolenta, responde ao chamado.","at":["get","elapsed"]}},"set":{"examined":true}},{"when":["and",["or",["eq",["get","kind"],"edka"]],["gte",["get","water"],4.8]],"message":"Perfusão e consciência pioraram durante a espera.","points":1,"classification":"appropriate","observe":{"exam":{"text":"Hipoperfusão e alteração de consciência mais acentuadas. Reavalie via aérea e circulação.","at":["get","elapsed"]}},"set":{"examined":true}},{"when":["or",["eq",["get","kind"],"edka"]],"message":"Exame físico registrado.","points":1,"classification":"appropriate","observe":{"exam":{"text":"Frequência respiratória 27/min, respiração profunda, pressão 108/68 mmHg, mucosas secas. Não tolera via oral.","at":["get","elapsed"]}},"set":{"examined":true}},{"when":["and",["or",["eq",["get","kind"],"hhs"]],["gte",["get","water"],4.8]],"message":"Perfusão e consciência pioraram durante a espera.","points":1,"classification":"appropriate","observe":{"exam":{"text":"Hipoperfusão e alteração de consciência mais acentuadas. Reavalie via aérea e circulação.","at":["get","elapsed"]}},"set":{"examined":true}},{"when":["or",["eq",["get","kind"],"hhs"]],"message":"Exame físico registrado.","points":1,"classification":"appropriate","observe":{"exam":{"text":"Desorientado, sem lateralização evidente. Pressão 91/58 mmHg, frequência cardíaca 122/min, saturação periférica de oxigênio 91% em ar ambiente, febre e crepitações basais.","at":["get","elapsed"]}},"set":{"examined":true}},{"when":["and",["or",["eq",["get","kind"],"recurrent"]],["not",["lt",["get","g"],70]],["get","rescue"]],"message":"Despertou após resgate, com necessidade de vigilância.","points":1,"classification":"appropriate","observe":{"exam":{"text":"Despertou após resgate. A melhora clínica pode ser transitória.","at":["get","elapsed"]}},"set":{"examined":true}},{"when":["or",["eq",["get","kind"],"recurrent"]],"message":"Exame físico registrado.","points":1,"classification":"appropriate","observe":{"exam":{"text":"Sonolenta, exige assistência de terceiros e não consegue deglutir com segurança no atendimento inicial. Sem história confiável sobre trauma.","at":["get","elapsed"]}},"set":{"examined":true}},{"when":["or",["eq",["get","kind"],"gest"]],"message":"Exame físico registrado.","points":1,"classification":"appropriate","observe":{"exam":{"text":"Alerta, pressão 112/70 mmHg, sem sinais de crise. Altura uterina compatível com a idade gestacional no atendimento simulado.","at":["get","elapsed"]}},"set":{"examined":true}},{"when":["and",["or",["eq",["get","kind"],"foot"]],["gte",["get","infection"],2.04]],"message":"Piora sistêmica durante a espera.","points":1,"classification":"appropriate","observe":{"exam":{"text":"Eritema em expansão, febre persistente, taquicardia e perfusão distal ruim. Reavalie sinais de sepse.","at":["get","elapsed"]}},"set":{"examined":true}},{"when":["or",["eq",["get","kind"],"foot"]],"message":"Exame físico registrado.","points":1,"classification":"appropriate","observe":{"exam":{"text":"Úlcera plantar profunda com secreção purulenta, eritema de mais de 2 cm e dor acometendo tecidos adjacentes. Pé frio, pulsos distais não palpáveis; febre e taquicardia.","at":["get","elapsed"]}},"set":{"examined":true}},{"when":true,"message":"Sem observação adicional.","points":0,"classification":"neutral"}]}}};
const c=clinical.cases.find(c=>c.id===(snapshot?.caseId??"hypo"));
if(!c)throw Error("Caso inexistente");
const state={...c.state,story:c.story,elapsed:0,score:0,finished:false,outcome:"",feedback:"",classification:"",actionMinutes:0};
const field=(key,sub)=>`obs-${key}-${sub}`;
// Infer portable scalar observation slots once from the actual source rules.
const slots={};
for(const action of Object.values(clinical.actions))for(const rule of action.rules)for(const [key,fields] of Object.entries(rule.observe??{})){
  slots[key]??={};for(const [sub,value] of Object.entries(fields))slots[key][sub]=sub==="text"?"":0;
}
for(const [key,fields] of Object.entries(slots)){
  state[field(key,"present")]=false;
  for(const [sub,value] of Object.entries(fields))state[field(key,sub)]=value;
}
const get=k=>["get",k];
const expression=x=>{
  if(!Array.isArray(x))return x;
  if(x[0]!=="get")return [x[0],...x.slice(1).map(expression)];
  const parts=x[1].split(".");
  if(parts[0]!=="observed")return x;
  const key=parts[1],present=get(field(key,"present"));
  return ["if",present,parts.length===2?true:get(field(key,parts[2])),null];
};
const events=[];
for(const id of c.actions){
  const a=clinical.actions[id],award="award-"+id;state[award]=false;
  const rules=a.rules.map(r=>{
    const set=Object.fromEntries(Object.entries(r.set??{}).map(([k,v])=>[k,expression(v)]));
    for(const [key,fields] of Object.entries(r.observe??{})){
      set[field(key,"present")]=true;
      for(const [sub,v] of Object.entries(fields))set[field(key,sub)]=expression(v);
    }
    const points=r.points??0;
    set.score=["add",get("score"),points>0?["if",get(award),0,points]:points];
    if(points>0)set[award]=true;
    set.feedback=expression(r.message);set.classification=r.classification??"neutral";set.actionMinutes=a.minutes;
    if(r.outcome){set.finished=true;set.outcome=r.outcome;}
    return {when:["and",["not",get("finished")],expression(r.when)],set};
  });
  events.push({id:"patient."+id.toLowerCase().replaceAll("_","-"),entity:"patient",rules});
}
const evolve={...clinical.evolution,elapsed:["add",get("elapsed"),1]};
system.define({version:"spatialseed.system/1",id:"diabetes-"+c.id,timeUnit:"minute",
 entities:[{id:"patient",kind:"character",name:c.name,state}],
 operators:[{id:"physiology",entity:"patient",when:["or",["not",get("finished")],["eq",get("outcome"),"unsafe"]],set:evolve}],events});
```


---

## Fonte: `examples/systems/diabetes-hypo-context.json`

```json
{"caseId":"hypo"}
```


---

## Fonte: `examples/systems/diabetes-hypo-scenario.json`

```json
[
  {
    "event": "patient.history"
  },
  {
    "steps": 2
  },
  {
    "event": "patient.exam"
  },
  {
    "steps": 2
  },
  {
    "event": "patient.measure"
  },
  {
    "steps": 1
  },
  {
    "event": "patient.dx-hypo"
  },
  {
    "steps": 1
  },
  {
    "event": "patient.carbs"
  },
  {
    "steps": 1
  },
  {
    "event": "patient.wait"
  },
  {
    "steps": 15
  },
  {
    "event": "patient.measure"
  },
  {
    "steps": 1
  },
  {
    "event": "patient.meal"
  },
  {
    "steps": 2
  },
  {
    "event": "patient.plan"
  },
  {
    "steps": 1
  }
]
```


---

## Fonte: `examples/systems/wilson.ss`

```javascript
program
// Demonstration of charged-particle motion in a uniform transverse field.
// Scaled dimensionless quantities, not an apparatus design or calibrated detector.
const get = k => ['get', k];
const add = (a,b) => ['add',a,b], sub = (a,b) => ['sub',a,b];
const mul = (a,b) => ['mul',a,b], div = (a,b) => ['div',a,b];
const sq = a => mul(a,a);
const dt = 0.025, radius = 1.35;
const B = typeof snapshot?.B === 'number' ? snapshot.B : 2;
if (!(B >= -8 && B <= 8)) throw Error('B fora de [-8,8]');
const loss = snapshot?.loss !== false;
const entities = [{id:'field',name:'Campo (unidades escaladas)',state:{B,dt,radius}}];
const derived = [], operators = [], relations = [];
const particles = [
  {id:'alpha',name:'Alfa (+2e)',x:-1.08,z:-0.28,vx:0.85,vz:0.10,qm:2/7344,damping:0.965},
  {id:'electron',name:'Elétron (-e)',x:-0.55,z:0.16,vx:0.90,vz:0.0,qm:-1,damping:0.997},
  {id:'positron',name:'Pósitron (+e)',x:0.15,z:-0.45,vx:0.85,vz:0.0,qm:1,damping:0.987}
];
for (const p of particles) {
  const {id,name,x,z,vx,vz,qm,damping}=p;
  entities.push({id,name,state:{x,z,vx,vz,qm,damping:loss?damping:1,active:true}});
  relations.push({from:id,to:'field',type:'in-field'});
  const d=(field,expr)=>derived.push({entity:id,field,expr});
  // Cayley/Boris rotation in the x-z plane for B along +y.
  d('k',mul(0.5,mul(get('field.dt'),mul(get('qm'),get('field.B')))));
  d('c',div(sub(1,sq(get('k'))),add(1,sq(get('k')))));
  d('s',div(mul(2,get('k')),add(1,sq(get('k')))));
  d('ux',sub(mul(get('c'),get('vx')),mul(get('s'),get('vz'))));
  d('uz',add(mul(get('s'),get('vx')),mul(get('c'),get('vz'))));
  d('nextX',add(get('x'),mul(mul(0.5,get('field.dt')),add(get('vx'),get('ux')))));
  d('nextZ',add(get('z'),mul(mul(0.5,get('field.dt')),add(get('vz'),get('uz')))));
  d('speed2',add(sq(get('vx')),sq(get('vz'))));
  d('insideNext',['lte',add(sq(get('nextX')),sq(get('nextZ'))),sq(get('field.radius'))]);
  operators.push({id:`move-${id}`,entity:id,when:get('active'),set:{
    x:['if',get('insideNext'),get('nextX'),get('x')],
    z:['if',get('insideNext'),get('nextZ'),get('z')],
    vx:mul(get('ux'),get('damping')),vz:mul(get('uz'),get('damping')),
    active:['and',get('insideNext'),['gte',mul(get('speed2'),sq(get('damping'))),0.0025]]
  }});
}
const event=(id,expr)=>({id,entity:'field',rules:[{set:{B:expr}}]});
system.define({version:'spatialseed.system/1',id:'wilson',timeUnit:'step',entities,relations,derived,operators,events:[
  event('field.increase',['min',8,add(get('B'),0.5)]),
  event('field.decrease',['max',-8,sub(get('B'),0.5)]),
  event('field.reverse',mul(-1,get('B'))),event('field.off',0),event('field.reset',2)
]});
```


---

## Fonte: `examples/systems/wilson-scenario.json`

```json
[{"steps":120}]
```


---

## Fonte: `examples/stages/wilson-geometry.ss`

```javascript
program
// The host supplies entry:[x,y,z] as the center of the player proxy.
const box=(name,position,size,color,collisionMode='solid')=>spatial.create('box',{name,position,size,color,collisionMode});
const floor=box('Laboratório · piso',[0,-.1,0],[9,.2,9],'#465563');
box('Bancada',[0,.85,0],[3.8,.12,3.0],'#415464');
for(const x of [-1.7,1.7])for(const z of [-1.3,1.3])box('Pé da bancada',[x,.4,z],[.13,.8,.13],'#667787');
const disk=spatial.create('cylinder',{name:'Câmara · placa negra',position:[0,1,0],radius:1.35,height:.15,radialSegments:48,color:'#121b22'});
spatial.create('torus',{name:'Câmara · anel inferior',position:[0,1.08,0],radius:1.35,tube:.045,radialSegments:12,tubularSegments:48,rotation:[sin(pi/4),0,0,cos(pi/4)],color:'#b57947',collisionMode:'none'});
// Open demonstration model: do not hide the tracks under an opaque glass mesh.
const controls=[];
const ctl=(id,label,x,color,action,event)=>{const target=box(label,[x,1.00,1.55],[.31,.16,.27],color,'none');controls.push({id,label,target,action,...(event?{event}:{}),range:4});return target;};
const power=ctl('power','Ligar / pausar',-1.55,'#25896a','toggle');
ctl('less','Campo −',-.93,'#426d95','event','field.decrease');
const dial=ctl('reverse','Inverter B',-.31,'#6e8197','event','field.reverse');
ctl('more','Campo +',.31,'#426d95','event','field.increase');
ctl('zero','Zerar B',.93,'#9a8353','event','field.off');
ctl('reset','Reiniciar',1.55,'#9e6056','reset');
const player=box('Jogador · entrada',entry,[.5,1.7,.5],'#93b5d0');
return {version:'spatialseed.stage-presentation/1',player,intervalMs:40,svgPreview:true,controls,
  tracks:[{anchor:disk,xyz:['alpha.x',.12,'alpha.z'],color:'#ffd17a',maxPoints:300},{anchor:disk,xyz:['electron.x',.13,'electron.z'],color:'#75c8ff',maxPoints:300},{anchor:disk,xyz:['positron.x',.14,'positron.z'],color:'#f2a6d7',maxPoints:300}],
  indicators:[{anchor:power,kind:'lamp',ref:'$playing',offset:[0,.16,0],size:.075,color:'#5ce8a3'},{anchor:dial,kind:'needle',ref:'field.B',offset:[0,.14,0],size:.19,color:'#f7f9fc',scale:.28}],
  meters:[{label:'Campo B (escalado)',ref:'field.B',graph:true},{label:'Velocidade² elétron',ref:'electron.speed2',graph:true},{label:'Partícula ativa',ref:'electron.active'}]};
```


---

## Fonte: `examples/stages/orbital-geometry.ss`

```javascript
program
// Independent authored demo: an orbital corridor, no special engine rules.
// The entry is the reference origin of the entire example arena.
const p=(x,y,z)=>[entry[0]+x,entry[1]+y-1.8,entry[2]+z];
const box=(name,x,y,z,size,color)=>spatial.create('box',{name,position:p(x,y,z),size,color,collisionMode:'none'});
// segmented floor improves both the depth-sorted SVG and perception of motion
for(let i=0;i<12;i++){
  box('Convés '+i,0,-.13,-i*6-2,[8.6,.18,5.96],i%2?'#354b58':'#405562');
  for(const x of [-4.35,4.35])box('Lateral',x,.12,-i*6-2,[.24,.5,5.95],'#526d7a');
  for(const x of [-3,0,3])box('Marca',x,-.025,-i*6,[.07,.015,1.5],'#7994a2');
}
box('Barreira alta a ultrapassar',0,.65,-12,[8.4,1.3,.35],'#ad5c49');
box('Sinal superior',0,1.32,-12,[8.4,.05,.4],'#f1a078');
box('Pórtico inferior',0,2.15,-28,[8.4,1.7,.35],'#447b8d');
box('Sinal inferior',0,1.29,-28,[8.4,.05,.4],'#73d7ed');
box('Barreira lateral esquerda',-2,.95,-46,[4.2,1.9,.35],'#ad5c49');
const t1=box('Alvo A',-2,.5,-19,[.9,1,.9],'#c68f49');
const t2=box('Alvo B',2,.5,-37,[.9,1,.9],'#c68f49');
const depot=box('Reserva de combustível',0,.4,-55,[1,.8,1],'#42a579');
const ship=box('Nave · fuselagem',0,1.8,0,[.50,.22,.85],'#d2e8ef');
const nose=spatial.create('cone',{name:'Nave · proa',position:p(0,1.8,-.55),radius:.25,height:.65,radialSegments:4,rotation:[sin(-pi/4),0,0,cos(-pi/4)],color:'#83bed7',collisionMode:'none'});
const wing=box('Nave · asas',0,1.77,.12,[1.22,.08,.43],'#8fc7dd');
const cabin=box('Nave · cabine',0,1.95,-.05,[.26,.18,.38],'#305e84');
const shadow=box('Sombra altimétrica',0,.035,0,[1.12,.025,.73],'#18252f');
const laser=box('Pulso',0,1.8,0,[.07,.07,.65],'#ffea68');
const motion=['ship.x','ship.dy','ship.z'];
return {version:'spatialseed.stage-presentation/1',direct:true,player:ship,intervalMs:40,svgPreview:true,stopWhen:'game.over',
  camera:{eye:[8,8,12],look:[0,-.6,-6],follow:[false,false,true],fov:42},
  inputs:[{channel:'strafe',ref:'input.x'},{channel:'forward',ref:'input.y'},{channel:'jump',ref:'input.fire'},{channel:'jumpPressed',ref:'input.pulse'}],actionLabels:{jump:'Disparar'},
  controls:[{id:'power',label:'Iniciar / pausar',action:'toggle'},{id:'reset',label:'Reiniciar missão',action:'reset'}],
  bindings:[...([ship,nose,wing,cabin].map(target=>({target,translate:motion}))),{target:shadow,translate:['ship.x',0,'ship.z']},{target:laser,translate:['laser.x','laser.dy','laser.z'],visible:'laser.active'},{target:t1,visible:'t1.alive'},{target:t2,visible:'t2.alive'},{target:depot,visible:'depot.alive'}],
  meters:[{label:'Combustível',ref:'ship.fuel'},{label:'Altitude',ref:'ship.altitude'},{label:'Pontos',ref:'game.score'},{label:'Missão',ref:'game.status'},{label:'Distância',ref:'game.distance'}]};
```


---

## Fonte: `examples/systems/orbital.ss`

```javascript
program
// Arcade example; all flight, fuel, laser and analytic hit rules are authored here.
const g=k=>['get',k],add=(a,b)=>['add',a,b],sub=(a,b)=>['sub',a,b],mul=(a,b)=>['mul',a,b],min=(a,b)=>['min',a,b],max=(a,b)=>['max',a,b];
const and=(...v)=>['and',...v],or=(...v)=>['or',...v],lt=(a,b)=>['lt',a,b],lte=(a,b)=>['lte',a,b],gte=(a,b)=>['gte',a,b],not=a=>['not',a],choose=(c,a,b)=>['if',c,a,b],abs=a=>choose(lt(a,0),mul(-1,a),a);
const clamp=(a,l,h)=>min(h,max(l,a));
const targets=[{id:'t1',x:-2,z:-19,r:.7,y:1,points:250},{id:'t2',x:2,z:-37,r:.7,y:1,points:250},{id:'depot',x:0,z:-55,r:.8,y:.8,points:500}];
const entities=[{id:'input',state:{x:0,y:0,fire:false,pulse:false}},{id:'ship',state:{x:0,dy:0,z:0,fuel:100}},{id:'laser',state:{x:0,dy:0,z:0,active:false,cooldown:0}},{id:'game',state:{score:0,over:false,status:'EM VOO'}},...targets.map(t=>({id:t.id,state:{alive:true}}))];
const derived=[];const d=(entity,field,expr)=>derived.push({entity,field,expr});
d('ship','altitude',add(1.8,g('dy')));d('ship','nextX',clamp(add(g('x'),mul(.12,g('input.x'))),-3.45,3.45));d('ship','nextDY',clamp(add(g('dy'),mul(.075,g('input.y'))),-1.45,1.2));d('ship','nextZ',sub(g('z'),.12));d('ship','nextAltitude',add(1.8,g('nextDY')));
const crosses=(old,next,z,r)=>and(gte(old,z-r),lte(next,z+r));
const sCross=(z,r)=>crosses(g('ship.z'),g('ship.nextZ'),z,r);
const lCross=(z,r)=>crosses(g('laser.z'),g('laser.nextZ'),z,r);
d('laser','nextZ',sub(g('z'),.72));
for(const t of targets){d('laser','hit_'+t.id,and(g('active'),g(t.id+'.alive'),lCross(t.z,t.r),lt(abs(sub(g('x'),t.x)),t.r),lte(add(1.8,g('dy')),t.y+.12)));}
d('laser','hit',or(...targets.map(t=>g('hit_'+t.id))));
d('ship','nextFuel',clamp(add(sub(g('fuel'),.14),choose(g('laser.hit_depot'),40,0)),0,100));
d('game','wall',or(and(sCross(-12,.38),lt(g('ship.nextAltitude'),1.52)),and(sCross(-28,.38),gte(g('ship.nextAltitude'),1.08)),and(sCross(-46,.38),lt(g('ship.nextX'),.4),lt(g('ship.nextAltitude'),2.12))));
for(const t of targets)d('game','hit_'+t.id,and(g(t.id+'.alive'),sCross(t.z,t.r),lt(abs(sub(g('ship.nextX'),t.x)),t.r+.45),lt(g('ship.nextAltitude'),t.y+.13)));
d('game','crash',or(g('wall'),...targets.map(t=>g('hit_'+t.id))));d('game','empty',lte(g('ship.nextFuel'),0));d('game','finish',lte(g('ship.nextZ'),-69));d('game','distance',mul(-1,g('ship.z')));
d('laser','launch',and(not(g('active')),lte(g('cooldown'),0),or(g('input.fire'),g('input.pulse'))));
const running=not(g('game.over'));
const score=targets.reduce((s,t)=>add(s,choose(g('laser.hit_'+t.id),t.points,0)),g('game.score'));
const operators=[{id:'flight',entity:'ship',when:running,set:{x:g('nextX'),dy:g('nextDY'),z:g('nextZ'),fuel:g('nextFuel')}},
{id:'pulse',entity:'laser',when:running,set:{x:choose(g('launch'),g('ship.x'),g('x')),dy:choose(g('launch'),g('ship.dy'),g('dy')),z:choose(g('launch'),sub(g('ship.z'),.65),choose(g('active'),g('nextZ'),g('z'))),active:choose(g('launch'),true,and(g('active'),not(g('hit')),gte(g('nextZ'),-72),gte(g('nextZ'),sub(g('ship.z'),19)))),cooldown:choose(g('launch'),8,max(0,sub(g('cooldown'),1)))}},
...targets.map(t=>({id:'hit-'+t.id,entity:t.id,when:and(running,g('laser.hit_'+t.id)),set:{alive:false}})),
{id:'mission',entity:'game',when:running,set:{score,over:or(g('crash'),g('empty'),g('finish')),status:choose(g('crash'),'COLISÃO',choose(g('empty'),'SEM COMBUSTÍVEL',choose(g('finish'),'MISSÃO COMPLETA','EM VOO')))}}];
system.define({version:'spatialseed.system/1',id:'orbital-corridor',timeUnit:'step',entities,inputs:[{ref:'input.x',kind:'axis'},{ref:'input.y',kind:'axis'},{ref:'input.fire',kind:'button'},{ref:'input.pulse',kind:'button'}],derived,operators,events:[],relations:[]});
```


---

## Fonte gerada: `examples/catalogs/orbital.stage.json`

```json
{
  "version": "spatialseed.stage/1",
  "title": "Corredor orbital · voo direto",
  "entry": [
    0,
    1.8,
    0
  ],
  "context": {},
  "geometry": "program\n// Independent authored demo: an orbital corridor, no special engine rules.\n// The entry is the reference origin of the entire example arena.\nconst p=(x,y,z)=>[entry[0]+x,entry[1]+y-1.8,entry[2]+z];\nconst box=(name,x,y,z,size,color)=>spatial.create('box',{name,position:p(x,y,z),size,color,collisionMode:'none'});\n// segmented floor improves both the depth-sorted SVG and perception of motion\nfor(let i=0;i<12;i++){\n  box('Convés '+i,0,-.13,-i*6-2,[8.6,.18,5.96],i%2?'#354b58':'#405562');\n  for(const x of [-4.35,4.35])box('Lateral',x,.12,-i*6-2,[.24,.5,5.95],'#526d7a');\n  for(const x of [-3,0,3])box('Marca',x,-.025,-i*6,[.07,.015,1.5],'#7994a2');\n}\nbox('Barreira alta a ultrapassar',0,.65,-12,[8.4,1.3,.35],'#ad5c49');\nbox('Sinal superior',0,1.32,-12,[8.4,.05,.4],'#f1a078');\nbox('Pórtico inferior',0,2.15,-28,[8.4,1.7,.35],'#447b8d');\nbox('Sinal inferior',0,1.29,-28,[8.4,.05,.4],'#73d7ed');\nbox('Barreira lateral esquerda',-2,.95,-46,[4.2,1.9,.35],'#ad5c49');\nconst t1=box('Alvo A',-2,.5,-19,[.9,1,.9],'#c68f49');\nconst t2=box('Alvo B',2,.5,-37,[.9,1,.9],'#c68f49');\nconst depot=box('Reserva de combustível',0,.4,-55,[1,.8,1],'#42a579');\nconst ship=box('Nave · fuselagem',0,1.8,0,[.50,.22,.85],'#d2e8ef');\nconst nose=spatial.create('cone',{name:'Nave · proa',position:p(0,1.8,-.55),radius:.25,height:.65,radialSegments:4,rotation:[sin(-pi/4),0,0,cos(-pi/4)],color:'#83bed7',collisionMode:'none'});\nconst wing=box('Nave · asas',0,1.77,.12,[1.22,.08,.43],'#8fc7dd');\nconst cabin=box('Nave · cabine',0,1.95,-.05,[.26,.18,.38],'#305e84');\nconst shadow=box('Sombra altimétrica',0,.035,0,[1.12,.025,.73],'#18252f');\nconst laser=box('Pulso',0,1.8,0,[.07,.07,.65],'#ffea68');\nconst motion=['ship.x','ship.dy','ship.z'];\nreturn {version:'spatialseed.stage-presentation/1',direct:true,player:ship,intervalMs:40,svgPreview:true,stopWhen:'game.over',\n  camera:{eye:[8,8,12],look:[0,-.6,-6],follow:[false,false,true],fov:42},\n  inputs:[{channel:'strafe',ref:'input.x'},{channel:'forward',ref:'input.y'},{channel:'jump',ref:'input.fire'},{channel:'jumpPressed',ref:'input.pulse'}],actionLabels:{jump:'Disparar'},\n  controls:[{id:'power',label:'Iniciar / pausar',action:'toggle'},{id:'reset',label:'Reiniciar missão',action:'reset'}],\n  bindings:[...([ship,nose,wing,cabin].map(target=>({target,translate:motion}))),{target:shadow,translate:['ship.x',0,'ship.z']},{target:laser,translate:['laser.x','laser.dy','laser.z'],visible:'laser.active'},{target:t1,visible:'t1.alive'},{target:t2,visible:'t2.alive'},{target:depot,visible:'depot.alive'}],\n  meters:[{label:'Combustível',ref:'ship.fuel'},{label:'Altitude',ref:'ship.altitude'},{label:'Pontos',ref:'game.score'},{label:'Missão',ref:'game.status'},{label:'Distância',ref:'game.distance'}]};\n",
  "system": "program\n// Arcade example; all flight, fuel, laser and analytic hit rules are authored here.\nconst g=k=>['get',k],add=(a,b)=>['add',a,b],sub=(a,b)=>['sub',a,b],mul=(a,b)=>['mul',a,b],min=(a,b)=>['min',a,b],max=(a,b)=>['max',a,b];\nconst and=(...v)=>['and',...v],or=(...v)=>['or',...v],lt=(a,b)=>['lt',a,b],lte=(a,b)=>['lte',a,b],gte=(a,b)=>['gte',a,b],not=a=>['not',a],choose=(c,a,b)=>['if',c,a,b],abs=a=>choose(lt(a,0),mul(-1,a),a);\nconst clamp=(a,l,h)=>min(h,max(l,a));\nconst targets=[{id:'t1',x:-2,z:-19,r:.7,y:1,points:250},{id:'t2',x:2,z:-37,r:.7,y:1,points:250},{id:'depot',x:0,z:-55,r:.8,y:.8,points:500}];\nconst entities=[{id:'input',state:{x:0,y:0,fire:false,pulse:false}},{id:'ship',state:{x:0,dy:0,z:0,fuel:100}},{id:'laser',state:{x:0,dy:0,z:0,active:false,cooldown:0}},{id:'game',state:{score:0,over:false,status:'EM VOO'}},...targets.map(t=>({id:t.id,state:{alive:true}}))];\nconst derived=[];const d=(entity,field,expr)=>derived.push({entity,field,expr});\nd('ship','altitude',add(1.8,g('dy')));d('ship','nextX',clamp(add(g('x'),mul(.12,g('input.x'))),-3.45,3.45));d('ship','nextDY',clamp(add(g('dy'),mul(.075,g('input.y'))),-1.45,1.2));d('ship','nextZ',sub(g('z'),.12));d('ship','nextAltitude',add(1.8,g('nextDY')));\nconst crosses=(old,next,z,r)=>and(gte(old,z-r),lte(next,z+r));\nconst sCross=(z,r)=>crosses(g('ship.z'),g('ship.nextZ'),z,r);\nconst lCross=(z,r)=>crosses(g('laser.z'),g('laser.nextZ'),z,r);\nd('laser','nextZ',sub(g('z'),.72));\nfor(const t of targets){d('laser','hit_'+t.id,and(g('active'),g(t.id+'.alive'),lCross(t.z,t.r),lt(abs(sub(g('x'),t.x)),t.r),lte(add(1.8,g('dy')),t.y+.12)));}\nd('laser','hit',or(...targets.map(t=>g('hit_'+t.id))));\nd('ship','nextFuel',clamp(add(sub(g('fuel'),.14),choose(g('laser.hit_depot'),40,0)),0,100));\nd('game','wall',or(and(sCross(-12,.38),lt(g('ship.nextAltitude'),1.52)),and(sCross(-28,.38),gte(g('ship.nextAltitude'),1.08)),and(sCross(-46,.38),lt(g('ship.nextX'),.4),lt(g('ship.nextAltitude'),2.12))));\nfor(const t of targets)d('game','hit_'+t.id,and(g(t.id+'.alive'),sCross(t.z,t.r),lt(abs(sub(g('ship.nextX'),t.x)),t.r+.45),lt(g('ship.nextAltitude'),t.y+.13)));\nd('game','crash',or(g('wall'),...targets.map(t=>g('hit_'+t.id))));d('game','empty',lte(g('ship.nextFuel'),0));d('game','finish',lte(g('ship.nextZ'),-69));d('game','distance',mul(-1,g('ship.z')));\nd('laser','launch',and(not(g('active')),lte(g('cooldown'),0),or(g('input.fire'),g('input.pulse'))));\nconst running=not(g('game.over'));\nconst score=targets.reduce((s,t)=>add(s,choose(g('laser.hit_'+t.id),t.points,0)),g('game.score'));\nconst operators=[{id:'flight',entity:'ship',when:running,set:{x:g('nextX'),dy:g('nextDY'),z:g('nextZ'),fuel:g('nextFuel')}},\n{id:'pulse',entity:'laser',when:running,set:{x:choose(g('launch'),g('ship.x'),g('x')),dy:choose(g('launch'),g('ship.dy'),g('dy')),z:choose(g('launch'),sub(g('ship.z'),.65),choose(g('active'),g('nextZ'),g('z'))),active:choose(g('launch'),true,and(g('active'),not(g('hit')),gte(g('nextZ'),-72),gte(g('nextZ'),sub(g('ship.z'),19)))),cooldown:choose(g('launch'),8,max(0,sub(g('cooldown'),1)))}},\n...targets.map(t=>({id:'hit-'+t.id,entity:t.id,when:and(running,g('laser.hit_'+t.id)),set:{alive:false}})),\n{id:'mission',entity:'game',when:running,set:{score,over:or(g('crash'),g('empty'),g('finish')),status:choose(g('crash'),'COLISÃO',choose(g('empty'),'SEM COMBUSTÍVEL',choose(g('finish'),'MISSÃO COMPLETA','EM VOO')))}}];\nsystem.define({version:'spatialseed.system/1',id:'orbital-corridor',timeUnit:'step',entities,inputs:[{ref:'input.x',kind:'axis'},{ref:'input.y',kind:'axis'},{ref:'input.fire',kind:'button'},{ref:'input.pulse',kind:'button'}],derived,operators,events:[],relations:[]});\n"
}
```


# Apêndice de geometria: implementação dos providers (referência técnica, não permissão)


---

## Fonte: `packages/geometry-registry/src/createDefaultGeometryRegistry.js`

```javascript
import { GeometryRegistry } from "./GeometryRegistry.js";
import { BoxGeometryProvider } from "./providers/BoxGeometryProvider.js";
import { SphereGeometryProvider } from "./providers/SphereGeometryProvider.js";
import { CylinderGeometryProvider } from "./providers/CylinderGeometryProvider.js";
import { PlaneGeometryProvider } from "./providers/PlaneGeometryProvider.js";
import { PolygonGeometryProvider } from "./providers/PolygonGeometryProvider.js";
import {
  THREE_PRIMITIVE_GEOMETRY_PROVIDERS
} from "./providers/ThreePrimitiveGeometryProviders.js";
import { LatheGeometryProvider } from "./providers/LatheGeometryProvider.js";
import { TubeGeometryProvider } from "./providers/TubeGeometryProvider.js";
import { ShapeGeometryProvider } from "./providers/ShapeGeometryProvider.js";
import { ExtrudeGeometryProvider } from "./providers/ExtrudeGeometryProvider.js";
import { PolyhedronGeometryProvider } from "./providers/PolyhedronGeometryProvider.js";
import { BufferGeometryProvider } from "./providers/BufferGeometryProvider.js";
import { StrokeBundleGeometryProvider } from "./providers/StrokeBundleGeometryProvider.js?build=20260801-0045a1";

export function createDefaultGeometryRegistry() {
  const registry = new GeometryRegistry()
    .register(BoxGeometryProvider)
    .register(SphereGeometryProvider)
    .register(CylinderGeometryProvider)
    .register(PlaneGeometryProvider)
    .register(PolygonGeometryProvider);

  for (const provider of THREE_PRIMITIVE_GEOMETRY_PROVIDERS) {
    registry.register(provider);
  }

  return registry
    .register(LatheGeometryProvider)
    .register(TubeGeometryProvider)
    .register(ShapeGeometryProvider)
    .register(ExtrudeGeometryProvider)
    .register(PolyhedronGeometryProvider)
    .register(BufferGeometryProvider)
    .register(StrokeBundleGeometryProvider);
}
```


---

## Fonte: `packages/geometry-registry/src/providers/BoxGeometryProvider.js`

```javascript
import * as THREE from "three";
import { vector } from "./ProviderTools.js";

export const BoxGeometryProvider = Object.freeze({
  type: "box",
  topology: "closed-solid",
  label: "Caixa",
  parameters: Object.freeze([
    Object.freeze({
      id: "size",
      label: "Dimensões",
      type: "vector3",
      default: [1, 1, 1],
      minimum: 0.001
    }),
    Object.freeze({
      id: "segments",
      label: "Segmentos XYZ",
      type: "integer-vector3",
      default: [1, 1, 1],
      minimum: 1
    })
  ]),

  normalize(input = {}) {
    return Object.freeze({
      type: "box",
      size: vector(input.size, 3, [1, 1, 1], {
        name: "size",
        positiveValues: true
      }),
      segments: vector(input.segments, 3, [1, 1, 1], {
        name: "segments",
        integerValues: true,
        minimum: 1
      })
    });
  },

  key(descriptor) {
    return [...descriptor.size, ...descriptor.segments].join(",");
  },

  create(descriptor) {
    return new THREE.BoxGeometry(
      ...descriptor.size,
      ...descriptor.segments
    );
  }
});
```


---

## Fonte: `packages/geometry-registry/src/providers/BufferGeometryProvider.js`

```javascript
import * as THREE from "three";
import {
  flatten,
  integerArray,
  optionalPoints2,
  optionalPoints3,
  points3
} from "./ProviderTools.js";
import {
  classifyBufferRenderProfile,
  normalizeBufferRenderProfile
} from "../BufferRenderProfile.js";

const DEFAULT_POSITIONS = Object.freeze([
  [-1, 0, 0],
  [1, 0, 0],
  [0, 1, 0]
]);
const DEFAULT_INDICES = Object.freeze([0, 1, 2]);

export const BufferGeometryProvider = Object.freeze({
  type: "buffer",
  topology: "open-surface",
  label: "Malha BufferGeometry",
  parameters: Object.freeze([
    Object.freeze({id:"positions",label:"Posições [[x,y,z],...]",type:"json",default:DEFAULT_POSITIONS}),
    Object.freeze({id:"indices",label:"Índices [a,b,c,...]",type:"json",default:DEFAULT_INDICES}),
    Object.freeze({id:"normals",label:"Normais [[x,y,z],...] ou []",type:"json",default:[]}),
    Object.freeze({id:"uvs",label:"UVs [[u,v],...] ou []",type:"json",default:[]}),
    Object.freeze({id:"edges",label:"Arestas soltas [[a,b],...]",type:"json",default:[]})
  ]),

  normalize(input = {}) {
    const positions = points3(input.positions, "positions", {
      minimum: 0,
      fallback: DEFAULT_POSITIONS
    });
    const indices = integerArray(input.indices, "indices", {
      minimumLength: 0,
      multipleOf: 3,
      fallback: DEFAULT_INDICES
    });
    const normals = optionalPoints3(input.normals, "normals");
    const uvs = optionalPoints2(input.uvs, "uvs");
    const edges = normalizeEdges(input.edges, positions.length);
    const renderProfile = normalizeBufferRenderProfile(input.renderProfile) ??
      classifyBufferRenderProfile({ positions, indices });

    if (normals.length && normals.length !== positions.length) {
      throw new RangeError("normals deve ter a mesma quantidade de positions.");
    }
    if (uvs.length && uvs.length !== positions.length) {
      throw new RangeError("uvs deve ter a mesma quantidade de positions.");
    }
    for (const index of indices) {
      if (index >= positions.length) {
        throw new RangeError(
          `Índice ${index} excede os ${positions.length} vértices disponíveis.`
        );
      }
    }

    return Object.freeze({
      type: "buffer",
      positions,
      indices,
      normals,
      uvs,
      edges,
      renderProfile
    });
  },

  create(descriptor) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(flatten(descriptor.positions), 3)
    );
    // A lista vazia é explícita: nenhuma face. Sem index, Three interpreta
    // grupos de três posições como triângulos, mesmo para um grafo de arestas.
    geometry.setIndex(descriptor.indices);
    if (descriptor.normals.length) {
      geometry.setAttribute(
        "normal",
        new THREE.Float32BufferAttribute(flatten(descriptor.normals), 3)
      );
    } else {
      geometry.computeVertexNormals();
    }
    if (descriptor.uvs.length) {
      geometry.setAttribute(
        "uv",
        new THREE.Float32BufferAttribute(flatten(descriptor.uvs), 2)
      );
    }
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return geometry;
  }
});

function normalizeEdges(value, vertexCount) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new TypeError("edges deve formar uma lista.");
  const unique = new Map();
  value.forEach((edge, index) => {
    if (!Array.isArray(edge) || edge.length !== 2) {
      throw new TypeError(`edges[${index}] deve conter dois índices.`);
    }
    const [a, b] = edge.map(Number);
    for (const vertex of [a, b]) {
      if (!Number.isInteger(vertex) || vertex < 0 || vertex >= vertexCount) {
        throw new RangeError(`Índice inválido em edges[${index}]: ${vertex}.`);
      }
    }
    if (a === b) return;
    const left = Math.min(a, b);
    const right = Math.max(a, b);
    unique.set(`${left}:${right}`, [left, right]);
  });
  return [...unique.values()].sort((left, right) =>
    left[0] - right[0] || left[1] - right[1]
  );
}
```


---

## Fonte: `packages/geometry-registry/src/providers/CylinderGeometryProvider.js`

```javascript
import * as THREE from "three";
import {
  canonicalDegrees,
  integerAtLeast,
  nonNegative,
  positive,
  positiveDegrees,
  radians
} from "./ProviderTools.js";

export const CylinderGeometryProvider = Object.freeze({
  type: "cylinder",
  topology: "closed-solid",
  label: "Cilindro",
  parameters: Object.freeze([
    Object.freeze({id:"radiusTop",label:"Raio superior",type:"number",default:1,minimum:0}),
    Object.freeze({id:"radiusBottom",label:"Raio inferior",type:"number",default:1,minimum:0}),
    Object.freeze({id:"height",label:"Altura",type:"number",default:2,minimum:0.001}),
    Object.freeze({id:"radialSegments",label:"Segmentos radiais",type:"integer",default:24,minimum:3}),
    Object.freeze({id:"heightSegments",label:"Segmentos de altura",type:"integer",default:1,minimum:1}),
    Object.freeze({id:"openEnded",label:"Extremidades abertas",type:"boolean",default:false}),
    Object.freeze({id:"thetaStartDeg",label:"Ângulo inicial (°)",type:"number",default:0}),
    Object.freeze({id:"thetaLengthDeg",label:"Extensão angular (°)",type:"number",default:360,minimum:0.001,maximum:360})
  ]),

  normalize(input = {}) {
    return Object.freeze({
      type: "cylinder",
      radiusTop: nonNegative(input.radiusTop ?? input.radius ?? 1, "radiusTop"),
      radiusBottom: nonNegative(input.radiusBottom ?? input.radius ?? 1, "radiusBottom"),
      height: positive(input.height ?? 2, "height"),
      radialSegments: integerAtLeast(input.radialSegments ?? 24, 3, "radialSegments"),
      heightSegments: integerAtLeast(input.heightSegments ?? 1, 1, "heightSegments"),
      openEnded: Boolean(input.openEnded ?? false),
      thetaStartDeg: canonicalDegrees(input.thetaStartDeg ?? 0, "thetaStartDeg"),
      thetaLengthDeg: positiveDegrees(input.thetaLengthDeg ?? 360, "thetaLengthDeg")
    });
  },

  key(descriptor) {
    return [
      descriptor.radiusTop,
      descriptor.radiusBottom,
      descriptor.height,
      descriptor.radialSegments,
      descriptor.heightSegments,
      descriptor.openEnded ? 1 : 0,
      descriptor.thetaStartDeg,
      descriptor.thetaLengthDeg
    ].join(",");
  },

  create(descriptor) {
    return new THREE.CylinderGeometry(
      descriptor.radiusTop,
      descriptor.radiusBottom,
      descriptor.height,
      descriptor.radialSegments,
      descriptor.heightSegments,
      descriptor.openEnded,
      radians(descriptor.thetaStartDeg),
      radians(descriptor.thetaLengthDeg)
    );
  }
});
```


---

## Fonte: `packages/geometry-registry/src/providers/ExtrudeGeometryProvider.js`

```javascript
import * as THREE from "three";
import {
  finite,
  holes2,
  integerAtLeast,
  nonNegative,
  points2,
  positive
} from "./ProviderTools.js";
import {
  createShape,
  DEFAULT_SHAPE_CONTOUR
} from "./ShapeGeometryProvider.js";

export const ExtrudeGeometryProvider = Object.freeze({
  type: "extrude",
  topology: "closed-solid",
  label: "Extrusão",
  parameters: Object.freeze([
    Object.freeze({id:"contour",label:"Contorno [[x,y],...]",type:"json",default:DEFAULT_SHAPE_CONTOUR}),
    Object.freeze({id:"holes",label:"Furos [[[x,y],...],...]",type:"json",default:[]}),
    Object.freeze({id:"depth",label:"Profundidade",type:"number",default:1,minimum:0.001}),
    Object.freeze({id:"steps",label:"Passos",type:"integer",default:1,minimum:1}),
    Object.freeze({id:"curveSegments",label:"Segmentos de curva",type:"integer",default:12,minimum:1}),
    Object.freeze({id:"bevelEnabled",label:"Bisel",type:"boolean",default:true}),
    Object.freeze({id:"bevelThickness",label:"Espessura do bisel",type:"number",default:0.2,minimum:0}),
    Object.freeze({id:"bevelSize",label:"Tamanho do bisel",type:"number",default:0.1,minimum:0}),
    Object.freeze({id:"bevelOffset",label:"Deslocamento do bisel",type:"number",default:0}),
    Object.freeze({id:"bevelSegments",label:"Segmentos do bisel",type:"integer",default:3,minimum:0})
  ]),

  normalize(input = {}) {
    return Object.freeze({
      type: "extrude",
      contour: points2(input.contour, "contour", {
        minimum: 3,
        fallback: DEFAULT_SHAPE_CONTOUR
      }),
      holes: holes2(input.holes, "holes"),
      depth: positive(input.depth ?? 1, "depth"),
      steps: integerAtLeast(input.steps ?? 1, 1, "steps"),
      curveSegments: integerAtLeast(input.curveSegments ?? 12, 1, "curveSegments"),
      bevelEnabled: Boolean(input.bevelEnabled ?? true),
      bevelThickness: nonNegative(input.bevelThickness ?? 0.2, "bevelThickness"),
      bevelSize: nonNegative(input.bevelSize ?? 0.1, "bevelSize"),
      bevelOffset: finite(input.bevelOffset ?? 0, "bevelOffset"),
      bevelSegments: integerAtLeast(input.bevelSegments ?? 3, 0, "bevelSegments")
    });
  },

  create(descriptor) {
    return new THREE.ExtrudeGeometry(
      createShape(descriptor.contour, descriptor.holes),
      {
        depth: descriptor.depth,
        steps: descriptor.steps,
        curveSegments: descriptor.curveSegments,
        bevelEnabled: descriptor.bevelEnabled,
        bevelThickness: descriptor.bevelThickness,
        bevelSize: descriptor.bevelSize,
        bevelOffset: descriptor.bevelOffset,
        bevelSegments: descriptor.bevelSegments
      }
    );
  }
});
```


---

## Fonte: `packages/geometry-registry/src/providers/LatheGeometryProvider.js`

```javascript
import * as THREE from "three";
import {
  canonicalDegrees,
  integerAtLeast,
  points2,
  positiveDegrees,
  radians
} from "./ProviderTools.js";

const DEFAULT_POINTS = Object.freeze([
  [0, -1],
  [0.7, -0.8],
  [1, 0],
  [0.7, 0.8],
  [0, 1]
]);

export const LatheGeometryProvider = Object.freeze({
  type: "lathe",
  topology: "open-surface",
  label: "Superfície de revolução",
  parameters: Object.freeze([
    Object.freeze({
      id: "points",
      label: "Perfil 2D [[x,y],...]",
      type: "json",
      default: DEFAULT_POINTS
    }),
    Object.freeze({id:"segments",label:"Segmentos",type:"integer",default:32,minimum:3}),
    Object.freeze({id:"phiStartDeg",label:"Ângulo inicial (°)",type:"number",default:0}),
    Object.freeze({id:"phiLengthDeg",label:"Extensão angular (°)",type:"number",default:360,minimum:0.001,maximum:360})
  ]),

  normalize(input = {}) {
    return Object.freeze({
      type: "lathe",
      points: points2(input.points, "points", {
        minimum: 2,
        fallback: DEFAULT_POINTS
      }),
      segments: integerAtLeast(input.segments ?? 32, 3, "segments"),
      phiStartDeg: canonicalDegrees(input.phiStartDeg ?? 0, "phiStartDeg"),
      phiLengthDeg: positiveDegrees(input.phiLengthDeg ?? 360, "phiLengthDeg")
    });
  },

  create(descriptor) {
    return new THREE.LatheGeometry(
      descriptor.points.map(([x, y]) => new THREE.Vector2(x, y)),
      descriptor.segments,
      radians(descriptor.phiStartDeg),
      radians(descriptor.phiLengthDeg)
    );
  }
});
```


---

## Fonte: `packages/geometry-registry/src/providers/PlaneGeometryProvider.js`

```javascript
import * as THREE from "three";

export const PlaneGeometryProvider = Object.freeze({
  type: "plane",
  topology: "open-surface",
  placement: "planar",
  label: "Plano",
  parameters: Object.freeze([
    Object.freeze({id:"width",label:"Largura",type:"number",default:2,minimum:0.001}),
    Object.freeze({id:"height",label:"Altura",type:"number",default:2,minimum:0.001}),
    Object.freeze({id:"widthSegments",label:"Segmentos X",type:"integer",default:1,minimum:1}),
    Object.freeze({id:"heightSegments",label:"Segmentos Y",type:"integer",default:1,minimum:1})
  ]),

  normalize(input = {}) {
    return Object.freeze({
      type: "plane",
      width: positive(input.width ?? 2, "width"),
      height: positive(input.height ?? 2, "height"),
      widthSegments: integerAtLeast(
        input.widthSegments ?? 1,
        1,
        "widthSegments"
      ),
      heightSegments: integerAtLeast(
        input.heightSegments ?? 1,
        1,
        "heightSegments"
      )
    });
  },

  key(descriptor) {
    return [
      descriptor.width,
      descriptor.height,
      descriptor.widthSegments,
      descriptor.heightSegments
    ].join(",");
  },

  create(descriptor) {
    return new THREE.PlaneGeometry(
      descriptor.width,
      descriptor.height,
      descriptor.widthSegments,
      descriptor.heightSegments
    );
  }
});

function positive(value, name) {
  const number = Number(value);

  if (!Number.isFinite(number) || number <= 0) {
    throw new RangeError(`${name} deve ser positivo.`);
  }

  return number;
}

function integerAtLeast(value, minimum, name) {
  const number = Number(value);

  if (!Number.isInteger(number) || number < minimum) {
    throw new RangeError(
      `${name} deve ser inteiro maior ou igual a ${minimum}.`
    );
  }

  return number;
}
```


---

## Fonte: `packages/geometry-registry/src/providers/PolygonGeometryProvider.js`

```javascript
import * as THREE from "three";

export const PolygonGeometryProvider = Object.freeze({
  type: "polygon",
  topology: "open-surface",
  placement: "planar",
  label: "Polígono regular",
  parameters: Object.freeze([
    Object.freeze({id:"sides",label:"Lados",type:"integer",default:6,minimum:3}),
    Object.freeze({id:"radius",label:"Raio",type:"number",default:1,minimum:0.001}),
    Object.freeze({id:"startAngleDeg",label:"Ângulo inicial (°)",type:"number",default:0})
  ]),

  normalize(input = {}) {
    return Object.freeze({
      type: "polygon",
      sides: integerAtLeast(input.sides ?? 6,3,"sides"),
      radius: positive(input.radius ?? 1,"radius"),
      startAngleDeg:canonicalAngle(
        input.startAngleDeg ?? 0,
        "startAngleDeg"
      )
    });
  },

  key(descriptor) {
    return [
      descriptor.sides,
      descriptor.radius,
      descriptor.startAngleDeg
    ].join(",");
  },

  create(descriptor) {
    return new THREE.CircleGeometry(
      descriptor.radius,
      descriptor.sides,
      THREE.MathUtils.degToRad(descriptor.startAngleDeg),
      Math.PI*2
    );
  }
});

function positive(value, name) {
  const number=Number(value);
  if (!Number.isFinite(number) || number <= 0) {
    throw new RangeError(`${name} deve ser positivo.`);
  }
  return number;
}

function integerAtLeast(value, minimum, name) {
  const number=Number(value);
  if (!Number.isInteger(number) || number < minimum) {
    throw new RangeError(
      `${name} deve ser inteiro maior ou igual a ${minimum}.`
    );
  }
  return number;
}

function canonicalAngle(value, name) {
  const number=Number(value);
  if (!Number.isFinite(number)) throw new TypeError(`${name} inválido.`);
  const result=((number%360)+360)%360;
  return Object.is(result,-0) ? 0 : result;
}
```


---

## Fonte: `packages/geometry-registry/src/providers/PolyhedronGeometryProvider.js`

```javascript
import * as THREE from "three";
import {
  flatten,
  integerArray,
  integerAtLeast,
  points3,
  positive
} from "./ProviderTools.js";

const DEFAULT_VERTICES = Object.freeze([
  [1, 1, 1],
  [-1, -1, 1],
  [-1, 1, -1],
  [1, -1, -1]
]);
const DEFAULT_INDICES = Object.freeze([
  2, 1, 0,
  0, 3, 2,
  1, 3, 0,
  2, 3, 1
]);

export const PolyhedronGeometryProvider = Object.freeze({
  type: "polyhedron",
  topology: "closed-solid",
  label: "Poliedro genérico",
  parameters: Object.freeze([
    Object.freeze({id:"vertices",label:"Vértices [[x,y,z],...]",type:"json",default:DEFAULT_VERTICES}),
    Object.freeze({id:"indices",label:"Triângulos [a,b,c,...]",type:"json",default:DEFAULT_INDICES}),
    Object.freeze({id:"radius",label:"Raio",type:"number",default:1,minimum:0.001}),
    Object.freeze({id:"detail",label:"Subdivisões",type:"integer",default:0,minimum:0})
  ]),

  normalize(input = {}) {
    const vertices = points3(input.vertices, "vertices", {
      minimum: 4,
      fallback: DEFAULT_VERTICES
    });
    const indices = integerArray(input.indices, "indices", {
      minimumLength: 3,
      multipleOf: 3,
      fallback: DEFAULT_INDICES
    });
    validateIndices(indices, vertices.length);
    return Object.freeze({
      type: "polyhedron",
      vertices,
      indices,
      radius: positive(input.radius ?? 1, "radius"),
      detail: integerAtLeast(input.detail ?? 0, 0, "detail")
    });
  },

  create(descriptor) {
    return new THREE.PolyhedronGeometry(
      flatten(descriptor.vertices),
      descriptor.indices,
      descriptor.radius,
      descriptor.detail
    );
  }
});

function validateIndices(indices, vertexCount) {
  for (const index of indices) {
    if (index >= vertexCount) {
      throw new RangeError(
        `Índice ${index} excede os ${vertexCount} vértices disponíveis.`
      );
    }
  }
}
```


---

## Fonte: `packages/geometry-registry/src/providers/ProviderTools.js`

```javascript
export function finite(value, name) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    throw new TypeError(`${name} inválido.`);
  }
  return number;
}

export function positive(value, name) {
  const number = finite(value, name);
  if (number <= 0) {
    throw new RangeError(`${name} deve ser positivo.`);
  }
  return number;
}

export function nonNegative(value, name) {
  const number = finite(value, name);
  if (number < 0) {
    throw new RangeError(`${name} não pode ser negativo.`);
  }
  return number;
}

export function integerAtLeast(value, minimum, name) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < minimum) {
    throw new RangeError(
      `${name} deve ser inteiro maior ou igual a ${minimum}.`
    );
  }
  return number;
}

export function canonicalDegrees(value, name) {
  const number = finite(value, name);
  const result = ((number % 360) + 360) % 360;
  return Object.is(result, -0) ? 0 : result;
}

export function positiveDegrees(value, name, { maximum = 360 } = {}) {
  const number = positive(value, name);
  if (number > maximum) {
    throw new RangeError(`${name} não pode exceder ${maximum} graus.`);
  }
  return number;
}

export function vector(value, length, fallback, {
  name = "vetor",
  positiveValues = false,
  integerValues = false,
  minimum = 0
} = {}) {
  const source = value === undefined ? fallback : value;
  if (!Array.isArray(source) || source.length !== length) {
    throw new TypeError(`${name} deve conter ${length} valores.`);
  }
  return source.map((component, index) => {
    const label = `${name}[${index}]`;
    if (integerValues) {
      return integerAtLeast(component, minimum, label);
    }
    return positiveValues
      ? positive(component, label)
      : finite(component, label);
  });
}

export function points2(value, name, { minimum = 2, fallback = null } = {}) {
  const source = value === undefined ? fallback : value;
  if (!Array.isArray(source) || source.length < minimum) {
    throw new TypeError(`${name} deve conter ao menos ${minimum} pontos 2D.`);
  }
  return source.map((point, index) =>
    vector(point, 2, null, { name: `${name}[${index}]` })
  );
}

export function points3(value, name, { minimum = 2, fallback = null } = {}) {
  const source = value === undefined ? fallback : value;
  if (!Array.isArray(source) || source.length < minimum) {
    throw new TypeError(`${name} deve conter ao menos ${minimum} pontos 3D.`);
  }
  return source.map((point, index) =>
    vector(point, 3, null, { name: `${name}[${index}]` })
  );
}

export function optionalPoints2(value, name) {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value) && value.length === 0) return [];
  return points2(value, name, { minimum: 1 });
}

export function optionalPoints3(value, name) {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value) && value.length === 0) return [];
  return points3(value, name, { minimum: 1 });
}

export function holes2(value, name = "holes") {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    throw new TypeError(`${name} deve formar uma lista de contornos.`);
  }
  return value.map((hole, index) =>
    points2(hole, `${name}[${index}]`, { minimum: 3 })
  );
}

export function integerArray(value, name, {
  minimumLength = 0,
  minimumValue = 0,
  multipleOf = null,
  fallback = null
} = {}) {
  const source = value === undefined ? fallback : value;
  if (!Array.isArray(source) || source.length < minimumLength) {
    throw new TypeError(
      `${name} deve conter ao menos ${minimumLength} inteiros.`
    );
  }
  if (multipleOf && source.length % multipleOf !== 0) {
    throw new RangeError(
      `${name} deve ter quantidade múltipla de ${multipleOf}.`
    );
  }
  return source.map((item, index) =>
    integerAtLeast(item, minimumValue, `${name}[${index}]`)
  );
}

export function enumValue(value, allowed, fallback, name) {
  const normalized = String(value ?? fallback).trim().toLowerCase();
  if (!allowed.includes(normalized)) {
    throw new RangeError(
      `${name} deve ser um de: ${allowed.join(", ")}.`
    );
  }
  return normalized;
}

export function radians(degrees) {
  return Number(degrees) * Math.PI / 180;
}

export function flatten(points) {
  return points.flatMap(point => [...point]);
}
```


---

## Fonte: `packages/geometry-registry/src/providers/ShapeGeometryProvider.js`

```javascript
import * as THREE from "three";
import {
  holes2,
  integerAtLeast,
  points2
} from "./ProviderTools.js";

export const DEFAULT_SHAPE_CONTOUR = Object.freeze([
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1]
]);

export const ShapeGeometryProvider = Object.freeze({
  type: "shape",
  topology: "open-surface",
  placement: "planar",
  label: "Forma 2D",
  parameters: Object.freeze([
    Object.freeze({
      id: "contour",
      label: "Contorno [[x,y],...]",
      type: "json",
      default: DEFAULT_SHAPE_CONTOUR
    }),
    Object.freeze({
      id: "holes",
      label: "Furos [[[x,y],...],...]",
      type: "json",
      default: []
    }),
    Object.freeze({id:"curveSegments",label:"Segmentos de curva",type:"integer",default:12,minimum:1})
  ]),

  normalize(input = {}) {
    return Object.freeze({
      type: "shape",
      contour: points2(input.contour, "contour", {
        minimum: 3,
        fallback: DEFAULT_SHAPE_CONTOUR
      }),
      holes: holes2(input.holes, "holes"),
      curveSegments: integerAtLeast(input.curveSegments ?? 12, 1, "curveSegments")
    });
  },

  create(descriptor) {
    return new THREE.ShapeGeometry(
      createShape(descriptor.contour, descriptor.holes),
      descriptor.curveSegments
    );
  }
});

export function createShape(contour, holes) {
  const shape = new THREE.Shape();
  tracePath(shape, contour);
  for (const holePoints of holes) {
    const hole = new THREE.Path();
    tracePath(hole, holePoints);
    shape.holes.push(hole);
  }
  return shape;
}

function tracePath(path, points) {
  path.moveTo(...points[0]);
  for (const point of points.slice(1)) path.lineTo(...point);
  path.closePath();
}
```


---

## Fonte: `packages/geometry-registry/src/providers/SphereGeometryProvider.js`

```javascript
import * as THREE from "three";
import {
  canonicalDegrees,
  integerAtLeast,
  positive,
  positiveDegrees,
  radians
} from "./ProviderTools.js";

export const SphereGeometryProvider = Object.freeze({
  type: "sphere",
  topology: "closed-solid",
  label: "Esfera",
  parameters: Object.freeze([
    Object.freeze({id:"radius",label:"Raio",type:"number",default:1,minimum:0.001}),
    Object.freeze({id:"widthSegments",label:"Segmentos horizontais",type:"integer",default:24,minimum:3}),
    Object.freeze({id:"heightSegments",label:"Segmentos verticais",type:"integer",default:16,minimum:2}),
    Object.freeze({id:"phiStartDeg",label:"Início horizontal (°)",type:"number",default:0}),
    Object.freeze({id:"phiLengthDeg",label:"Extensão horizontal (°)",type:"number",default:360,minimum:0.001,maximum:360}),
    Object.freeze({id:"thetaStartDeg",label:"Início vertical (°)",type:"number",default:0}),
    Object.freeze({id:"thetaLengthDeg",label:"Extensão vertical (°)",type:"number",default:180,minimum:0.001,maximum:180})
  ]),

  normalize(input = {}) {
    return Object.freeze({
      type: "sphere",
      radius: positive(input.radius ?? 1, "radius"),
      widthSegments: integerAtLeast(input.widthSegments ?? 24, 3, "widthSegments"),
      heightSegments: integerAtLeast(input.heightSegments ?? 16, 2, "heightSegments"),
      phiStartDeg: canonicalDegrees(input.phiStartDeg ?? 0, "phiStartDeg"),
      phiLengthDeg: positiveDegrees(input.phiLengthDeg ?? 360, "phiLengthDeg"),
      thetaStartDeg: canonicalDegrees(input.thetaStartDeg ?? 0, "thetaStartDeg"),
      thetaLengthDeg: positiveDegrees(
        input.thetaLengthDeg ?? 180,
        "thetaLengthDeg",
        { maximum: 180 }
      )
    });
  },

  key(descriptor) {
    return [
      descriptor.radius,
      descriptor.widthSegments,
      descriptor.heightSegments,
      descriptor.phiStartDeg,
      descriptor.phiLengthDeg,
      descriptor.thetaStartDeg,
      descriptor.thetaLengthDeg
    ].join(",");
  },

  create(descriptor) {
    return new THREE.SphereGeometry(
      descriptor.radius,
      descriptor.widthSegments,
      descriptor.heightSegments,
      radians(descriptor.phiStartDeg),
      radians(descriptor.phiLengthDeg),
      radians(descriptor.thetaStartDeg),
      radians(descriptor.thetaLengthDeg)
    );
  }
});
```


---

## Fonte: `packages/geometry-registry/src/providers/StrokeBundleGeometryProvider.js`

```javascript
import * as THREE from "three";
import {
  normalizeStrokeBundleDescriptor,
  strokeBundleStrokes
} from "../../../stroke-resources/src/index.js?build=20260801-0045a1";
import {
  TubeGeometryProvider
} from "./TubeGeometryProvider.js?build=20260731-0044a";

export const StrokeBundleGeometryProvider = Object.freeze({
  type: "stroke-bundle",
  topology: "open-surface",
  label: "Conjunto compacto de traços",
  parameters: Object.freeze([
    Object.freeze({
      id: "strokes",
      label: "Traços compactados",
      type: "json",
      default: [{
        id: "stroke-1",
        points: [[0, 0, 0], [1, 0, 0]],
        radius: 0.04,
        radialSegments: 6,
        tubularSegments: 2,
        closed: false,
        curveType: "polyline",
        tension: 0.5
      }]
    })
  ]),

  normalize(input = {}) {
    return normalizeStrokeBundleDescriptor(input);
  },

  create(descriptor) {
    const bundle = normalizeStrokeBundleDescriptor(descriptor);
    const strokes = strokeBundleStrokes(bundle);
    const parts = strokes.map(stroke =>
      TubeGeometryProvider.create({
        type: "tube",
        points: stroke.points,
        tubularSegments: stroke.tubularSegments,
        radius: stroke.radius,
        radialSegments: stroke.radialSegments,
        closed: stroke.closed,
        curveType: stroke.curveType,
        tension: stroke.tension
      })
    );
    try {
      const geometry = mergeBufferGeometries(parts);
      geometry.userData.strokeBundle = Object.freeze({
        strokeIds: Object.freeze(strokes.map(stroke => stroke.id)),
        strokeCount: bundle.strokeCount,
        pointCount: bundle.pointCount,
        chunkCount: bundle.chunks.length,
        chunks: Object.freeze(bundle.chunks.map(chunk => Object.freeze({
          id: chunk.id,
          strokeCount: chunk.strokeCount,
          pointCount: chunk.pointCount,
          estimatedBytes: chunk.estimatedBytes
        })))
      });
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      return geometry;
    } finally {
      for (const part of parts) part.dispose();
    }
  }
});

function mergeBufferGeometries(geometries) {
  if (!geometries.length) return new THREE.BufferGeometry();
  const names = Object.keys(geometries[0].attributes).sort();
  for (const geometry of geometries) {
    const current = Object.keys(geometry.attributes).sort();
    if (JSON.stringify(current) !== JSON.stringify(names)) {
      throw new Error("Traços incompatíveis para fusão geométrica.");
    }
  }
  const result = new THREE.BufferGeometry();
  const vertexOffsets = [];
  let vertexCount = 0;
  for (const geometry of geometries) {
    vertexOffsets.push(vertexCount);
    vertexCount += geometry.getAttribute("position").count;
  }

  for (const name of names) {
    const sample = geometries[0].getAttribute(name);
    const ArrayType = sample.array.constructor;
    const length = geometries.reduce(
      (total, geometry) => total + geometry.getAttribute(name).array.length,
      0
    );
    const merged = new ArrayType(length);
    let offset = 0;
    for (const geometry of geometries) {
      const attribute = geometry.getAttribute(name);
      if (attribute.itemSize !== sample.itemSize ||
          attribute.normalized !== sample.normalized ||
          attribute.array.constructor !== ArrayType) {
        throw new Error(`Atributo incompatível na fusão: ${name}.`);
      }
      merged.set(attribute.array, offset);
      offset += attribute.array.length;
    }
    result.setAttribute(
      name,
      new THREE.BufferAttribute(merged, sample.itemSize, sample.normalized)
    );
  }

  const indexed = geometries.every(geometry => Boolean(geometry.index));
  if (indexed) {
    const totalIndices = geometries.reduce(
      (total, geometry) => total + geometry.index.count,
      0
    );
    const IndexType = vertexCount > 65535 ? Uint32Array : Uint16Array;
    const indices = new IndexType(totalIndices);
    let offset = 0;
    geometries.forEach((geometry, geometryIndex) => {
      const vertexOffset = vertexOffsets[geometryIndex];
      for (let index = 0; index < geometry.index.count; index += 1) {
        indices[offset++] = geometry.index.getX(index) + vertexOffset;
      }
    });
    result.setIndex(new THREE.BufferAttribute(indices, 1));
  } else if (geometries.some(geometry => Boolean(geometry.index))) {
    throw new Error("Traços indexados e não indexados não podem ser fundidos.");
  }
  return result;
}
```


---

## Fonte: `packages/geometry-registry/src/providers/ThreePrimitiveGeometryProviders.js`

```javascript
import * as THREE from "three";
import {
  canonicalDegrees,
  integerAtLeast,
  nonNegative,
  positive,
  positiveDegrees,
  radians
} from "./ProviderTools.js";

export const CapsuleGeometryProvider = Object.freeze({
  type: "capsule",
  topology: "closed-solid",
  label: "Cápsula",
  parameters: Object.freeze([
    number("radius", "Raio", 1, 0.001),
    number("height", "Altura central", 1, 0),
    integer("capSegments", "Segmentos das calotas", 4, 1),
    integer("radialSegments", "Segmentos radiais", 16, 3),
    integer("heightSegments", "Segmentos de altura", 1, 1)
  ]),
  normalize(input = {}) {
    return Object.freeze({
      type: "capsule",
      radius: positive(input.radius ?? 1, "radius"),
      height: nonNegative(input.height ?? 1, "height"),
      capSegments: integerAtLeast(input.capSegments ?? 4, 1, "capSegments"),
      radialSegments: integerAtLeast(input.radialSegments ?? 16, 3, "radialSegments"),
      heightSegments: integerAtLeast(input.heightSegments ?? 1, 1, "heightSegments")
    });
  },
  create(descriptor) {
    return new THREE.CapsuleGeometry(
      descriptor.radius,
      descriptor.height,
      descriptor.capSegments,
      descriptor.radialSegments,
      descriptor.heightSegments
    );
  }
});

export const CircleGeometryProvider = Object.freeze({
  type: "circle",
  topology: "open-surface",
  placement: "planar",
  label: "Círculo / setor",
  parameters: Object.freeze([
    number("radius", "Raio", 1, 0.001),
    integer("segments", "Segmentos", 32, 3),
    number("thetaStartDeg", "Ângulo inicial (°)", 0),
    number("thetaLengthDeg", "Extensão angular (°)", 360, 0.001, 360)
  ]),
  normalize(input = {}) {
    return Object.freeze({
      type: "circle",
      radius: positive(input.radius ?? 1, "radius"),
      segments: integerAtLeast(input.segments ?? 32, 3, "segments"),
      thetaStartDeg: canonicalDegrees(input.thetaStartDeg ?? 0, "thetaStartDeg"),
      thetaLengthDeg: positiveDegrees(input.thetaLengthDeg ?? 360, "thetaLengthDeg")
    });
  },
  create(descriptor) {
    return new THREE.CircleGeometry(
      descriptor.radius,
      descriptor.segments,
      radians(descriptor.thetaStartDeg),
      radians(descriptor.thetaLengthDeg)
    );
  }
});

export const ConeGeometryProvider = Object.freeze({
  type: "cone",
  topology: "closed-solid",
  label: "Cone",
  parameters: Object.freeze([
    number("radius", "Raio", 1, 0.001),
    number("height", "Altura", 2, 0.001),
    integer("radialSegments", "Segmentos radiais", 24, 3),
    integer("heightSegments", "Segmentos de altura", 1, 1),
    booleanParameter("openEnded", "Base aberta", false),
    number("thetaStartDeg", "Ângulo inicial (°)", 0),
    number("thetaLengthDeg", "Extensão angular (°)", 360, 0.001, 360)
  ]),
  normalize(input = {}) {
    return Object.freeze({
      type: "cone",
      radius: positive(input.radius ?? 1, "radius"),
      height: positive(input.height ?? 2, "height"),
      radialSegments: integerAtLeast(input.radialSegments ?? 24, 3, "radialSegments"),
      heightSegments: integerAtLeast(input.heightSegments ?? 1, 1, "heightSegments"),
      openEnded: Boolean(input.openEnded ?? false),
      thetaStartDeg: canonicalDegrees(input.thetaStartDeg ?? 0, "thetaStartDeg"),
      thetaLengthDeg: positiveDegrees(input.thetaLengthDeg ?? 360, "thetaLengthDeg")
    });
  },
  create(descriptor) {
    return new THREE.ConeGeometry(
      descriptor.radius,
      descriptor.height,
      descriptor.radialSegments,
      descriptor.heightSegments,
      descriptor.openEnded,
      radians(descriptor.thetaStartDeg),
      radians(descriptor.thetaLengthDeg)
    );
  }
});

export const DodecahedronGeometryProvider = polyhedronPrimitive({
  type: "dodecahedron",
  label: "Dodecaedro",
  Geometry: THREE.DodecahedronGeometry
});

export const IcosahedronGeometryProvider = polyhedronPrimitive({
  type: "icosahedron",
  label: "Icosaedro",
  Geometry: THREE.IcosahedronGeometry
});

export const OctahedronGeometryProvider = polyhedronPrimitive({
  type: "octahedron",
  label: "Octaedro",
  Geometry: THREE.OctahedronGeometry
});

export const TetrahedronGeometryProvider = polyhedronPrimitive({
  type: "tetrahedron",
  label: "Tetraedro",
  Geometry: THREE.TetrahedronGeometry
});

export const RingGeometryProvider = Object.freeze({
  type: "ring",
  topology: "open-surface",
  placement: "planar",
  label: "Anel plano",
  parameters: Object.freeze([
    number("innerRadius", "Raio interno", 0.5, 0),
    number("outerRadius", "Raio externo", 1, 0.001),
    integer("thetaSegments", "Segmentos angulares", 32, 3),
    integer("phiSegments", "Segmentos radiais", 1, 1),
    number("thetaStartDeg", "Ângulo inicial (°)", 0),
    number("thetaLengthDeg", "Extensão angular (°)", 360, 0.001, 360)
  ]),
  normalize(input = {}) {
    const innerRadius = nonNegative(input.innerRadius ?? 0.5, "innerRadius");
    const outerRadius = positive(input.outerRadius ?? 1, "outerRadius");
    if (innerRadius >= outerRadius) {
      throw new RangeError("innerRadius deve ser menor que outerRadius.");
    }
    return Object.freeze({
      type: "ring",
      innerRadius,
      outerRadius,
      thetaSegments: integerAtLeast(input.thetaSegments ?? 32, 3, "thetaSegments"),
      phiSegments: integerAtLeast(input.phiSegments ?? 1, 1, "phiSegments"),
      thetaStartDeg: canonicalDegrees(input.thetaStartDeg ?? 0, "thetaStartDeg"),
      thetaLengthDeg: positiveDegrees(input.thetaLengthDeg ?? 360, "thetaLengthDeg")
    });
  },
  create(descriptor) {
    return new THREE.RingGeometry(
      descriptor.innerRadius,
      descriptor.outerRadius,
      descriptor.thetaSegments,
      descriptor.phiSegments,
      radians(descriptor.thetaStartDeg),
      radians(descriptor.thetaLengthDeg)
    );
  }
});

export const TorusGeometryProvider = Object.freeze({
  type: "torus",
  topology: "closed-solid",
  label: "Toro",
  parameters: Object.freeze([
    number("radius", "Raio principal", 1, 0.001),
    number("tube", "Raio do tubo", 0.4, 0.001),
    integer("radialSegments", "Segmentos radiais", 12, 3),
    integer("tubularSegments", "Segmentos tubulares", 48, 3),
    number("arcDeg", "Arco principal (°)", 360, 0.001, 360),
    number("thetaStartDeg", "Início da seção (°)", 0),
    number("thetaLengthDeg", "Extensão da seção (°)", 360, 0.001, 360)
  ]),
  normalize(input = {}) {
    return Object.freeze({
      type: "torus",
      radius: positive(input.radius ?? 1, "radius"),
      tube: positive(input.tube ?? 0.4, "tube"),
      radialSegments: integerAtLeast(input.radialSegments ?? 12, 3, "radialSegments"),
      tubularSegments: integerAtLeast(input.tubularSegments ?? 48, 3, "tubularSegments"),
      arcDeg: positiveDegrees(input.arcDeg ?? 360, "arcDeg"),
      thetaStartDeg: canonicalDegrees(input.thetaStartDeg ?? 0, "thetaStartDeg"),
      thetaLengthDeg: positiveDegrees(input.thetaLengthDeg ?? 360, "thetaLengthDeg")
    });
  },
  create(descriptor) {
    return new THREE.TorusGeometry(
      descriptor.radius,
      descriptor.tube,
      descriptor.radialSegments,
      descriptor.tubularSegments,
      radians(descriptor.arcDeg),
      radians(descriptor.thetaStartDeg),
      radians(descriptor.thetaLengthDeg)
    );
  }
});

export const TorusKnotGeometryProvider = Object.freeze({
  type: "torus-knot",
  topology: "closed-solid",
  label: "Nó toroidal",
  parameters: Object.freeze([
    number("radius", "Raio", 1, 0.001),
    number("tube", "Raio do tubo", 0.4, 0.001),
    integer("tubularSegments", "Segmentos tubulares", 96, 3),
    integer("radialSegments", "Segmentos radiais", 12, 3),
    integer("p", "Voltas p", 2, 1),
    integer("q", "Voltas q", 3, 1)
  ]),
  normalize(input = {}) {
    return Object.freeze({
      type: "torus-knot",
      radius: positive(input.radius ?? 1, "radius"),
      tube: positive(input.tube ?? 0.4, "tube"),
      tubularSegments: integerAtLeast(input.tubularSegments ?? 96, 3, "tubularSegments"),
      radialSegments: integerAtLeast(input.radialSegments ?? 12, 3, "radialSegments"),
      p: integerAtLeast(input.p ?? 2, 1, "p"),
      q: integerAtLeast(input.q ?? 3, 1, "q")
    });
  },
  create(descriptor) {
    return new THREE.TorusKnotGeometry(
      descriptor.radius,
      descriptor.tube,
      descriptor.tubularSegments,
      descriptor.radialSegments,
      descriptor.p,
      descriptor.q
    );
  }
});

export const THREE_PRIMITIVE_GEOMETRY_PROVIDERS = Object.freeze([
  CapsuleGeometryProvider,
  CircleGeometryProvider,
  ConeGeometryProvider,
  DodecahedronGeometryProvider,
  IcosahedronGeometryProvider,
  OctahedronGeometryProvider,
  RingGeometryProvider,
  TetrahedronGeometryProvider,
  TorusGeometryProvider,
  TorusKnotGeometryProvider
]);

function polyhedronPrimitive({ type, label, Geometry }) {
  return Object.freeze({
    type,
    topology: "closed-solid",
    label,
    parameters: Object.freeze([
      number("radius", "Raio", 1, 0.001),
      integer("detail", "Subdivisões", 0, 0)
    ]),
    normalize(input = {}) {
      return Object.freeze({
        type,
        radius: positive(input.radius ?? 1, "radius"),
        detail: integerAtLeast(input.detail ?? 0, 0, "detail")
      });
    },
    create(descriptor) {
      return new Geometry(descriptor.radius, descriptor.detail);
    }
  });
}

function number(id, label, defaultValue, minimum = undefined, maximum = undefined) {
  return Object.freeze({
    id,
    label,
    type: "number",
    default: defaultValue,
    ...(minimum === undefined ? {} : { minimum }),
    ...(maximum === undefined ? {} : { maximum })
  });
}

function integer(id, label, defaultValue, minimum) {
  return Object.freeze({
    id,
    label,
    type: "integer",
    default: defaultValue,
    minimum
  });
}

function booleanParameter(id, label, defaultValue) {
  return Object.freeze({
    id,
    label,
    type: "boolean",
    default: defaultValue
  });
}
```


---

## Fonte: `packages/geometry-registry/src/providers/TubeGeometryProvider.js`

```javascript
import * as THREE from "three";
import {
  enumValue,
  finite,
  integerAtLeast,
  points3,
  positive
} from "./ProviderTools.js";

const CURVE_TYPES = Object.freeze([
  "centripetal",
  "chordal",
  "catmullrom",
  "polyline",
  "bezier"
]);
const DEFAULT_POINTS = Object.freeze([
  [-2, 0, 0],
  [-1, 1, 0],
  [0, 0, 1],
  [1, -1, 0],
  [2, 0, 0]
]);

export const TubeGeometryProvider = Object.freeze({
  type: "tube",
  topology: "open-surface",
  label: "Caminho / tubo 3D",
  parameters: Object.freeze([
    Object.freeze({
      id: "points",
      label: "Pontos ou controles 3D [[x,y,z],...]",
      type: "json",
      default: DEFAULT_POINTS
    }),
    Object.freeze({id:"tubularSegments",label:"Segmentos do caminho",type:"integer",default:64,minimum:2}),
    Object.freeze({id:"radius",label:"Raio",type:"number",default:0.25,minimum:0.001}),
    Object.freeze({id:"radialSegments",label:"Segmentos radiais",type:"integer",default:8,minimum:3}),
    Object.freeze({id:"closed",label:"Caminho fechado",type:"boolean",default:false}),
    Object.freeze({
      id: "curveType",
      label: "Interpolação",
      type: "enum",
      default: "centripetal",
      options: CURVE_TYPES
    }),
    Object.freeze({id:"tension",label:"Tensão Catmull-Rom",type:"number",default:0.5})
  ]),

  normalize(input = {}) {
    const curveType = enumValue(
      input.curveType,
      CURVE_TYPES,
      "centripetal",
      "curveType"
    );
    const points = points3(input.points, "points", {
      minimum: curveType === "bezier"
        ? 4
        : curveType === "polyline"
          ? 2
          : 3,
      fallback: DEFAULT_POINTS
    });
    const closed = Boolean(input.closed ?? false);
    if (curveType === "bezier") {
      if (closed) {
        throw new RangeError(
          "Caminhos Bézier fechados ainda não são aceitos; feche com Catmull-Rom ou polilinha."
        );
      }
      if ((points.length - 1) % 3 !== 0) {
        throw new RangeError(
          "Um caminho Bézier cúbico aberto exige 3n+1 pontos: âncora, dois controles e próxima âncora."
        );
      }
    }
    return Object.freeze({
      type: "tube",
      points,
      tubularSegments: integerAtLeast(input.tubularSegments ?? 64, 2, "tubularSegments"),
      radius: positive(input.radius ?? 0.25, "radius"),
      radialSegments: integerAtLeast(input.radialSegments ?? 8, 3, "radialSegments"),
      closed,
      curveType,
      tension: finite(input.tension ?? 0.5, "tension")
    });
  },

  create(descriptor) {
    return new THREE.TubeGeometry(
      curveFromDescriptor(descriptor),
      descriptor.tubularSegments,
      descriptor.radius,
      descriptor.radialSegments,
      descriptor.closed
    );
  }
});

export function curveFromDescriptor(descriptor) {
  const points = descriptor.points.map(point => new THREE.Vector3(...point));
  if (descriptor.curveType === "bezier") {
    return new PiecewiseCubicBezierCurve3(points);
  }
  if (descriptor.curveType === "polyline") {
    return new PolylineCurve3(points, descriptor.closed);
  }
  return new THREE.CatmullRomCurve3(
    points,
    descriptor.closed,
    descriptor.curveType,
    descriptor.tension
  );
}

class PiecewiseCubicBezierCurve3 extends THREE.Curve {
  constructor(points) {
    super();
    this.points = points.map(point => point.clone());
    this.segmentCount = (this.points.length - 1) / 3;
  }

  getPoint(t, target = new THREE.Vector3()) {
    const scaled = THREE.MathUtils.clamp(Number(t), 0, 1) * this.segmentCount;
    const segment = Math.min(
      this.segmentCount - 1,
      Math.floor(scaled)
    );
    const u = segment === this.segmentCount - 1 && scaled >= this.segmentCount
      ? 1
      : scaled - segment;
    const offset = segment * 3;
    return cubicBezierPoint(
      this.points[offset],
      this.points[offset + 1],
      this.points[offset + 2],
      this.points[offset + 3],
      u,
      target
    );
  }

  getTangent(t, target = new THREE.Vector3()) {
    const scaled = THREE.MathUtils.clamp(Number(t), 0, 1) * this.segmentCount;
    const segment = Math.min(
      this.segmentCount - 1,
      Math.floor(scaled)
    );
    const u = segment === this.segmentCount - 1 && scaled >= this.segmentCount
      ? 1
      : scaled - segment;
    const offset = segment * 3;
    return cubicBezierTangent(
      this.points[offset],
      this.points[offset + 1],
      this.points[offset + 2],
      this.points[offset + 3],
      u,
      target
    );
  }
}

class PolylineCurve3 extends THREE.Curve {
  constructor(points, closed = false) {
    super();
    this.points = points.map(point => point.clone());
    this.closed = Boolean(closed);
    this.lengths = [];
    this.totalLength = 0;
    const segmentCount = this.closed ? this.points.length : this.points.length - 1;
    for (let index = 0; index < segmentCount; index += 1) {
      const length = this.points[index].distanceTo(
        this.points[(index + 1) % this.points.length]
      );
      this.totalLength += length;
      this.lengths.push(this.totalLength);
    }
  }

  getPoint(t, target = new THREE.Vector3()) {
    if (this.totalLength <= 1e-12) return target.copy(this.points[0]);
    const distance = THREE.MathUtils.clamp(Number(t), 0, 1) * this.totalLength;
    let segment = this.lengths.findIndex(length => distance <= length);
    if (segment < 0) segment = this.lengths.length - 1;
    const previous = segment === 0 ? 0 : this.lengths[segment - 1];
    const segmentLength = Math.max(1e-12, this.lengths[segment] - previous);
    return target.copy(this.points[segment]).lerp(
      this.points[(segment + 1) % this.points.length],
      (distance - previous) / segmentLength
    );
  }
}

function cubicBezierPoint(p0, p1, p2, p3, t, target) {
  const oneMinus = 1 - t;
  return target.set(0, 0, 0)
    .addScaledVector(p0, oneMinus ** 3)
    .addScaledVector(p1, 3 * oneMinus ** 2 * t)
    .addScaledVector(p2, 3 * oneMinus * t ** 2)
    .addScaledVector(p3, t ** 3);
}

function cubicBezierTangent(p0, p1, p2, p3, t, target) {
  const oneMinus = 1 - t;
  return target.set(0, 0, 0)
    .addScaledVector(new THREE.Vector3().subVectors(p1, p0), 3 * oneMinus ** 2)
    .addScaledVector(new THREE.Vector3().subVectors(p2, p1), 6 * oneMinus * t)
    .addScaledVector(new THREE.Vector3().subVectors(p3, p2), 3 * t ** 2)
    .normalize();
}
```
