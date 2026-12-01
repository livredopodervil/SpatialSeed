# Gamebras S1.69 — Menu compacto unificado

Base: S1.68. O instalador verifica Git, hashes dos três módulos substituídos,
árvore S1.67 e âncoras únicas no HTML, bootstrap e bindWebInterface. Backup em
.git/gamebras-s169-local; `python instalar.py --rollback` reverte apenas se os
arquivos ainda corresponderem aos hashes instalados. Sem commit/push.

## Uso

Ação abre o menu compacto. Arraste a alça ⋮⋮ Ferramentas para movê-lo; a posição
é retida durante a sessão. Toque numa categoria, ou mantenha o dedo e arraste
horizontalmente para a área que se abre, soltando na opção. Arrastar no sentido
vertical pode rolar listas compridas. O menu escolhe a direção de abertura pelo
espaço disponível. Quando não cabem todas as áreas, Voltar recupera o nível anterior.
Diminuir/Crescer continuam contextuais no primeiro nível. Seleção de ferramentas
fecha o menu, para liberar a cena; edição residente mantém o menu após criar/selecionar.

- Navegar: Personagem; Navegação SpatialSeed (apresentação de autoria e gestos
  do renderer original); Órbita/Pan/Zoom (adaptador S1.68 para controlador
  nativo); Enquadrar seleção.
- Criar: Geometrias SpatialSeed abre o painel de criação original; Criar objeto
  conserva o fluxo residente S1.66.
- Editar: Selecionar, Mover, Girar, Escala via `tool.set` nativo; Malha/faces e
  histórico via interfaces/comandos nativos; edição residente permanece separada.
- Desenhar: ferramenta tubular S1.68 e painel original de caminhos/malha.
- Cena: console, salvar JSON, menu de sala e operações anteriores.

A transição para navegação/edição nativa usa `setRuntimePresentationMode('authoring')`
com a sessão física ativa, desativa a câmera seguidora e evita concorrência dos
handlers de câmera/teclado do jogo. Retorne por Navegar > Personagem; se houver
edição de malha aberta, confirme ou cancele no painel nativo antes. Não transforme
o próprio avatar nativo: alterações em seu objeto canônico podem encerrar a sessão.
As ferramentas nativas editam o sandbox; a janela residente não é inteiramente
representada nesse sandbox. Não há ainda ponte de gizmos para todas as instâncias
multiescala nem unificação de histórico. O painel tubular é o da S1.68, não uma nova
correção de raycasting. A integração com o renderer real precisa de teste no Termux.

## Validação

`node test.mjs`: árvore, caminho após criação, comandos nativos, proteção do modo
malha e retorno ao jogo com runtime simulado. `python test-browser.py`: Chromium
com DOM de teste, regra de ocultação do iframe, toque, expansão por arraste de
mouse, deslocamento pela alça, viewport compacto e execução única. Não inclui
WebGL real nem gestos Android reais.

## Execução

`cd ~/SpatialSeed-Gamebras-S1; python apps/gamebras-s147/server.py --repo "$PWD" --root "$HOME/gamebras-exposicao-rd" --port 8872`

http://127.0.0.1:8872/apps/gamebras-s147/?room=ms:0:0&scaleWindow=1&scaleExit=1&scene163=1
