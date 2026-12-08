# Auditoria acústica e capacidade — A2b.2d

## Estado verificado e incidente

Base de referência: `0872f8c4d03295d77d7e2b10b2b73336f6b3ff62`, branch `experiment/distribution-d1`, checkout `~/SpatialSeed-D1`. O relatório local `spatialseed-a2b2c-checks-20261208-004020-102606.json` registra FAILED_ROLLBACK: 19 comandos aprovados, 1 falhou, restantes não executados. O erro é ausência de `getAttribute` no mock DOM I5.1, não no navegador. A otimização chama também `childNodes` e `lastChild`. I5.3 já estava adaptado na candidata; os mocks de I5.1, Composer I5.4h e I5.4l não estavam. A2b.2d acrescenta os três membros DOM nos três testes, sem retirar asserções, e conserva a produção A2b.2c byte a byte. Os hashes das bases são exigidos antes da alteração. O aviso Node MODULE_TYPELESS_PACKAGE_JSON não é a falha; não alterar package.json incidentalmente. O estado restaurado deve ser confirmado pelos hashes do backup e do checkout real.

## Fontes de verdade e fronteiras atuais

| Responsabilidade | Implementação recuperada | Achado |
|---|---|---|
| Geometria musical | GeometricMusicProject, StringPitch, GeometricAffine, PerformanceEditing, HarpaLimits (candidata) | Limites de autoria centralizados; não são orçamento de execução. |
| Cruzamentos e fases | MusicalTrajectory: trajectoryPlan, liveTrajectoryRunner, createScheduledTrajectoryPlayback | Recalcula plano de cada trajetória quando a assinatura JSON global das cordas muda. Cópia de pontos em pathData e serialização de assinaturas mesmo sem edição. Custo proporcional à soma de pontos × cordas. |
| Relógio de áudio | realtime-audio / AudioScheduler | AudioContext, janela 250 ms, timer 25 ms. A trajetória normal usa esse relógio. Ainda depende da thread JS para alimentar a janela. |
| Caminhos legados | trajectory-panel (fallback 15 ms), GeometricMusicPlayer (20 ms), composition-panel | Unificação A2a incompleta. Não remover fallback antes de validar contratos e migração. |
| Vozes | MidiTransport | 64 por sessão performance, 32 padrão, máximo configurável 128. Cada nota agendada já cria nós e consome vaga antes do ataque. A vítima de roubo é escolhida por released/ordem; released pode significar release futuro. |
| Projeção gráfica | strings-panel, trajectory-panel | scheduledVisual percorre active; paint busca voz em active; transformação contínua atualiza todas as cordas. active conserva metadados até end mesmo se a voz já foi roubada ou encerrada no motor. A2b.2p remove varreduras duplicadas e recicla alças, não resolve essa divergência de ciclo de vida. |
| SF2 | SoundFontBank, MidiTransport | cache de amostras de 16 MiB por banco/contexto (exceto amostra individual), 4096 chaves de zonas; conversão de amostra e cálculo de pico/RMS síncronos em cache miss. Vozes podem reter buffers expulsos. Medir hits/misses, bytes e custo. |
| Captura | OutputRecorder, OutputRecorderProcessor, PerformanceArrangement | WAV Float32 até 64 MiB de amostras, Blob e fila podem elevar pico. Registro de eventos da Harpa ainda chama capture a partir de scheduledVisual com tempo de parede; não é registro autoritativo do timestamp programado. |
| Composer | PerformanceArrangement, TrackRegions | 64 pistas, 256 clipes na validação de projeto, 20 mil notas expandidas, 100 mil automações no documento, 7200 s, até 256 repetições. MIDI 1 exporta até 15 canais melódicos independentes. Materialização de loops tem custo e teto, diferente de instâncias analíticas. |

## Projeção de capacidade e metodologia

Limites candidatos: 128 cordas, 32 trajetórias, 512 pontos por trajetória, 4 cabeças, 20–12000 Hz, 5 ms–60 s por nota, 50 ms–600 s por período. `trajectoryCrossings` rejeita mais de 4096 cruzamentos por trajetória; `liveTrajectoryRunner` limita a 1024 eventos por poll. São restrições de integridade; não constituem uma garantia de tempo real. Não ampliar polifonia nem densidade para fazer benchmark passar.

