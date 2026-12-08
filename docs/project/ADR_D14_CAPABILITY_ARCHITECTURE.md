# ADR D1.4 — Arquitetura modular orientada a capacidades e distribuição seletiva

**Estado:** proposta de decisão para adoção no worktree D1; não implementa a migração do runtime.\
**Data:** 2026-12-07. **Concepção e direção:** Rogério Duarte; elaboração técnica assistida por ChatGPT.\
**Base observada:** I5.4l `0872f8c4d03295d77d7e2b10b2b73336f6b3ff62`, D1.3a.\
**Escopo:** SpatialSeed, seus ambientes de autoria, Player, projetos portáteis e exportadores. Não constitui licença de redistribuição de terceiros.

## 1. Problema e evidências

O D1.3 analisa a fonte atual no navegador, mas inicia o grafo em `apps/web/bootstrap/createWebRuntime.js`, entre outras entradas, e inclui referências literais encontradas no código compartilhado (`quoted`, `resolve`, `add` em `apps/web/player/distribution-graph.mjs`). O D1.3a corrige a análise sintática das importações ES com Acorn; não corrige a ativação de capacidades ou a seleção de recursos opcionais. A exclusão de modelos `knownHarp` depende de caminho e hash exatos da Harpa: não é uma regra arquitetural e deve ser retirada quando houver seleção genérica comprovada.

O código real de `createWebRuntime.js` recuperado do contexto R2 contém `resolveRuntimeProfile(runtimeProfile)`, `new ModuleRegistry().register(regionBoxModule)`, `activateAll()`, `ExperimentRegistry`, `AssetStore` e referências à composição padrão de personagens (`../assets/characters/kinemiq-locomotion.glb`, `../../gamebras-s147/personagem-j2.json`). Esses caminhos são construídos mesmo que a cena não use personagens. A construção de URL não prova que o recurso será carregado. O relatório D1.3 do Corredor Orbital I4 inclui mídias humanas e dependências de autoria; seu único bloqueio registrado era `DynamicSystem.js → módulo ,`, corrigido experimentalmente no D1.3a. Evidência de inclusão não equivale a evidência de uso em execução. O R2 da Harpa tinha 670 arquivos e 47.958.551 bytes descompactados; o R4 removeu modelos para homologação específica. Não usar essa exclusão como algoritmo universal.

Referências internas a auditar e evoluir, não duplicar:

- `packages/plugin-api/src/ModuleRegistry.js` — registro e ativação de módulos.
- `packages/runtime-api/src/RuntimeCapabilities.js`, `RuntimeProfile.js`, `SpatialSeedRuntime.js`, `RuntimeEvents.js`, `RuntimeQueryRegistry.js` — contratos de capacidade, perfis e comunicação.
- `packages/editor-commands/src/CommandRegistry.js` — comandos públicos.
- `packages/asset-store/src/AssetStore.js`, `PortableBinaryAsset.js`, `ContentId.js` — identidade e portabilidade de recursos.
- `apps/web/bootstrap/createWebRuntime.js`, `apps/web/main.js`, `apps/web/boot.js` — composição e inicialização atuais.
- `apps/web/player/distribution-graph.mjs`, `distribution-export.mjs`; `tools/build_distribution_runtime_inventory_d13.py` — análise e empacotamento atuais.
- `docs/project/DISTRIBUTION_D13.md`, `DISTRIBUTION_D13A.md` (quando presentes), `ROADMAP.md`, `DISTRIBUTED_WORLDS_HANDOFF.md`, `AGENTS.md` — histórico e diretrizes.

Evidência consultada: `harpa-itch-r2-contexto-20261207-034021-794799.zip`, `harpa-itch-r2-auditoria-20261207-034021-794799.json`, `spatialseed-d13-bloqueado.json` e fontes D1.3a. Não foi inspecionado o checkout integral nem os corpos de todos os contratos listados. A auditoria D1.4.0 deve confirmar suas interfaces antes de alterá-las.

## 2. Decisão: capacidades são a unidade semântica de composição

Separar quatro níveis: núcleo de execução; contratos públicos; provedores concretos de capacidades; projeto (dados, programas, estado e recursos). Um pacote físico pode oferecer várias capacidades; uma capacidade pode precisar de vários pacotes. Não confundir módulo ES, pacote, plugin, capacidade e recurso.

