# Gamebras S1.73 — Autoria nativa e objetos fixos no espaço

Base: S1.72 instalada; os hashes dos módulos alterados são conferidos. Os contratos do SpatialSeed foram fornecidos em `gamebras-s170-contratos.zip` (HEAD 02fb80c481acf7e712c1811284855f7fb5a04ff4). Não há commit, push, apagamento de cenas ou alteração de assets.

## Menu

O seletor superior escolhe o contexto, e o botão Ação permanece ao lado de Correr/Pular. O menu compacto, móvel e hierárquico tem apenas Diminuir, Crescer, Navegar, Criar objeto, Editar, Desenhar e Animação. O editor de objetos residente antigo não aparece no menu; o console antigo permanece disponível e os seus objetos/traços não são apagados.

- Criar: painel Geometrias do SpatialSeed.
- Editar: selecionar por toque, área, pincel ou laço; gizmos de translação, rotação e escala; apagar seleção (confirmação); tornar alvo ou retirar alvo. A exclusão pelo menu rejeita o personagem, as âncoras do jogo e grupos que as contêm.
- Desenhar: tubo na face, tubo nativo, distribuição e superfície/helper. Distribuir seleção no caminho selecionado aciona o botão nativo `edit-hud-array-along-path` (selecione os objetos e um caminho compatível). Desenhar caminho com objetos selecionados usa o pincel de distribuição nativo em modo seleção. Criar objetos ao longo do caminho selecionado usa `PathToolService.inspect` e `path.array.points.create` em modo catálogo, com caixa, esfera ou cilindro, espaçamento automático. O objeto selecionado precisa ser reconhecido pelo serviço nativo como caminho; não é uma distribuição volumétrica sobre qualquer sólido.
- Animação: painel original e presets `spin`, `float`, `pulse`, `rainbow`, além de parar animação. Os presets usam `animation.preset` com a seleção explícita. O controle de animação não é uma segunda timeline.

## Referenciais

O cenário inicial contém avatar e âncoras físicas da sala ativa. Os demais objetos autorais nativos são mantidos no documento do SpatialSeed e, na transferência de escala, suas raízes recebem uma mudança de coordenadas pelo comando original `selection.transform`. Se `F=(t,s)` mapeia o próximo referencial no atual, a nova posição é `(p-t)/s` e a nova escala é `scale/s`, preservando a rotação. Filhos preservam seus transforms locais. Não é um objeto carregado pelo personagem. A validação rejeita hierarquias cíclicas, âncoras reparentadas e valores além dos limites numéricos; não vincule objetos autorais ao avatar/âncoras. A operação é realizada uma vez no handoff, não a cada frame. Objetos residentes antigos continuam em seu próprio armazenamento; não houve migração geral do documento. A cena nativa e a cena residente ainda têm exportações separadas; exportações/reimportações entre referenciais não são tratadas nesta etapa.

O rebase é um lote normal do Sandbox, portanto entra no histórico. Não execute undo/redo atravessando uma mudança de escala pelo console/editor nativo: isso pode restaurar coordenadas de outro referencial. A sincronização completa de histórico, animação ativa durante o salto, persistência por nível, descarregamento de objetos nativos distantes e colisões nativas na transferência ainda estão pendentes. A atualização de colisores nativos segue o agendamento original do SpatialSeed; não foi demonstrado que a transferência não produz um frame físico intermediário. Não são alterados os parâmetros do motor de colisões.

## Alvo

Selecione uma caixa nativa com a ferramenta Selecionar e use Editar → Tornar alvo. As ações de escala passam a ter Livre e Sobre alvo. O ID marcado permanece até ser retirado ou apagado. A opção de aterrissagem valida um colisor de caixa único, sólido, topo horizontal e área compatível com o tamanho resultante do avatar. Usa o centro do topo como ponto de pouso e desativa o desvio lateral durante a descida dirigida do salto alvo. A altura deve ser alcançável pelo salto existente. A escala livre continua disponível. A marcação é de sessão; não se persiste em arquivo, nem se cria automaticamente um ambiente filho dentro do volume selecionado. A opção Crescer sobre alvo pode ser recusada se o personagem não couber. Não se trata de uma navegação arbitrária para dentro de qualquer malha. O alvo pode estar bloqueado por outro objeto e não houve teste real de colisões no WebGL. Evite animar o objeto-alvo durante o salto.

## Testes e instalação

Executados no ambiente de desenvolvimento: Node (`test.mjs`, 720 mudanças de referencial em 60 cadeias, filhos preservados, guardas, cálculo do topo e despacho de ferramentas com mocks); Chromium fixture (`test-browser.py`, seleção, alvo/exclusão visíveis, submenus de distribuição e animação, 26px e três botões). Não foi executado o navegador completo com Three.js/SpatialSeed. O teste `test-native.mjs` é executado pelo instalador no Sandbox/reducer real do checkout, com dependências reais. Se falhar, o instalador interrompe antes de escrever.

`python instalar.py` (preflight); `python instalar.py --apply` (aplica). `python instalar.py --rollback` no diretório extraído restaura apenas arquivos cujo hash pós-patch é idêntico ao registrado, preservando o backup. Backup no Git do worktree `gamebras-s173-local`.

## R2 — resolução de módulos no teste Node

O preflight usa o importmap de `apps/web/index.html` para resolver `three` e `three/addons/` para os módulos locais. Não instala pacotes, não escreve em node_modules, não altera o código de runtime e não ignora o teste nativo. Requer Node com `module.registerHooks` (incluindo Node 26).
