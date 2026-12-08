# Gamebras S1.89 — Núcleo físico nativo regional

Patch incremental sobre S1.88. Base conferida a partir do arquivo de contratos recebido; o instalador verifica os hashes novamente e não modifica os fontes de CharacterPhysics, CollisionWorld, CharacterBodyFrame ou renderer. Sem commit/push.

## Arquitetura

- `packages/game-runtime/src/domain-physics-s189.mjs`: adaptador de coordenadas locais alinhadas à gravidade, transformação da geometria de colisão e chamada do solver nativo. Conserva estado de contato, apoio e aceleração do personagem. Não é um novo solver.
- `packages/game-runtime/src/GameRuntime.js`: substitui apenas a chamada regional do integrador antigo pelo adaptador; o caminho exterior permanece inalterado. Base direcional deriva da câmera observada. A telemetria usa o estado físico real.
- `apps/gamebras-s147/domain-ui-s186.mjs`: informa núcleo físico e apoio dentro de Experimentos. Atualizações de versão nas importações existentes para evitar cache do navegador.
- `ThreeRegionRenderer.js` e módulos anteriores incluídos no ZIP são exclusivamente fixtures de regressão; não são copiados ao checkout.
- `MEMORIAL-S189.md` e `README-S189.md`: histórico e critérios.

## Instalação e reversão

Extraia o ZIP para um diretório temporário. `python -u instalar.py` verifica base e executa testes sem escrever no checkout. `python -u instalar.py --apply` repete as verificações e aplica com backup na área Git do worktree. Não execute ambos se desejar apenas instalar: --apply já executa os gates. O instalador imprime os caminhos, HEAD, branch e status reais. Se houver divergência de hash, interrompe. Não sobrescreva alterações locais.

A reversão usa `python -u instalar.py --rollback` a partir do mesmo diretório extraído; valida hashes pós-instalação e backup antes de restaurar. Feche o servidor antes de reverter. Um backup revertido não é reutilizado automaticamente.

## Teste no jogo

Use a campanha S186 com `domains185=1&mission186=1`. Compare o movimento exterior sem caixas; entre nas câmaras caminhando; verifique aceleração, apoio, salto e escala. Em Experimentos, o núcleo deve ser CharacterPhysics também no interior, com identificador de apoio `domain189|...` ou colisor nativo. Teste encolher durante o salto. Para sair ainda é necessário retornar ao tamanho inicial. Se uma transferência falhar, envie a mensagem do painel e o estado do apoio.

## Validação e limites

6544 passos do novo teste com fontes físicas reais recebidas e inversão afim auxiliar somente no teste local; o instalador repete com as dependências reais. Regressões S181–S188 aprovadas. Ainda não testados WebGL completo, Android, GLB efetivo, desempenho nas menores escalas ou vitória ponta a ponta. O solver do avatar é agora compartilhado, mas os pesos não foram migrados, as políticas de residência e o rebase de saída redimensionada continuam pendentes, assim como a cadência esquelética e landing. Ver memorial para detalhes.
