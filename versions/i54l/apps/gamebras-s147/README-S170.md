# S1.70 — menu persistente e acesso livre à escala

Patch incremental para S1.69. Não migra o documento nem modifica histórico ou objetos existentes. Não há publicação Git.

## Menu

Um botão Ação independente do HUD do personagem permanece no iframe quando a apresentação nativa esconde os controles do jogo. Alça deslocável, abertura hierárquica por toque/arraste, expansão para o lado disponível. Para ferramentas cujo botão original contém SVG, o menu copia o SVG e a aparência/dimensões computadas do botão real, agrupando os ícones em linhas. Caso o controle não exista ou não tenha SVG, mostra o rótulo (não inventa outro ícone). Isto não é ainda a incorporação integral do layout/customização do HUD original.

Editar > Selecionar objetos: toque, área, pincel, laço. Desenhar > Distribuir pelo caminho: encaminha ao botão original `#edit-hud-tool-draw-array`, com confirmação de estado ou erro. Tubo, varredura, extrusão, revolução e parâmetros permanecem disponíveis. A ação de distribuição depende de uma seleção e das regras do SpatialSeed. Para retomar o jogo, Ação > Navegar > Personagem.

## Escala

Por padrão `scaleAccess170` permite in/out, sem condição de proximidade. O marcador de autorização é a posição atual do personagem; o piso de origem vem de `body.bounds.min[1]`. Destinos são os vizinhos residentes já existentes. A operação ainda exige personagem apoiado, salto inativo, destino residente e trajetória viável. Os vínculos específicos continuam contextuais em submenu separado. Ao saltar de modo de câmera livre, retorna ao modo Personagem. Se houver edição de malha ativa, é necessário confirmar/cancelar antes. Não há teleporte nem salto no ar. A altura do ápice e o percurso podem impedir uma transição em alguns locais; isso não foi testado com WebGL real.

## Unificação de espaço: etapa seguinte, não implementada neste pacote

A janela usa instâncias `InstancedMesh` e descritores próprios para os objetos residentes; o editor nativo usa o documento do sandbox, o índice espacial, o histórico e os colisores nativos. O botão unificado não converte esses dois modelos. A migração correta precisa de uma identidade canônica por objeto/ambiente, uma projeção no referencial ativo para renderização, seleção e física, e operações de edição em coordenadas locais que não criem entradas falsas no histórico quando o referencial muda. Não copiar objetos residentes sobre objetos nativos: duplicaria geometria e colisão. Necessário preservar UUIDs, hierarquia, materiais, paths, scripts e animações. A política de acesso é independente da geometria. `diagnostico-unificacao.py` captura uma lista limitada dos contratos de código do checkout para implementar essa migração; não inclui assets, documentos, cenas, credenciais, ou configuração Git. Inspecione o ZIP antes de compartilhar.

## Validação

`node test.mjs`: árvore, seleções, despacho ao HUD com runtime simulado, política de escala (143 posições), retorno protegido. `python test-browser.py`: DOM simulado no Chromium com botão nativo SVG, HUD original oculto, toque, deslocamento, drag, adaptação a viewport estreito e despacho de distribuição. Não é teste de física, raycasting ou WebGL real. Instalador testa sintaxe e lógica, verifica hashes/âncoras; reversão em `.git/gamebras-s170-local`. `python instalar.py --rollback` reverte somente se os arquivos instalados não tiverem mudado.
