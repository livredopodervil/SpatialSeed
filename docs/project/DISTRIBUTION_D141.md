# D1.4.1 — Contratos de recursos condicionais (primeira migração D1.4.2)

Autoria e direção: Rogério Duarte; implementação assistida por ChatGPT. Base esperada: `0872f8c4d03295d77d7e2b10b2b73336f6b3ff62`, worktree `experiment/distribution-d1`, D1.3a e ADR D1.4 documentado. Estado: candidato incremental, não publicado. Decisão normativa: `ADR_D14_CAPABILITY_ARCHITECTURE.md`.

## Mudanças e limites

- `packages/character-animation-three/src/CharacterResources.mjs`: primeira interface pública de recursos do provedor visual padrão; `defaultCharacterVisualURL()` conserva URL e composição existentes, relativas à raiz de hospedagem. `createWebRuntime.js` passa a depender dessa interface, não dos caminhos concretos de ambos os recursos. Não altera a implementação de animação nem remove suas importações estáticas.
- `apps/web/player/distribution-capabilities.mjs`: adaptador experimental dos contratos de estágio existentes. Analisa a fonte atual com Acorn, sem executar o projeto. A ausência de necessidade de personagem padrão é inferida somente para um retorno final literal `spatialseed.stage-presentation/1` com `direct:true`, sem retornos concorrentes, propriedades computadas/spread, comportamentos ou menções a comandos/metadata de animação de personagens. Isso corresponde ao desvio `if (!direct) await ensureCharacterVisual(selectedId)` do runtime. Em caso ambíguo, preserva os recursos do personagem. Não prova todos os caminhos de execução de código arbitrário.
- Adversário: `context.behaviors.world.enemy` ativa os recursos do adaptador `stage-behaviors.mjs`. Contratos desconhecidos e programas não-stage conservam o provedor. Catálogo canônico: `context.canonicalAssets.instances[].asset` seleciona registros por ID e mantém seus recursos; IDs ausentes/duplicados bloqueiam. O catálogo pode permanecer vazio quando o contrato não é usado. Fonte com referência direta ao catálogo conserva o catálogo inteiro.
- Instrumentos: seleção experimental do SoundFont e página de música geométrica pelas opções de apresentação já usadas no Player (`stringInstrument`, `realtimeKeyboard`, `classicalTrack`). Mantém referências explícitas e casos não-stage. Não separa ainda síntese, MIDI e banco em provedores executáveis; uma trilha clássica pode conservar um banco que não utiliza. Licenças continuam pendentes.
- Demo padrão: o Player inicia com `project=new`; não propaga a referência opcional do bootstrap ao manifesto da demo. Nenhum caminho é globalmente proibido: uma aresta independente do projeto continua podendo incluir qualquer recurso selecionado. Retirada a exceção por hash/nome `knownHarp`.
- Auditoria registra `capabilities`, `capability_evidence`, `excluded_edges` e `required_by`. Exclusão de aresta não significa exclusão de arquivo quando outra aresta o requer. Inventário genérico atualizado uma única vez pela alteração do motor; não existem planos pré-calculados por projeto.

## Evidência e testes

Código integral do bootstrap (SHA-256 anterior `bd02c174e988dd1c870efdcaa9ad4f79f7277841e42d6593f2d0ec46c41eb9c1`) recuperado do contexto R2 e confirmado pelo relatório D1.3 do usuário. Contratos canônicos e de adversário examinados nos patches R8a/R8b2; fonte histórica do Orbital I4 recuperada do patch I4, incluída como fixture (não é a versão atual publicada). Testes D1.3 e D1.3a e novos testes D1.4: recursos de personagem, adversário, catálogo seletivo por ID, SoundFont, mídia por referência independente, modo ambíguo, URL em subdiretório e fonte histórica Orbital. Testes sintéticos não comprovam a execução do runtime inteiro. `tools/audit_distribution_d14.mjs` gera relatório com bytes, contagem, modelos, banco, decisões e arestas dos projetos reais na máquina do autor; aceita `--all`. Validação Android, itch.io, redução efetiva e compatibilidade das fontes atuais ainda pendentes.

## Próxima migração

Auditar interfaces reais de `ModuleRegistry`, `RuntimeCapabilities`, `RuntimeProfile`, `CommandRegistry` e dependências privadas. Introduzir provedores carregáveis sob demanda e composição comum à execução e distribuição. Retirar os adaptadores de compatibilidade à medida que os contratos semânticos migrarem. Ainda não existe runtime mínimo por capacidades, HTML único, nem prova de minimalidade.

## D1.6 — Atlas Arquitetural (planejado)

Gerar grafo de módulos, contratos, provedores e recursos do repositório real (imports, capacidades, eventos, composição), com origem e tipo de arestas. Consumir o mesmo plano de distribuição para destacar o fechamento de um projeto. Representá-lo no próprio SpatialSeed. Subgrafos compostos colapsáveis com identidade, portas externas, expansão reversível, navegação hierárquica/zoom semântico; distinguir grafo real do pretendido. Não implementado nesta entrega.
