# Player R7.3.1 — regressão de visibilidade

Relato Android após R7.3: legenda, animação, gráfico e controles sobrepostos não vistos; duas Câmaras de Wilson no catálogo. Estado local reportado pelo usuário, não verificado por hashes nesta sessão. Base esperada: `cb02b0e17af8e180f1d9245291695639c84d5e82`, branch `experiment/distributed-worlds-p4b3`.

Causa reproduzida no navegador: o CSS de bootstrap em `apps/web/index.html` usa `visibility:hidden!important` em filhos diretos do body sem excluir `#ss-player-overlay`. O R7.3 havia corrigido apenas `display:none!important` no CSS de modo jogo. O teste anterior omitia a regra de bootstrap. Corrigir a lista de exceções e afirmar explicitamente `display` e `visibility` no ciclo de vida do acetato. Não modificar a física, o GIL, a narração ou o estúdio.

Catálogo: manter somente a Câmara de Wilson EF9 (com GIL e guiagem). Preservar o arquivo clássico `wilson-observacao.stage.json` e sua validação; não deletar o experimento. 13 entradas visíveis. Build R7.3.1 identificado na página. Auditoria do frame registra glass, overlayDisplay, overlayVisibility e overlayBuild.

Teste Chromium: estilos reais do bootstrap, modo jogo e frame, componentes reais de apresentação, canvas substituto, SVG original da página e marcações de voz simuladas. R7.3: visibility hidden; R7.3.1: visible, gráfico, legenda e controle SVG clicável em horizontal e vertical, limpeza aprovada. Navegação integral com iframe foi bloqueada por política do Chromium neste ambiente. GIL original: compilador, frames distintos e loop verificados em Node; não validado junto ao WebGL real. Teste de regressão permanente inclui CSS bootstrap e propriedades de visibilidade. Android e gates do checkout completo pendentes. Não publicar antes de validar. Sem commit/push no repo real.

Próximos passos: confirmar abertura da EF9 em porta nova; se falhar, obter auditoria e captura. Continuam pendentes GIL associado ao tempo físico, planos 2D 3D/billboards, ativos canônicos, Estação integral, áudio externo/MIDI e PixelBras opcional.
