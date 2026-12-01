# Gamebras S1.72 — Piso físico, tubos sólidos e plano de desenho

Base S1.71; contratos reais do checkout S1.70 recebidos no ZIP (HEAD 02fb80c481acf7e712c1811284855f7fb5a04ff4). Os módulos alterados desde então são os distribuídos nos patches anteriores. O instalador verifica todos os hashes das bases antes de escrever, preserva as demais alterações locais, não faz commit nem push.

## Correções

- O direcional não é mais escondido na apresentação nativa. Posição fixa, diâmetro `min(112px,32vw)` nas duas apresentações. Correr, Pular e Ação continuam no grupo original. Mudança de contexto, troca de câmera e abertura/fechamento do desenho tubular cancelam capturas e entradas pendentes; salto de escala já armado não é cancelado pelo reset de entrada. O modal de desenho ainda intercepta gestos enquanto aberto.
- A sala ativa é acrescentada ao conjunto de colisores analíticos residentes, junto aos ancestrais e filho imediato. As âncoras de renderização `adj-0-...-s160` são excluídas dos sólidos nativos enquanto esse conjunto está instalado. A atualização do mundo preserva os colisores residentes e não duplica a sala ativa. O renderer recupera a matriz do proxy para objetos comuns e geometrias heterogêneas quando a matriz do lote está zerada por visibilidade. Famílias de instâncias não recebem essa substituição, pois possuem matrizes por ocorrência. A causa encontrada no código explica o relato de perda de piso, mas não houve reprodução no aparelho.
- Os tubos residentes passam pelo `GameCollisionProjection.freezeMeshPart` original, produzindo colisores `triangle-mesh` a partir da mesma geometria que aparece na tela. Um colisor por traço, recalculado quando a matriz ou geometria muda. O conjunto ativo inclui traços dos ancestrais, nível ativo e filho imediato. Criação, remoção por importação, transformação do suporte e rebase atualizam a física; o JSON existente continua compatível. Limite de 32 traços por sala/256 total, 768 entradas de colisão adicionais. Não há BVH novo; avaliar desempenho em cenas densas.
- Desenhos nativos do sandbox continuam usando a projeção física nativa e a propriedade game.collisionMode (solid por padrão). Não há duplicação de tubos nativos. Desenhos ainda podem ser inseridos perto ou dentro do personagem; colisões finas e penetração precisam ser testadas. O próprio tubo residente não é ainda um alvo de seleção de face da ferramenta especial.

## Desenho e helper

`Contexto: Desenho` → `Ação` → `Superfície / helper`.

- Superfície dos objetos selecionados: selecione antes os objetos nativos por `Edição → Selecionar`. A operação chama `drawing.target.set` com `source: surface-selection`. Usa a projeção de superfície original (caminhos e distribuição pelo caminho). Para uma face de um objeto nativo, selecione-a no editor de malha e escolha Plano da face selecionada. Superfícies aderentes não podem ser deslocadas independentemente do objeto.
- Plano da vista, XY, XZ, YZ: escolha o referencial do helper.
- Mostrar/ocultar helper: `drawing.target.helper.set`. Mover/girar: `drawing.target.edit.set`, `drawing.target.gizmo.set`. Avançar/recuar plano: offset ±0,1 unidades do referencial ativo. Concluir edição mantém o plano; liberar remove o alvo. Iniciar nova ferramenta de desenho nativa encerra a edição do gizmo sem remover o alvo.
- Em Tubo na face (residente ou face plana nativa), botão Helper: ligado/desligado controla o contorno da face. Outra face permite nova seleção. Os gizmos de plano nativos não editam ainda as instâncias residentes do Gamebras. O helper nativo não está conectado ao modo de desenho tubular especial: use Tubo nativo/Distribuir pelo caminho para desenhar no plano editado. A integração espacial do documento permanece pendente.

## Validação

Executados localmente: Node (13 ações da árvore/helper com runtime simulado, 400 janelas e 50 atualizações de colisores com métodos reais e dependências simuladas), Chromium fixture DOM (direcional estável entre contextos/modos, menu e hierarquia). Não executado localmente: Three.js e motor físico completos, porque o diagnóstico não contém as dependências transitivas. O instalador executa antes de escrever o teste da física real do checkout (6 pisos, repouso do personagem e raycast triangular), e verifica a existência do projetor nativo. Se falhar, não instala. Não declare a correção confirmada antes do teste WebGL e do teste de interação no Android.

## Instalação e reversão

`python instalar.py` e `python instalar.py --apply`. Reversão: `python instalar.py --rollback` no diretório extraído, com hashes intactos. Backup no Git do worktree `gamebras-s172-local`.
