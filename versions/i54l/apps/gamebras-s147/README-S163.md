# Gamebras / SpatialSeed S1.63 — autoria multiescala experimental

Requer S1.62 instalada sobre S1.61-r2. Ative `?room=ms:0:0&scaleWindow=1&scaleExit=1&scene163=1`. Sem `scene163=1`, a janela anterior continua disponível; a reorganização dos controles vale também para o modo anterior. Nenhum commit, push ou alteração de dados existentes. Preflight: `python instalar.py`; aplicação: `python instalar.py --apply`; reversão: `python instalar.py --rollback` (apenas se os arquivos ainda coincidirem com os hashes instalados). Backup no Git.

## Controles e console
No HUD do jogo permanecem Correr, Pular e Ação, separados do direcional. Os handlers nativos de corrida/salto e o painel Ação existente são preservados. Diminuir, Crescer, Pegar e Soltar aparecem dentro do painel Ação, por proximidade. Ação > Editar cena / Console abre o editor de descrições multiescala. O botão Console no cabeçalho abre o mesmo painel. As setas, rotação, escala e vínculos preenchem o comando para revisão; Executar aplica. A entrada aceita até 20 linhas, executadas sequencialmente; não é uma transação única para o conjunto de linhas. Ctrl+Enter executa.

Exemplos (coordenadas na sala de apoio, Y vertical, posição na base do objeto):

```
listar
criar caixa cubo 2 0 1 .6 .6 .6 #efb34d
mover cubo .2 0 0
girar cubo 45
escala cubo 1.2 1.2 1.2
link cubo dentro
desvincular cubo
pegar cubo
soltar
salvar
```

O comando pegar requer proximidade de 2,5 unidades na escala do personagem, tamanho máximo de 2,5 e nenhum vínculo. Soltar coloca o objeto a 1,8 unidade no eixo +X da posição do jogador, no piso da sala de apoio, se dentro dos limites. Mova-se se não houver espaço. Um objeto transportado é uma entrada de inventário (ainda não aparece preso à mão). Durante mudança de escala especial conserva dimensões relativas ao personagem; durante saída natural conserva dimensões físicas no mesmo referencial e, ao soltar, converte para as coordenadas da sala pai. O identificador é preservado salvo colisão de nomes no destino. O transporte não cria novo humanoide, não recarrega página, não dispara streaming no handoff.

`criar` admite caixa, mesa, banco, estante e parede. `pos`, `mover`, `girar`, `escala`, `cor`, `solido`, `apagar`, `link`, `desvincular`, `pegar`, `soltar`, `listar`, `salvar`, `ajuda`. Por padrão novos objetos são decorativos; `solido id sim` ativa colisão. Para preservar o pouso guiado existente, objetos sólidos devem ficar fora da faixa central |z| < 2,8. Não há ainda resolução de pouso por obstáculo arbitrário. A edição só ocorre no chão e fora da transição. A remoção de um objeto sólido que sustenta o jogador pode iniciar queda. O vínculo de escala é uma ação contextual ligada a um objeto; só aponta para o pai ou filho já residente. Não desloca a miniatura, não substitui a topologia geradora, não abre links para salas arbitrárias. Os vínculos procedurais originais continuam disponíveis.

## Integração SpatialSeed
`game.scale.scene.s163` é um comando registrado no runtime nativo, com argumentos estruturados `{op:..., ...}`. Ele modifica a descrição local da sala e atualiza os lotes gráficos; não altera o sandbox canônico da S1.60. O adaptador textual em `scene-command-s163.mjs` não substitui DevConsole. `ss help`, `ss commands`, `ss list objects`, `ss inspect ...`, `ss runtime query ...` chamam o DevConsole real pela API `game.console.read.s163` (somente leitura). Console original e Procedimentos nativos abrem as interfaces existentes de SpatialSeed no iframe, com aviso de que operações nativas no sandbox podem interromper o jogo; o editor nativo completo e seus gizmos não foram validados em modo jogo. Os objetos comuns do sandbox NÃO são convertidos automaticamente para descritores residentes. Não misture alterações nos colisores canônicos ou no personagem com o modo janela. A linguagem de programas do SpatialSeed continua no próprio console/painel original; a extensão dos workers de programas para emitir comandos multiescala é trabalho posterior. Os manipuladores atuais são controles numéricos/textuais, não gizmos de toque 3D.

## Modelo e orçamento
`packages/spatial-frames/src/scene-objects-s163.mjs`: identidade por `(roomId, objectId)`, protótipo, posição local, dimensões, yaw, cor, colisão e vínculo. Três arranjos procedurais de mobiliário por hash do ID, independente da profundidade. `scene-window-native-s163.mjs` adiciona um lote de capacidade 18 peças por slot (9 lotes adicionais, reutilizando BoxGeometry e MeshStandardMaterial da janela). Slots reciclam as matrizes, não o humanoide ou o canvas. No handoff apenas a raiz visual é transformada, e os colisores analíticos são recalculados para o novo referencial (S1.61 já recalculava colisores ancestrais). Nos saltos não se recria mobiliário nem se reenvia sandbox. Edição/recarga de slot atualiza matrizes apenas se a descrição do slot mudou. Mobiliário tem formas compostas por caixas; ainda não importa GLB, texturas, cenas arbitrárias nem arquitetura de planta complexa. Colisão de mobiliário nos ancestrais e sala do referencial ativo, não nos descendentes. Limites: 18 peças por sala, 128 salas editadas, uma carga, até 256 colisores extra (limite defensivo aumentado de 50). A renderização e latência real ainda precisam de medição; estes limites não são medições de RAM, VRAM ou FPS.

## Salvar
Salvar cena descarrega JSON `gamebras-multiescala.json`, contendo esquema, referencial ativo, modificações das salas por ID e carga. Os arranjos procedurais base são reproduzidos por ID; a câmera, a posição do personagem e os assets do sandbox não integram esse JSON. Abrir cena restaura os descritores dentro da sessão, sem trocar de referencial. Para restaurar uma carga, entre primeiro no referencial ativo do arquivo. Nenhum carregamento automático ou gravação no servidor. Salvar `.spatialseed` nativo chama o botão de salvamento original; esse projeto não inclui os lotes transitórios multiescala. A integração dos dois formatos em um projeto único é futura.

## Validação
Testes locais: 200 descrições de salas, 200 mudanças de referencial transportando um objeto, saída natural com conversão 1:10, vínculos, restrições de colisão, transformações, serialização, parser e oito transferências simuladas com um substituto mínimo do Three.js. Sintaxe Python e JavaScript. O instalador repete os testes e executa o teste de lotes com o Three.js real do checkout e um raio contra o colisor de caixa girada com o CollisionWorld real. Esses últimos gates não foram executados aqui com as dependências reais. Não houve teste WebGL, interface Android ou verificação da abertura dos painéis nativos no checkout atual. O instalador exige hashes exatos de S1.61-r2 e âncoras S1.62, abortando antes de modificar se divergirem.

Servidor: `python apps/gamebras-s147/server.py --repo "$PWD" --root "$HOME/gamebras-exposicao-rd" --port 8865`. Acesso: http://127.0.0.1:8865/apps/gamebras-s147/?room=ms:0:0&scaleWindow=1&scaleExit=1&scene163=1 .
