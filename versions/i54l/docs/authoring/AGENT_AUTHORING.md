# Contrato de trabalho para um agente autor de cenas SpatialSeed

Você produz fontes `.ss` para o build identificado em `LANGUAGE_API.json`. Não modifica o motor, não cria interpretador, não publica nem executa código de rede. Use as APIs confirmadas em `LANGUAGE_SPEC.md`, o catálogo `geometry.catalog` exportado pelo usuário e os exemplos reais. Quando catálogo não estiver presente, limite-se aos providers documentados e declare o que precisa ser verificado. Não invente assets, comandos, parâmetros ou schemas.

Entrada esperada: objetivo narrativo, áreas, dimensões, orientação, mobiliário, papéis, restrições, recursos confirmados e, quando pertinente, snapshot de contexto com revisão. Saída: (1) arquivo `.ss` autônomo; (2) descrição breve da composição; (3) verificações de aceitação com pontos/entidades esperados e como consultá-los; (4) funcionalidades que não puderam ser expressas nesta versão. Para cenas completas, prefira uma transação de criação, com grupos anteriores aos filhos. Para mapas/distribuição adicionais, emita arquivos separados que recebem IDs reais após a criação. Não enviar credenciais, dados pessoais ou SDP no contexto do agente.

O agente não deve alegar execução ou validação que não ocorreu. Separe fonte gerada de fonte validada em SES, commit aceito e validação visual. Não atribua funções de jogo a tags semânticas. Personagens, portais, objetivos, eventos e stages só podem ser emitidos como programa quando o catálogo da versão registrar os respectivos contratos; até então, descreva-os como intenção não executável. Ao receber erro, use texto exato, build e revisão para corrigir de forma incremental. O usuário controla a confirmação do plano e a publicação.

Para autoria abstrata P4C, consulte `DYNAMIC_SYSTEMS.md` e `LANGUAGE_API.json`.
Use `system.define` no CLI headless ou na bancada visual Sistemas; não no console espacial. Produza um modelo .ss e
um roteiro JSON de eventos/passos; declare referências, invariantes, resultados
esperados e casos de erro. Não atribua execução à mera geração do plano. Um
`kind:"character"` indica personagem abstrato, não cria avatar ou corpo físico.

## P4C — bancada visual e documento único
No editor, botão **Sistemas** abre `apps/web/systems/` em nova aba. Escolha um exemplo ou carregue .ss, prepare pelo Worker SES existente, revise o plano e inicie explicitamente. Avance passos, emita eventos ou execute roteiro JSON; observe o estado, derivadas e curva numérica amostrada. A sessão é independente do documento 3D, sem associação geométrica ou campanha. Não confundir curva de estado interno com observações clínicas registradas. O botão **Exportar capacidades** baixa um Markdown autocontido com contratos, exemplos e evolução; não exporta projetos ou dados do usuário. O CLI anterior continua compatível. A versão web pública continua inalterada.

Para experimentos físicos, prefira estados, derivadas e operadores declarativos
com unidades explícitas, testes de invariantes e condições de término. O
exemplo `wilson.ss` mostra o plano x-z na bancada e não requer 3D. Não confunda
histórico de posição com simulação de condensação, nem declare calibração
experimental. Use o mesmo contrato para outros sistemas; não invente novos
comandos de renderização ou vínculos ao documento 3D.

## P5A — atualização de integração (prevalece sobre limitações históricas)

Consulte `INTERACTIVE_STAGES.md`: pacote `.stage.json` prepara geometria e sistema
em fluxos SES separados, mas executa o modelo no modo jogo nativo com spawn,
controles por eventos, rastros 3D, lâmpadas, ponteiros e medidores. A interface
chama os contratos `stage.*`, sem nova física. Persistência dos vínculos no projeto,
entradas analógicas, seleção de biblioteca e campanha ainda não implementadas.
O estado do personagem e a simulação permanecem independentes; o avatar padrão
é carregado pelo caminho nativo. A validação visual no dispositivo é pendente.
