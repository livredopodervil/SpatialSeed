# Player I4a — glissando, partidas contínuas e trilhas diferenciadas

Base recuperada: I4, HEAD esperado `cb02b0e17af8e180f1d9245291695639c84d5e82`, branch `experiment/distributed-worlds-p4b3`. Os 13 arquivos existentes alterados foram recuperados de patches/artefatos e tiveram seus SHA-256 comparados ao manifesto do instalador I4. A fixture é parcial; não é o checkout Android nem a versão remota. I4 não confirmado por relatório de instalação do aparelho. Nenhuma publicação.

## Melhorias e demonstrações

- Laboratório musical: deslizar cada dedo entre teclas aciona cada nova tecla pelo caminho Web Audio direto já existente. Captura de ponteiro no painel, hit-test pelas coordenadas, amostras coalescidas quando fornecidas, cancelamento e perda de captura tratados, realce por dedo e clique de teclado preservado. Não repete enquanto permanece na mesma tecla. Notas continuam sendo disparos de amostras de duração fixa (não note-off de sintetizador); ativar áudio previamente. Toques recebidos na thread principal; nenhuma garantia de latência física zero.
- Neon, Zaxxon e quatro corridas: `context.presentation.autoRestart: true` habilita reinício após 1,2 s somente ao atingir o `stopWhen` em reprodução. O botão Cancelar reinício interrompe a espera; Recomeçar inicia outra partida. Reset manual, saída, pausa e falha cancelam o temporizador. Limite de passos continua protegido; não reinicia experimentos pedagógicos ou Estação. A geometria não é recompilada.
- Sete trilhas procedurais: ritmos, melodias e envelopes diferentes por jogo; baixos MIDI 36 (~65,4 Hz) presentes em todas, ganho da pista de baixo 0,35–0,38 e harmônico fundamental 0,79. Conservados os limites de ganho combinado e as taxas existentes. Não MIDI externo, SoundFont ou novos sintetizadores. Alto-falante pequeno pode atenuar graves.
- Autódromo sinuoso: corrigida a tangente na última seção da malha (antes nula), usando diferença centrada limitada ao domínio e corrigindo também a orientação da última baliza. Sem triângulos degenerados na geração verificada. Não foi reproduzida a falha de abertura relatada no Android; não afirmar que ela foi resolvida.
- As 14 experiências continuam no catálogo, incluindo as duas naves. Não alterados o direcional, a velocidade, os contratos de áudio ou a arquitetura de captura I1–I4.

## Validação local da fixture

Node 22.16: test_interaction_i4a (DOM simulado, lógica real de stage-runtime com dependências explícitas simuladas e relógio determinístico; sete partituras submetidas ao validador real e sintetizadas; malha gerada e todos os triângulos inspecionados); test_realtime_audio_i2; test_game_music_i3a; test_motion_input_i4; test_player_resident_r4; test_player_overlay_r72; test_orbital_overlay_r1. Chromium headless com CDP multitouch real em página representativa contendo o código do instrumento e áudio simulado: [60,62,67,69,64], sem repetição, ambos os dedos movidos e soltos. Navegação HTTP do ambiente bloqueada, por isso o teste não executou o Player completo. Outros testes que dependem de arquivos não recuperados/SES/Three não foram concluídos na fixture; o instalador preserva todos os gates I4 e acrescenta I4a. Não há medição de latência acústica, audição real nem validação de GPU/Android nesta cópia.

## Aceitação no aparelho

1. Laboratório musical: Ativar áudio, deslizar Dó→Ré→Mi, manter a tecla sem repetição; fazer outro glissando com dois dedos; arrastar para fora e soltar. Testar também a bateria.
2. Neon ou Zaxxon: perder uma partida; observar nova partida após cerca de 1,2 s. Cancelar reinício durante a espera; Recomeçar deve iniciar nova partida. Sair durante a espera, depois abrir outra experiência.
3. Abrir Autódromo sinuoso; verificar se carrega, dirigir até a chegada e verificar reinício. Se não abrir, anexar relatório e mensagem exata do Player. Comparar as sete músicas, especialmente Neon, Zaxxon e Estação.

## Próximas etapas

I4a consolida parte das observações; I4b: diagnosticar eventual falha restante do Sinuoso, generalizar a distribuição espacial de HUDs (evitar sobreposição, reposicionamento futuro), verificar controles nativos simultâneos e a parábola no aparelho. I5: medir e deslocar gargalos para workers e reutilizar captura de gestos existente do editor. R10: MIDI, bancos de instrumentos e síntese mais rica. Cada passagem: relatório, teste e experiência demonstrativa. Não excluir versões sem autorização. Publicar apenas após gates integrais e autorização. Sem commit/push/merge/reset no checkout do usuário.
