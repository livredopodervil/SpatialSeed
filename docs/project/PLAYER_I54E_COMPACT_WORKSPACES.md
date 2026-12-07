# I5.4e — HUD compacto e superfícies de composição independentes

Concepção e direção: Rogério Duarte. Desenvolvimento em colaboração com ChatGPT.
Base: I5.4d local. Main pública I5.3 (`04df9b66`) não alterada. R10 e I5.4c (persistência integral, MPE, UMP/MIDI 2.0, WAV/MP3 e automações) permanecem no roadmap.

## Contrato de interação

- Instrumento: barra compacta permanente com ícones e rótulos para criar, tocar, selecionar, mover, girar, escalar, duração/espessura, pontas, navegar, copiar, colar, excluir. Mover arrasta o corpo ou extremidade sem redimensionar; Pontas altera uma extremidade. Girar e Escalar arrastam em relação ao centro da caixa da seleção; perto do centro, deslocamento horizontal controla o fator/ângulo. Duração altera a espessura transversalmente (envelope acústico continua independente). Copiar/colar conserva geometria, duração, instrumento e grupos, com deslocamento de um passo de grade. Seleção e transformações continuam em coordenadas do mundo. Cancelamento/pinça restaura a transformação parcial; recálculo de amostras após o gesto. Modo Tocar permanece independente. Opções recolhe a barra de controles auxiliares; não remove dados.
- Timeline: barra compacta com seleção, mover, escalar (duração de nota ou escala do conteúdo do clip), copiar, colar, excluir, desfazer, refazer e opções. Seleção não arrasta; Mover altera tempo e, em notas, altura tonal; Escalar ajusta duração/escala por arraste horizontal. A alça direita continua disponível. Toque na régua temporal para definir o cursor de colagem; campo numérico permanece. Não se aplica rotação gráfica livre à timeline: eixos possuem unidades distintas (tempo e semitons). Cópia mantém restrição anterior à pista/clip de origem. Erros são visíveis no painel do compositor mesmo quando instrumento está fechado.
- Espaço de trabalho: três botões persistentes Instrumento / Ambos / Compositor. No modo Ambos, divisor arrastável (vertical no retrato; lateral na paisagem) e ajuste por setas de teclado; proporção limitada a 23–77% da região flexível. Alternar telas não desmonta os componentes, nem recria o projeto, nem para o monitor ou gravação. A proporção é mantida na sessão, sem persistência após sair. As barras de opções auxiliares são recolhíveis. Em telas muito pequenas use a área individual para maximizar a edição.

## Reutilização e limites

A classe Selection e restrições planares são as mesmas já utilizadas na I5.4d; a nova barra importa diretamente a função `compactTransformGlyph` de `CompactHudUi6.mjs`, que reutiliza a tabela TRANSFORM do HUD original (Mover/Girar/Escalar/Selecionar/Navegar) e adiciona símbolos comuns. Não instancia o HUD 3D integral (que exige DOM e comandos nativos do editor); as operações especializadas em segmentos reutilizam `transformStrings` e as operações temporais `editPerformance`. Não há rotação de notas no plano tempo/altura nem gizmos 3D. A linguagem visual continua experimental e editável. Motor de áudio e exportadores não alterados; não é correção adicional de volume/latência física.

## Aceite

1. Em retrato e paisagem, escolher Instrumento, Ambos, Compositor; arrastar divisor, voltar e verificar conservação de cordas e pistas. Recolher opções se necessário.
2. Criar duas cordas, selecionar ambas, Mover arrastando corpo/ponta, Girar e Escalar arrastando; alterar espessura pelo modo Dur.; copiar/colar e excluir a cópia. Testar cancelamento e pinça. Frequência depende do comprimento, duração da espessura; mover/girar não afeta nenhuma.
3. Gravar uma tomada, selecionar Compositor, tocar em Mover, arrastar nota e clip; Escalar arrastando horizontalmente. Copiar, tocar régua, colar, desfazer/refazer. Escutar em loop e gravar outra tomada; trocar painel durante monitor sem duplicar eventos.
4. Executar regressões completas no Termux. Nenhuma publicação nesta etapa. Porta proposta 8952.