O projeto declara ou permite inferir **o que precisa fazer**, não quais implementações importar. O runtime compõe provedores compatíveis com essas necessidades. O mesmo resolvedor alimenta a inicialização e o exportador. O ambiente de autoria pode habilitar muitas capacidades; um aplicativo exportado habilita somente as selecionadas e seu fechamento obrigatório.

### 2.1 Encapsulamento e inversão de dependências

- Interfaces públicas pequenas, versionadas e documentadas: tipos de entrada/saída, comandos, eventos, erros, ciclo de vida, compatibilidade e requisitos de plataforma.
- Consumidores dependem de contratos, não de caminhos internos, singletons, DOM privado ou implementação do provedor. Importações cruzadas privadas entre pacotes são proibidas nas partes migradas. Dependências de contrato e tipos devem ser distintas de dependências executáveis.
- Um ponto de composição conecta implementações. Instâncias isoladas por aplicativo; ativação, desativação e descarte explícitos. Recursos compartilhados devem ter política de propriedade e ciclo de vida.
- Código de implementação não deve carregar outros subsistemas por efeitos colaterais de importação. Importações estáticas indispensáveis fazem parte do fechamento; funcionalidades opcionais devem entrar por provedores ativados sob demanda. Evitar indexadores que reexportam indiscriminadamente todos os provedores.
- Preservar o comportamento público existente. Migrar incrementalmente, usando adaptadores de compatibilidade quando necessário, sem reescrever o motor.

### 2.2 Contrato de capacidade (esboço, não API existente)

```json
{
  "schema": "spatialseed.capability/1",
  "id": "character.visual",
  "version": "1.0.0",
  "provides": ["character.visual@1"],
  "requires": ["scene.geometry@1", "asset.binary@1"],
  "entry": "./provider.mjs",
  "resources": [],
  "permissions": [],
  "lifecycle": ["activate", "dispose"]
}
```

Os nomes e caminhos acima são ilustrativos. Reutilizar/adaptar os registros e contratos reais do SpatialSeed após D1.4.0; não criar um registro concorrente. Um provedor pode declarar recursos obrigatórios próprios, recursos condicionais a opções e restrições de ambiente. Um modelo padrão de personagem pertence a uma opção ou ao projeto que o seleciona, não ao núcleo de geometria nem a toda instância do provedor. Substituição de provedor só se compatível com versão, semântica, recursos e ambiente do projeto.

O serviço público conceitual de composição deve resolver `requires`, fornecer instâncias pelos contratos e devolver erros estruturados, sem buscar implementação por caminhos arbitrários. Não prometer descoberta automática de semântica de programas opacos: extensões que usam caminhos dinâmicos precisam de contrato declarativo e integração ao broker de recursos.

## 3. Projeto portátil e resolução no momento da exportação

A fonte atual e os dados/recursos ativos são a verdade da exportação. O inventário versionado do motor é somente um índice de arquivos e provedores disponíveis, não um plano de projetos. Um projeto criado, importado ou modificado depois do build deve ser exportável no mesmo navegador.

Exemplo ilustrativo de requisitos (não adicionar ao formato persistente sem validar compatibilidade):

```json
{
  "requires": ["scene.geometry@1", "render.webgl@1", "input.pointer@1"],
  "resources": [],
  "options": {"authoring": false}
}
```

Extrair necessidades a partir de entidades, componentes, comandos tipados, programas GIL, AST de scripts, sistemas, apresentação, animações, mídia, recursos portáteis e extensões registradas. Usar os esquemas existentes e adaptadores por formato. Não identificar capacidades pelo título, ID de exemplo, hash do projeto, extensão do arquivo isolada ou histórico de cache. Declarações explícitas complementam casos não inferíveis; nunca ocultar lacunas por uma heurística de extensão.

Algoritmo normativo proposto:

