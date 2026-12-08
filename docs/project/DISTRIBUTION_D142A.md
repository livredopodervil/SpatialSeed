# D1.4.2a — Fronteira de navegação do Studio

Direção e autoria: Rogério Duarte. Implementação assistida por ChatGPT. Base `0872f8c4d03295d77d7e2b10b2b73336f6b3ff62`, worktree `experiment/distribution-d1`, D1.4.1. ADR normativa: `ADR_D14_CAPABILITY_ARCHITECTURE.md`. Candidato experimental, sem publicação.

## Evidência

A exportação da Harpa D1.4.1 funcionou por HTTP isolado (relato do autor e log de 2026-12-07). Inventário: 556 arquivos, 14.872.032 bytes. A auditoria do Orbital D1.3 identifica a cadeia `bindWebInterface.js → experiments/index.html → catalog.js → catalog.json → experimentos algébricos → Math.js`. O módulo `editor-actions.js` também referencia o manual de autoria. A navegação histórica era implementada por um listener de botão no binder compartilhado (patch histórico LAB-R1; a instalação verifica hash e trecho literal no checkout atual). O contexto diagnóstico atual contém o HTML, Player, bootstrap e Workers, mas não contém o binder inteiro nem editor-actions; seus hashes constam do inventário real. Não se presume conteúdo adicional.

## Contrato e alteração incremental

- A shell web declara `data-ss-capability="authoring.navigation"` no script que carrega `systems/editor-actions.js`. O carregamento é condicional: somente fora do iframe Player (`ss-player-frame`, classe estabelecida pela rota existente). O Studio mantém a navegação e documentação.
- O listener de `historical-experiments` passa do binder compartilhado para `editor-actions.js`. A abertura do mesmo endereço, em nova janela, permanece. O restante do binder e do editor-actions permanece intacto. A instalação é interrompida se o hash ou o listener real não corresponder à evidência. Não se modifica `stage-ui.js`, pois inclui HUD e controles de estágio usados em jogos. Não se remove o editor interno necessário a experiências que oferecem autoria (por exemplo a Harpa).
- O analisador remove a declaração de `authoring.navigation` da shell standalone antes de percorrer dependências, registra a aresta excluída e exige a forma exata do contrato. Não há lista negra de experimentos, nem filtro pelo nome do projeto. Referências independentes do projeto são preservadas, mesmo quando apontam para recursos históricos. A remoção é por alcance no grafo. Não é ainda um sistema geral de provedores executáveis.
- O inventário genérico reflete os três arquivos de shell alterados; não é calculado um plano para cada projeto no build. Nenhum Worker, compilador, linguagem, provedor de áudio ou geometria é modificado. O Studio mantém seu HTML e comandos, salvo a separação da navegação.

## Validação

Regressões D1.3, D1.3a, D1.4.1 e D1.4.2a executadas no ambiente de preparação, com fontes do Player recuperadas, HTML real do checkout e dependências sintéticas. O teste novo verifica contrato real, duplicação/deriva, exclusão transitiva e referência independente. CRC do ZIP sintético verificado. O instalador executa os mesmos testes, checks de sintaxe dos arquivos modificados, auditoria dos projetos reais e `generate_authoring_handbook.py --check`/`generate_pwa_precache.py --check` quando presentes. Estes dois checks são diagnósticos, não regeneram arquivos. O manifesto PWA deve ser atualizado antes da integração/publicação, sujeito aos gates oficiais. Não se afirma que o guia para IA, o contrato GIL ou os programas gerados por agentes estejam atualizados só porque o manual gerado passa. Registrar separadamente as fontes, versão do motor, exemplos e testes efetivos.

Estimativa anterior à nova exportação: 17 arquivos / 1.413.267 bytes associados à cadeia de navegação e manual (inclui Math.js); os bytes de dependências com outro consumidor não podem ser contabilizados como removidos. A execução no Android, o tamanho real, a compatibilidade visual do Studio e as licenças ainda estão pendentes. HTTP isolado é obrigatório para o teste; não se promete `file://` nem HTML único.

## Continuidade

D1.4.2b: identificar separação entre serviços de execução e criação das ferramentas de autoria dentro de `createWebRuntime.js` e `bindWebInterface.js`, mediante interfaces do `ModuleRegistry`, `RuntimeCapabilities`, `RuntimeProfile` e comandos existentes. Exigir execução real dos projetos de referência e projetos novos, inclusive os produzidos por agentes, antes de homologar. D1.6 Atlas Arquitetural permanece planejado. Não excluir dependências a partir de uma única captura HTTP; ela não cobre todos os estados possíveis.
