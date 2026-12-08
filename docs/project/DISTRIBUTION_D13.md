# D1.3 — Análise de distribuição no momento da exportação

Concepção e direção: Rogério Duarte. Implementação assistida por ChatGPT. Candidato incremental sobre I5.4l (`0872f8c4d03295d77d7e2b10b2b73336f6b3ff62`) e D1.2. Não publicar automaticamente. Preservar o checkout original, R4 e o Git remoto.

## Mudança de contrato

D1.2 exigia planos por projeto gerados antes da exportação e recusava código novo ou alterado. D1.3 deixa de consultar `distribution-plans/index.json` e utiliza o texto atual retornado por `sync()` no Player. O analisador JS não executa o programa; usa o contrato de fonte do Player (stage JSON e programa `program`). O inventário `distribution-runtime-inventory.json` lista arquivos versionados disponíveis no motor, tamanho e hash, não define dependências de nenhum projeto. É produzido uma vez por revisão do motor, e não por projeto. A seleção de arquivos e a construção do pacote ocorrem no navegador. O inventário deve ser regenerado somente quando os arquivos distribuíveis do site/motor mudarem; novos projetos escritos, editados ou importados na sessão não requerem rebuild.

A interface permite anexar uma pasta de recursos locais (caminhos relativos à fonte); apenas os recursos alcançados pela análise entram no pacote. Não seleciona diretórios arbitrários do usuário nem altera os arquivos do motor. O exportador guarda a fonte atual em um catálogo de uma entrada e adapta o ponto de entrada para execução por HTTP(S) em subdiretórios. Não copia o catálogo geral, precache PWA ou a UI de exportação. ZIP e diretório usam o mesmo snapshot em memória. Incorporação iframe aponta para o diretório hospedado. Diretório exige suporte a File System Access; fallback: extrair ZIP. HTML autocontido permanece indisponível, não se fornece um redirecionador disfarçado.

## Limites

A seleção é conservadora: importações ES literais, import map, referências HTML/CSS/JSON, GLTF/GLB e strings de caminho são analisadas. O motor atual ainda importa módulos gerais de edição e jogos. Referências computadas, workers e recursos externos são registrados, mas não completamente resolvidos; as dependências obrigatórias ausentes bloqueiam o candidato. Exclusão específica de personagens apenas para a Harpa com fonte original exata (R4); projetos modificados não herdam a suposição. O carregamento de recursos de um projeto local depende também de o runtime respeitar o contrato de URLs; ainda não validado com todos os tipos de assets. Proposta `distribution.resources` aceita lista de referências explícitas para o analisador; compatibilidade com todos os validadores de cena ainda não estabelecida. Licenças devem ser revisadas. Não se demonstra minimalidade semântica nem execução offline integral pela análise estática. Limites de 150 MB e 1000 entradas mantidos. O Studio 3D completo não está integrado; acesso atual pelo Player/catálogo, inclusive fonte nova/importada.

## Instalação e validação

Usar `instalar-spatialseed-d13.py --serve` em Termux, no worktree `~/SpatialSeed-D1`. O instalador verifica base e hashes reconhecidos, faz backup fora do worktree, executa testes de regressão, gera somente inventário genérico e abre servidor em 8968. `http://127.0.0.1:8968/apps/web/player/index.html?build=d1.3`. D1.2 e D1.1 ficam como histórico; o plano por projeto não é usado pela UI nova. Para voltar, recuperar os arquivos do backup indicado pelo instalador (novos arquivos identificados em changed.json); não usar reset do checkout original.

Testes Node com as entradas HTML/JS do Player recuperadas e motor de fixture: dois projetos distintos a partir do mesmo inventário, código editado, programa novo, recursos locais selecionados e não usados, recurso ausente, colisão, path traversal, divergência de hash e geração ZIP. Python verifica CRC e entrada. Não foi executado o motor integral real neste ambiente. No Termux: testar Harpa, jogo e projeto inteiramente novo, sem regenerar o inventário entre eles; salvar auditoria do diálogo para comparar recursos e erros. Próximos passos: scanner/manifesto de capacidades no runtime, contratos para recursos computados, dependências mínimas por plugin, testes de caminhos e navegador, projetos ativos do Studio, HTML único real e revisão do precache antes de publicação.

<!-- D1.4-ARCHITECTURE:BEGIN -->

## D1.4 — Arquitetura por capacidades

Referência de arquitetura: [ADR D1.4 — Modularidade e distribuição seletiva](ADR_D14_CAPABILITY_ARCHITECTURE.md). Proposta registrada; migração ainda pendente. Reutilizar contratos e registros existentes, resolver capacidades e recursos do projeto atual, sem planos específicos de build nem exceções por título/hash. Aplicar os gates e etapas do ADR antes de homologar.

<!-- D1.4-ARCHITECTURE:END -->


<!-- D1.4.1 -->
D1.4.1: consultar `docs/project/DISTRIBUTION_D141.md` (em relação a `ADR_D14_CAPABILITY_ARCHITECTURE.md`): contrato público de recursos de personagem, seleção condicional experimental e auditoria. Runtime ainda conservador; D1.6 Atlas Arquitetural planejado (grafo real, subgrafos colapsáveis, navegação SpatialSeed). Não considerar candidato homologado sem testes reais.
