# Gamebras S1.71 — Ação contextual e HUD compacto

Base: S1.70. O diagnóstico recebido confirma branch `experiment/gamebras-3d-s1`, HEAD `02fb80c481acf7e712c1811284855f7fb5a04ff4`. O instalador verifica hashes dos arquivos afetados e dependências da S1.70; não altera Git, não faz push.

## Interface

- O botão Ação original da `.game-action-pad` permanece no mesmo grupo de Correr e Pular. Não há segundo botão de Ação flutuante. O HUD de jogo continua visível quando a câmera está em modo nativo, com o direcional oculto nesse modo. Não recria os controles físicos existentes nem seus eventos.
- O cabeçalho substitui visualmente o antigo botão Ação por um seletor Contexto: Todas, Personagem, Navegação, Criação, Edição, Desenho, Cena. A escolha não executa uma ferramenta e não abre o menu fechado. Ao abrir Ação, o ramo escolhido já fica expandido. Diminuir/Crescer e a raiz continuam acessíveis; criar continua levando à edição do objeto criado. Em Personagem, ações de escala e objetos ficam primeiro.
- O menu lateral mantém expansão recursiva por toque ou arraste e alça móvel. Ferramentas conhecidas usam ícones em células de 26 px (valor encontrado em `EditHud.js`). Os botões nativos usam o glifo tipográfico ou SVG original, mais propriedades computadas de fundo, borda, raio, tipografia e sombra. Os grupos herdam fundo, borda e opacidade do HUD original. Entradas dinâmicas sem ícone conhecido mantêm rótulos. Ícones Gamebras exclusivos têm glifos próprios. A alça apresenta o contexto ou o nome do item durante arraste. O menu não move nem duplica os controles nativos do editor.
- `workspace.css` não está no ZIP recebido. A aparência final depende dos estilos computados da versão instalada; o teste de Chromium usa CSS representativo, não comprova fidelidade visual no Android. A alteração não cria outra folha de estilo para o HUD nativo.

## Limites e validação

A distribuição pelo caminho continua sendo despachada à ferramenta nativa `draw-array`; seleção, gizmos e criação mantêm o despacho da S1.70. Não muda geometria, colisões, câmera, política de escala ou persistência. O diagnóstico recebido contém `scene-window-native-s163.mjs`: `SceneObjects163` é o armazenamento separado, `draw()` instancia as peças em `InstancedMesh`, e `colliders()` gera colisores próprios. `window-native-s160.mjs` usa `attachRuntimeVisual(... replaceBase:true)` para montar a janela. Unificar esses objetos com o sandbox nativo ainda exige migração da autoridade, da identidade e das projeções; não foi feita neste patch.

Testes locais: Node (sete contextos e preservação das ações gerais); Chromium com fixture DOM (trio, contexto sem abertura automática, glyph, estilo computado, 26 px, mudança de modo nativo simulada, escala, arraste de ramo, movimento da alça e viewport estreito). O runtime WebGL e a interação física no aparelho não foram executados.

## Instalação

`python instalar.py` (preflight); `python instalar.py --apply`; `python instalar.py --rollback` restaura apenas os arquivos do patch se seus hashes continuarem iguais aos instalados. Backup em `gamebras-s171-local` no diretório Git do worktree.
