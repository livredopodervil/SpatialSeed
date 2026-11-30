# Gamebras S1.74 — Tamanho local e queda livre

Base exata: S1.73-R2 (seis hashes). A seleção/edição não foi modificada nesta versão.

## Menu Ação

- Diminuir → Encolher no lugar · queda livre: impulso nativo vertical, sem entrada horizontal durante a subida. No ápice, troca de referencial por fator 0,1, ancorando os pés na mesma posição física. A física nativa assume a queda a partir de velocidade inicial zero, sem interpolação para um objeto ou destino. O direcional volta a agir no próximo passo físico. Quando a gravidade é um parâmetro numérico do motor, o impulso é calibrado para elevar os pés aproximadamente à altura original da cabeça; caso contrário, mantém o salto padrão. A altura pode ser menor por colisões durante a subida. A mudança de tamanho em si ocorre no ápice de uma vez; a câmera é transportada no novo referencial e aproxima-se pelo amortecimento existente.
- Crescer → Crescer no lugar: fator 10, sem salto nem deslocamento horizontal. A posição inicial dos pés é conservada. Uma verificação conservadora com a caixa orientada do avatar expandida e os colisores do motor recusa o crescimento caso não haja espaço livre. Não move o personagem para contornar obstáculos. O motor readquire o apoio normalmente.
- As opções Saltar para dentro/fora e Sobre alvo mantêm a trajetória anterior, para futuras configurações de objetos.
- Mensagens de progresso aparecem sobre o jogo, sem depender da abertura do painel lateral.

O rebase mantém as coordenadas físicas dos objetos nativos conforme S1.73; a geometria residente continua em sua janela. O corpo do avatar conserva dimensões canônicas no referencial novo, logo o tamanho físico muda. Gravidade, velocidade e controle em queda utilizam a configuração normal do motor nas novas unidades (não é uma simulação de gravidade absoluta invariante em todas as escalas). Não cria colisores ou altera o motor de colisão. A câmera e a física do chão são readquiridas após a transferência. A alteração não unifica a representação antiga dos objetos residentes. O alcance da janela de nove níveis continua limitado, inclusive se o personagem encolher repetidamente sobre o mesmo suporte muito maior; histórico de undo entre referenciais e animações ativas ainda não são independentes da escala. Crescimento pode ser recusado perto de paredes ou superfícies inclinadas; a política de colisões será revista separadamente.

## Validação

`test.mjs`: 480 transformações, invariância de posição e apoio, objetos fixos, cálculo de ápice, expansão do corpo e menu. `test-native.mjs`: importa o GameRuntime candidato usando o importmap e as dependências do checkout real sem escrever no checkout, com superfície e relógio simulados. Testa salto vertical, queda livre e direção, pouso, crescimento sobre plataforma e recusa de expansão por obstáculo. Obrigatório antes de aplicar; não foi executado com o motor físico real no ambiente de desenvolvimento, pois os módulos CharacterPhysics/CharacterBodyFrame não constam dos contratos enviados. WebGL e Android não testados. `test-fixture.py` usa um motor físico simulado e o CollisionWorld do contrato S170 para exercitar o fluxo de instalação e rollback. Não confundir com teste real.

## Instalação

`python instalar.py` verifica hashes, sintaxe e testes; `python instalar.py --apply` repete os testes e instala somente em caso de sucesso. `python instalar.py --rollback` reverte a versão S1.74 se os hashes pós-instalação não mudaram. Backup no Git worktree, diretório `gamebras-s174-local`. Nenhum commit/push. Não altere a base para contornar um teste que falhe; envie a saída.