1. Capturar snapshot imutável do projeto atual, opções de distribuição e versão do motor.
2. Validar a fonte e extrair requisitos/recursos com rastreabilidade para os campos ou comandos de origem.
3. Resolver transitivamente os contratos em provedores compatíveis. Detectar ausência, conflito de versão e ciclos de ativação sem solução; permitir ciclos de importações ES válidos.
4. Selecionar pontos de entrada reais do perfil resultante. Percorrer imports ES, import maps, CSS, workers, WASM, HTML, e demais dependências comprovadas dos módulos ativos.
5. Resolver mídia referenciada pelo projeto e recursos obrigatórios/condicionais dos provedores ativados. Para GLTF/GLB, percorrer buffers, imagens, extensões e referências externas; não incluir todos os arquivos da pasta. Deduplicar por identidade/hash quando compatível com URLs e formatos. Preservar avisos e licenças necessários.
6. Classificar dependências não resolvidas: obrigatória ausente (bloqueio), dinâmica indeterminada (exigir declaração ou manter candidato não homologado), opcional inativa (excluir com justificativa), externa (não afirmar autocontenção). Nunca executar código arbitrário para descobrir dependências.
7. Construir um plano único, com conteúdo, caminhos, hashes, tamanhos, razões de inclusão e exclusão, versões de contratos, permissões, licenças e pendências. Verificar integridade antes de gravar o resultado.
8. Empacotar esse mesmo plano em ZIP, diretório ou HTML autocontido; emitir HTML de incorporação independente do formato de armazenamento. Validar execução e falhas em rede isolada. Não considerar uma única execução prova de cobertura de todos os ramos.

Uma referência a uma mídia opcional no código de um módulo não autoriza incluí-la em todo pacote. Uma referência obrigatória comprovada não pode ser descartada por parecer irrelevante. Separar descoberta (capacidade disponível), seleção (capacidade requerida) e ativação (instância efetiva).

## 4. Distribuições reduzidas

O perfil é definido pelo fechamento de capacidades selecionadas, não por um produto fixo. Perfis nomeados podem ser conveniências, mas não substituem a resolução automática. Exemplos conceituais:

| Projeto ou uso | Capacidades possíveis | Não incluir por padrão |
|---|---|---|
| Cubo interativo | Geometria, renderização, entrada | Personagens, SoundFont, física não usada, editor completo |
| Simulação científica | Geometria, sistemas dinâmicos, apresentação | Editor completo, modelos de jogos |
| Harpa | Geometria, interação, áudio, composição e instrumentos selecionados | Modelos humanos, catálogo geral |
| Estação Gamebras | Geometria, física, interação, personagens e animação quando requeridos | Instrumentos/mídias não referenciados |
| Apresentação GIL | Interpretador, tempo, renderizador escolhido | WebGL se não necessário, ferramentas de autoria não requeridas |
| Autoria parcial | Somente ferramentas que o produto permite ao público | Demais ferramentas e catálogos do Studio |

O usuário pode retirar capacidades opcionais (por exemplo, edição ou um banco instrumental alternativo) e obter outra edição. O resolvedor recalcula o fechamento, apresenta as consequências e não permite remover requisitos obrigatórios sem alterar o projeto ou escolher um provedor semanticamente compatível. Não introduzir silenciosamente regressões ou substituições de instrumentos.

## 5. Formatos de saída e incorporação

- ZIP e diretório: mesmos arquivos e hashes, `index.html` na raiz; caminhos relativos portáveis, inclusive sob subdiretórios. Diretório via File System Access quando disponível ou extração do ZIP.
- HTML único: todos os módulos, dados e recursos embutidos; resolver workers, import maps, URLs e políticas de execução. Só oferecer como autocontido quando os testes comprovarem ausência de rede necessária e compatibilidade com o modo prometido (`file://` ou HTTP explicitamente indicado). Se incompatível, informar a razão e oferecer ZIP/diretório. Não chamar redirecionador de standalone.
- Incorporação: iframe com permissões mínimas necessárias e API versionada para comunicação (eventos `ready`, `error`, estado e comandos permitidos, validação de origem/token, descarte); futuramente Web Component sobre o mesmo contrato, sem carregar duas vezes o núcleo. Isolar CSS, eventos, áudio, recursos e estado entre instâncias.
- Interface: ação Exportar projeto no catálogo e, posteriormente, no projeto ativo do ambiente de autoria. Sem exigir build por projeto. Mostrar plano antes de empacotar (tamanho estimado, capacidades selecionadas, recursos, avisos e limitações), permitir ajustes opcionais e produzir relatório.

