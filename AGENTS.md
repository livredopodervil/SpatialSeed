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
