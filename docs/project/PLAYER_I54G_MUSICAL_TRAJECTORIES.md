# I5.4g — composição por trajetórias geométricas

Concepção: Rogério Duarte. Desenvolvimento em colaboração com ChatGPT. Base I5.4f reconstruída por SHA-256; main pública I5.3 preservada.

- `MusicalTrajectory.mjs`: polilinhas de 2–512 pontos, movimento por comprimento de arco, cruzamentos exatos com segmentos finitos; tangências e trechos colineares não tocam. Vértices que atravessam a corda tocam uma vez. Loop aberto retorna ao início sem tocar durante o salto; Fechar percurso acrescenta segmento de retorno.
- Até 16 percursos, 1–4 veículos igualmente espaçados na fase do ciclo, período 0,25–120 s por travessia, velocidade em unidades/s (comprimento/período), fase, sentido, uma vez, loop, ida e volta (ciclo = 2 × período), intensidade e habilitação por percurso. Zoom não altera a música.
- HUD: Traj. desenha; Percursos configura; Editar trajetórias seleciona o alvo das ferramentas Seleção (toque), Mover, Girar, Escalar, Copiar/Colar e Excluir. Editar cordas volta ao alvo normal. Seleção individual de trajetória nesta versão; agrupamento ainda pendente. Limpar remove somente cordas. Exemplo de percursos cria dois trajetos sobre as cordas existentes.
- ▶ Traj. inicia todos os percursos ativos e muda para Tocar. Veículos possuem grupos MIDI independentes entre si e do dedo, reutilizando timbre, duração, modulação e transporte I5.4f. Parar elimina apenas vozes das trajetórias. Troca de painel não interrompe. Ocultação/saída para os percursos. Edição de percurso ou instrumento interrompe o movimento para recalcular cruzamentos.
- Relógio `AudioContext.currentTime` compartilhado, fallback performance.now quando o host não fornece o contexto. Polling nominal de 15 ms; eventos vencidos em ordem. Não é agendamento antecipado sample-accurate: há jitter de despacho. Atraso >0,5 s ou orçamento de 1.024 eventos por bomba excedido interrompe. Gravação live registra timestamps efetivos de despacho e encerramento, não tempos matemáticos ideais. Trajetórias e toque manual entram na mesma tomada; monitor anterior continua excluído. MIDI e JSON de eventos já existentes; snapshot inclui trajetórias mas persistência integral não implementada.

## Aceite

1. Harpa > Opções > Exemplo (seis cordas). Traj. e desenhe curva cruzando cordas. Percursos > Período 3 s. Crie outra com 5 s; Fechar percurso se tiver três pontos distintos. ▶ Traj., observe os veículos, ouça e toque manualmente. Experimente ida e volta, inversão, dois veículos e zoom. Alternativamente use Exemplo de percursos.
2. Percursos > Editar trajetórias; Mover, Girar, Escalar, Copiar/Colar, Excluir. Mude período/velocidade. Editar cordas volta ao instrumento. A escala muda comprimento, mantendo período fixo e recalculando velocidade.
3. Ambos > Gravar tomada; inicie percursos, toque, conclua, pare percursos e Ouvir. Grave segunda tomada com monitor. Confira exportação MIDI (eventos, não geometria).
4. Verifique volume/toque I5.4f. Nenhum ajuste de dinâmica nesta entrega; hardware não homologado.

Pendentes: I5.4c, persistência, MPE/MIDI 2.0, WAV/MP3, automações; agrupamento de trajetórias, agendamento antecipado, R10. Porta 8954. Não publicar.