## 6. Auditoria e critérios de aceitação

O plano deve registrar o caminho causal `projeto → requisito → provedor → arquivo`, com justificativa de cada recurso. Registrar a origem de cada aresta e separar presença em pacote de uso observado. Instrumentar o carregamento de recursos e módulos na homologação, sem confundir cobertura dinâmica com prova de minimalidade. Não enviar credenciais, armazenamento privado, outros projetos ou arquivos não alcançados pelo plano.

Gates obrigatórios antes de chamar D1.4 concluído:

- **G1** contrato: duas implementações compatíveis podem ser trocadas sem alterar consumidor; uma incompatível falha claramente. Ativação/descarte isolados; ausência de importações privadas cruzadas nas partes migradas.
- **G2** cubo e projetos novos: mesmo inventário do motor, sem rebuild entre projetos; nenhum modelo humano ou SoundFont quando não requerido. Alteração de recurso muda automaticamente o plano. Projetos distintos não recebem recursos exclusivos um do outro.
- **G3** jogos: Corredor Orbital e autódromos sem modelos humanos quando não os usam; estação Gamebras com os modelos, texturas e animações que efetivamente referencia. Manter controles, colisão e comportamento.
- **G4** Harpa: sem personagens; conservar áudio, banco selecionado, edição, trajetórias e composição conforme perfil. Testar perfil de reprodução e perfil editável quando disponíveis.
- **G5** recursos: dependência ausente, caminho computado sem declaração, GLTF com textura, GLB, anexos locais, hashes, colisões de caminhos, travessia de diretório e referências externas. Nenhuma exclusão silenciosa de recurso requerido.
- **G6** distribuição: ZIP/diretório equivalentes; execução em servidor estático, subdiretório sem resolução de índices, iframe, Android e desktop; testes offline e múltiplas instâncias. HTML único condicionado aos seus próprios testes.
- **G7** desempenho: comparar arquivos, bytes compactados/descompactados, tempo até pronto, requisições, pico de memória e erros por projeto, antes/depois, sob condições registradas. Não fixar um limite arbitrário de 4 MB; ausência de mídia irrelevante é gate independente do tamanho do núcleo.
- **G8** licenças: inventário e proveniência por recurso; preservação de avisos, código-fonte quando exigido e revisão de redistribuição antes de liberar comercialmente. A aprovação técnica não equivale à aprovação de licenças.

Não é possível provar minimalidade semântica geral para programas arbitrários apenas por inspeção estática. O compromisso verificável é fechamento mínimo em relação a contratos declarados e dependências conhecidas, com auditoria de incertezas e testes de execução. A palavra “mínimo” deve ser qualificada até que esses gates sejam satisfeitos.

## 7. Plano incremental e governança

- **D1.4.0 — Auditoria:** mapear contratos, imports, registros, inicialização, recursos padrão e ciclos; capturar baseline dos projetos reais. Identificar pontos de composição já existentes. Sem alterar comportamento.
- **D1.4.1 — Contratos:** evoluir registros/perfis existentes para descrever provedores, requisitos e recursos; resolvedor testável; integração inicial em paralelo de auditoria, sem substituir execução validada.
- **D1.4.2 — Primeira migração:** separar a ativação de modelos/receitas de personagens do núcleo. Remover a exceção `knownHarp` somente depois de provar os gates pertinentes. Corrigir a inclusão por referências literais opcionais de modo genérico.
- **D1.4.3 — Áudio e demais capacidades:** separar síntese, banco instrumental, MIDI, composição; prosseguir com autoria, física, GIL e renderizadores conforme evidências. Preservar funcionalidades exigidas de cada projeto.
- **D1.4.4 — Composição reduzida:** utilizar os mesmos contratos no runtime e no exportador; integrar UI, perfis e plano auditável. Homologar formatos ZIP/diretório/iframe. HTML único e Web Component após gates próprios, sem fingir implementação antecipada.

Cada etapa deve ter diff pequeno, testes, relatório, atualização do handoff, registro de limites e reversão. O checkout experimental `~/SpatialSeed-D1` e a versão publicada são estados separados. Não fazer commit, push, merge, reset ou alteração remota sem autorização. A adoção deste ADR documental não significa que os módulos já foram desacoplados.
