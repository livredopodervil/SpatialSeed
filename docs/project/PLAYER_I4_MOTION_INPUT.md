# Player I4 — sensores, controles independentes e recuperação do segundo orbital

Autoria do projeto: Rogério Duarte. Base de instalação esperada: `experiment/distributed-worlds-p4b3`, HEAD `cb02b0e17af8e180f1d9245291695639c84d5e82`, estado I3a.1 (ou anterior reconhecido pelo instalador cumulativo). A cópia do agente é uma fixture de arquivos recuperados e verificados contra os hashes das entregas; não é o checkout integral do Termux.

## Alterações e demonstração

- `InputRuntime`: orientação, aceleração, gravidade e velocidade angular em eventos passivos, sem polling; ativação explícita, permissões, timestamps e cursores existentes. Calibração pela primeira amostra válida, transformação dos eixos conforme rotação da tela, zona morta de 2°, saturação a 25°, fallback para controle manual após 350 ms sem amostra. Desativação na saída e invalidação das amostras em blur/pagehide. Sem acesso a sensores por padrão; nenhum envio de amostras a servidor. A captura continua na thread principal e depende do navegador.
- `Corredor Orbital · Zaxxon (I4)`: segundo pacote recuperado de `corredor-orbital-zaxxon-p5c.stage.json` fornecido anteriormente, mantido junto com Neon. Ativar inclinação na posição neutra, iniciar, inclinar e usar laser/propulsor; controle manual prevalece sobre eixos de inclinação. Velocidade inicial 0,35 unidade/passo (era 0,16), deslocamento lateral 0,33 (era 0,15) e vertical 0,20 (era 0,09). Trilha nova de quatro pistas, baixo a partir da nota MIDI 36 (~65 Hz). Não é confirmação de que o pacote recuperado corresponde exatamente à versão que o usuário preferia.
- Direcional: 100–144 px CSS, margem de 14 px à esquerda e 12 px embaixo além do padding existente; manopla 40 px. Alterações restritas ao Player.
- Laboratório musical: instrumento e dock compartilham fluxo flexível, com área reservada ao direcional e aos controles laterais, rolagem em telas pequenas. Não é ainda um colisor 2D universal nem um editor de posição de widgets.
- Controles do overlay: pointerdown também em botões HTML, sem depender de click primário; confirmação acústica direta nos stages que optaram por feedback, fila FIFO de até 32 ações, invalidação de pendências ao sair, indicação de saturação. O processamento das ações continua serializado; não há garantia de resposta física imediata.
- Parábolas: botão Lançar projétil emite `launcher.fire`, restaura posição/estado sem apagar ângulo/velocidade e retoma execução quando pausada. Som sintético de lançamento no overlay. A atividade inicia com projétil em repouso.

## Validação e limites

I4 testado em Node 22 com eventos de sensores simulados, permissões recusadas/canceladas, calibração, orientação da tela, fallback por amostra antiga, cursores independentes, geração PCM do Zaxxon, descritores de lançamento e dois toques secundários em controles do overlay. Regressões I1, I2, I3, R4, R7.2 executadas na fixture. Teste Chromium com CSS recuperado e HTML representativo: 390x844, 844x390, 558x251, dock e instrumento sem interseção, área do direcional separada; em 558x251 é necessário rolar o painel. O acesso HTTP ao Player completo foi bloqueado no ambiente de execução. Não testado no Android real, não medido o atraso físico, não verificada a qualidade auditiva. Os gates integrais SES, PWA e distribuição permanecem obrigatórios no instalador.

## Teste de aceitação no aparelho

1. Abrir Zaxxon, ativar inclinação segurando o aparelho em posição neutra e iniciar. Inclinar, testar direcional manual e manter movimento enquanto dispara laser/propulsor. Desativar inclinação e confirmar retorno ao controle convencional. Se houver bloqueio de permissões, usar direcional e registrar mensagem.
2. Abrir laboratório musical, testar várias notas e controles da composição com segundo dedo, em retrato e paisagem. Confirmar se o painel permite rolar sem obstruir o direcional.
3. Abrir parábolas, tocar em Lançar projétil, observar trajetória e som; alterar ângulo, relançar sem sair.
4. Testar Neon e Zaxxon, registrar qual corresponde à preferência; informar o nome e erro da corrida que falha.

## Roadmap e regressões relatadas pelo usuário

I2 e I3 aprovados pelo usuário. I4 deve integrar o candidato à publicação, condicionado aos gates e teste real. Em cada passagem, produzir relatório técnico, teste de aceitação e adaptar/criar demonstração de capacidade. Não excluir experiências sem autorização. Próxima passagem I4a: localizar a falha real do Autódromo sinuoso, revisar todas as músicas com motivos/rítmicas/timbres distintos e maior presença de graves, reinício automático opt-in de partidas com intervalo e preservação da pausa/saída, extensão do layout sem sobreposição a outros HUDs. Revisar simultaneidade dos controles nativos além do overlay; investigar traço imediato e captura de gestos do editor sem duplicar mecanismo existente. I5: identificar e deslocar gargalos medidos; R10: MIDI e síntese avançada. Publicação somente após autorização. Nenhum commit/push/merge/reset no checkout do usuário.
