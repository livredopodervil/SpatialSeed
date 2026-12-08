# A2b — Objetos musicais hierárquicos e operadores compartilhados

Concepção: Rogério Duarte. Implementação incremental em colaboração com ChatGPT.

## Decisão arquitetural proposta

Um objeto musical é uma composição endereçável de cordas, percursos, eventos, loops, envelopes, transformações temporais e referências a outros objetos. Reutilizar o modelo de cena/hierarquia, `math-affine`, `selection-operations`, `temporal-runtime`, `PerformanceArrangement`, `TrackRegions` e o agendador `AudioScheduler` do `acoustic-runtime`. Não criar motor musical concorrente. Separar definição, instância e projeção gráfica. A definição é a fonte de verdade; instâncias referenciam a definição por identidade/revisão. Projeções, formas de onda, eventos derivados e buffers são caches descartáveis. Impedir ciclos de referências e limitar expansão por janela temporal, profundidade e orçamento de eventos.

### Semântica por domínio

A translação espacial conserva comprimento e frequência, mas altera posição e possíveis contatos. A escala espacial uniforme s muda frequência por 1/s e preserva os cruzamentos internos de cordas e trajetórias transformadas em conjunto. A translação temporal soma um deslocamento aos eventos; a escala temporal multiplica intervalos e durações por k>0 e divide BPM por k. Transposição n semitons multiplica frequência por 2^(n/12); aplicar essa operação uma só vez, ou por comprimento geométrico ou por transposição de eventos, nunca ambas. Ganho linear g multiplica a amplitude; em dB, adicionar 20 log10(g), g=0 significa silêncio. Rotação/reflexão espacial conserva comprimento; inversão temporal é uma operação explícita de retrogradação em intervalo finito, não um relógio negativo. A amplitude, a escala temporal e a frequência são independentes. Escala uniforme no plano tempo/frequência não tem a mesma semântica que escala uniforme XY. O operador é compartilhado, o adaptador de domínio atribui unidades e efeitos.

### Composição e execução

Um objeto pode ser uma definição de riff, acorde, melodia, padrão rítmico ou conjunto de objetos. Instâncias posicionadas em tempo, altura (cents/semitons) e ganho (dB ou linear) podem repetir, mutar, ter automação e receber transformações. A mesma definição pode ser instanciada múltiplas vezes sem duplicação da fonte. Edição interna e manipulação externa preservam identidades. Silenciar grupo não altera a geometria nem o relógio; cancelar apenas seus eventos futuros e liberar suas vozes; reentrada sincronizada, com opção de reinício explícito. Definir o escopo de contatos externos separadamente do escopo de agrupamento. Preservar `.harpa.json` /1; futuro contrato versionado só após testes de migração e round-trip. Nenhum schema novo é aceito nesta etapa.

A edição futura separará geometria base, transformações permanentes e animação temporal. Usar avaliação determinística no domínio de tempo acústico, inclusive sequências discretas, em vez de mutar a geometria no frame gráfico. O agendador resolve o estado de cada evento no seu instante, e a visualização consulta a mesma avaliação. Mudanças durante lookahead precisam política explícita de invalidação e cancelamento de notas futuras. Undo/redo deve operar sobre descritores e não instantâneos de prévia. Não confundir gravador PCM com gravação de eventos ou definição de objeto.

## A2b.1: alteração entregue

Botões de escala/rotação passam pela fonte de seleção `affineSource` e pelo mesmo `applyAffineSource` usado nas alças mistas. Adiciona seleção de intervalo em semitons (incluindo cents) e dois comandos de transposição geométrica. Duração das cordas e período de percursos permanecem independentes. Os controles antigos de alongar/encurtar são preservados. Mantém o limite existente de 20 unidades por corda; não há alteração do contrato de arquivo. A animação ainda é consolidada ao aplicar esses botões, para não introduzir uma rebase incorreta ou invalidar Undo. Esta é uma limitação conhecida, a corrigir após separar base e prévia. Não altera agendador, gravador, SoundFont ou transporte. Sem commit/push.

## Próximos incrementos

A2b.2: grupos com mute/solo sem interromper outros produtores. A2b.3: base editável, composição de transformações e animação persistente, continuidade de fase, passos discretos. A2b.4: definição/instância de objeto musical e migração, usando hierarquia e clipes existentes. A2b.5: timeline tempo/altura/ganho com as mesmas ferramentas de seleção/transformação, loops hierárquicos e automação. A2b.6: integração de editor, player e distribuição. As etapas A2–A8 de precisão acústica, SF2, polifonia, amplitude e validação de áudio continuam em aberto. Testes de aceitação: invariância de cruzamentos, inversas, round-trip, múltiplas instâncias, muting isolado, edição durante reprodução, render offline vs execução ao vivo e exportação autônoma.