Para um conjunto de trajetórias em loop, taxa média de eventos R = soma(E_i H_i / T_i), onde E_i é a quantidade de eventos de cruzamento no ciclo (inclui ida/volta em ping-pong), H_i o número de cabeças e T_i o ciclo real. Demanda nominal média de notas = soma(d_j H_i / T_i) sobre eventos de cada ciclo; duração d_j, sem cauda, antecipação, roubo ou agrupamento. Picos podem ser maiores. A medida computacional pointStringPairs é soma(P_i S), não contagem exata de instruções; P_i pontos da geometria e S cordas. Nenhuma extrapolação de FPS ou capacidade do Android a partir de CPU x64.

Benchmark real dos módulos recuperados, `benchmark-harpa.mjs`: projeto primeiro5 (32 cordas, 7 trajetórias, 300 pontos, 30 eventos por ciclo individual), casos sintéticos 32/7, 64/16, 128/32, reconstrução e poll estável e durante edição; estresse de 50 ms e 4 cabeças. Resultados completos no JSON. Cenário sintético é denso de propósito; não representa toda composição com 128 cordas. As medidas não incluem DOM, Web Audio, renderizador, SF2, temperatura ou concorrência. Execução no checkout Android é indispensável.

## Proposta de evolução (não implementada aqui)

1. Testes de integração: contrato DOM comum; pré-flight dos testes de base; gates reais no Android; conservar rollback e não publicar com falhas.
2. Orçamentos independentes: documento, plano de eventos, custo de reconstrução, vozes e buffers, UI e gravação. Mostrar demanda estimada antes de tocar, erros e roubos explícitos; não truncar projeto silenciosamente. Preservar possibilidade de editar objetos numerosos mesmo se só parte toca.
3. Cache por revisão geométrica; invalidar somente planos afetados. Usar AABB/índice espacial como filtro conservador antes do cruzamento exato. Reaproveitar planos sob afim comum quando a interseção e a parametrização por comprimento de arco forem invariantes (similaridades uniformes; transformações anisotrópicas mudam as frações de arco). Publicar snapshots imutáveis no limite da janela acústica; medir p95/p99.
4. Contrato autoritativo de eventos/vozes no acoustic-runtime, inclusive fim/roubo/cancelamento e instante de início/fim. UI e recorder de eventos consomem a mesma identidade; eliminar retenção de voz morta no painel e buscas O(S×V); registro de notas e modulação usa timestamps do núcleo. Migrar Composer e player de jogos para agendador compartilhado sem quebrar os formatos.
5. Recursos: telemetria de SF2 e prewarm fora do caminho crítico; reciclagem/budget de buffers e cap de gravação; medir crescimento real durante 30 min e após parar. Worklet só quando o custo medido justificar, sem criar motor paralelo.
6. Só depois: A2b.3, continuidade de animação com estado base e função temporal; A2b.4 sequências, A2c objetos compostos, Composer, com provas de não regressão.

## Critérios propostos

- Mesmo projeto, mesmos instrumentos, mesma seleção/zoom e modo afim, mesma duração e ordem alternada; separar playback estável, edição, e gravação WAV. 90 Hz dá orçamento 11,11 ms/quadro; 60 Hz dá 16,67 ms. p95 e p99 de rAF e long tasks; não confundir rAF com FPS apresentado.
- Teste estável e estresse por 30 min, zero notas expiradas no cenário de referência; zero roubo não intencional no projeto de referência; sem crescimento persistente de vozes/buffers após stop; custo e pressão de memória registrados. Para cargas maiores, reportar rejeições/roubos e degradação explicitamente. Metas preliminares, calibrar no dispositivo, não prometer uma capacidade sem medir.
- Não confundir benchmark puro com prova de precisão de áudio: gravar WAV e analisar PCM, onsets, RMS, picos e clipping. Avaliar SF2 e procedural em separado.

## Entrega e limitações

Patch A2b.2d legível, sem Base64, conserva os arquivos de produção da candidata A2b.2c. Três mocks verificados contra a função attr real em teste isolado; sintaxe e aplicação do patch validadas na cópia parcial. A suíte completa não é executável nesta cópia sem o checkout íntegro, os módulos e recursos do usuário. O instalador executa os gates existentes, faz checkpoint/backup, rollback em qualquer falha e não faz commit/push. Auditoria local independente não modifica o checkout. O relatório do dispositivo e a validação de browser/PCM ainda são necessários; PWA/manual antes de publicação.
