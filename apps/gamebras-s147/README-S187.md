# Gamebras S1.87 — Convergência de escala visual e controle

Patch incremental para S1.86 exata. A campanha Estação Gravidade, documento, colisores exteriores e arquivos de física nativa são preservados. O avatar e seu esqueleto são os mesmos; sem assets ou bibliotecas novos.

## Alterações

- `packages/renderer-three/src/ThreeRegionRenderer.js`: API explícita de escala física da raiz `character-animation`, preservada em resync/reanexação. Outras camadas continuam com escala unitária; as dimensões do proxy não são copiadas. `orientGameCamera187` ajusta a vertical da mesma câmera.
- `packages/game-runtime/src/GameRuntime.js`: sincroniza o fator físico `pose().scale` com a raiz esquelética dentro dos domínios; restaura 1 na saída, stop ou falha de entrada. Usa base direcional compartilhada, câmera regional amortecida e vertical progressiva. O exterior conserva o solver e o caminho visual S157. O fator visual não modifica os dados de autoria.
- `packages/game-runtime/src/character-convergence-s187.mjs`: funções de base direcional e amortecimento testáveis. `apps/web/bootstrap/domains182/avatar-domain-s183.mjs`: usa componentes XZ vindos da mesma base do exterior e convenção corporal +X. Ainda é um integrador separado.
- `native-s186.mjs` e `domain-ui-s186.mjs`: mostram fator de escala esquelética efetivamente aplicado na raiz. Não equivale à medição absoluta da altura do GLB.
- `createWebRuntime.js`, `scale-jump-ui-s157.mjs`, `packages/game-runtime/src/index.js`, `apps/gamebras-s147/index.html`: importação/cache. `MEMORIAL-S187.md` e `README-S187.md`: documentação.

## Teste principal

Abra a campanha, entre na câmara A, afaste a câmera pelo painel Câmera (distância de acompanhamento) e pressione −. Compare a régua da câmara e o personagem: a indicação física e o fator da raiz esquelética devem cair juntos até 10%, e os pés devem continuar no piso. Pressione + para retornar ao tamanho original. Caminhe para fora e entre na câmara B: o enquadramento e a vertical devem mudar gradualmente; joystick para frente e marcha devem concordar com a câmera após a transição. Teste também fora das câmaras com `domains185=0`.

## Instalação e validação

`python instalar.py` faz preflight sem escrita, verifica hashes da S186 e contratos nativos. `python instalar.py --apply` aplica com backup no Git dir do worktree. `python instalar.py --rollback` reverte apenas este patch, recusando sobrescrever alterações posteriores. Sem commit/push. Feche servidores antigos antes de testar. O código de teste exige Node com `registerHooks` como nas versões anteriores.

Local: análise sintática e regressões S181–S186; S187: métodos reais extraídos do renderer com doubles, 640 combinações de movimento e orientação, câmera em quatro gravidades. O teste nativo obrigatório repete as regressões com Sandbox/CollisionWorld locais e verifica 28 bounding boxes de uma malha geométrica de teste com a Three.js real do checkout. Não foi possível rodar esse gate aqui; não é teste do GLB do personagem nem de WebGL. O aparelho ainda precisa confirmar aparência, ancoragem dos pés, controles e câmera. O servidor, branch e HEAD reais serão confirmados pelo instalador.

## Limites

O solver interno permanece `RoomAvatar183`, pois a fonte integral de `CharacterPhysics.js` não veio nos pacotes de referência. Este patch não muda `CharacterPhysics.js`, não unifica contatos, não elimina o limite de saída no tamanho de entrada e não implementa física de corpos rígidos comum. A câmera de acompanhamento usa a vertical gravitacional e amortecimento, mas a órbita livre ainda segue a infraestrutura anterior. O alinhamento absoluto entre a malha esquelética importada e o colisor depende da calibração original; não se declara corrigido qualquer desvio residual de pivot. Próximo passo: adaptar o solver nativo para gravidades ortogonais e reutilizar seu controle de apoio, colisão e salto. Para esse passo, anexar os arquivos nativos da instalação efetiva.
