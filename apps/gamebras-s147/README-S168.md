# S1.68 — Ativação visível do desenho e navegação de câmera

Requer S1.67. O instalador confere hashes dos módulos modificados, âncoras do runtime, sintaxe e testes com Three.js local; `--apply` escreve e `--rollback` restaura após conferência. Não faz commit/push.

## Desenho
Ação → Desenhar tubo na face. A interface é um dialog transparente na camada superior do navegador, aberto antes do teste do gerador. Mensagens incluem abertura, falha do planejador, face escolhida, traço criado e perda de apoio. Em caso de falha, copiar/anotar o texto exibido e tocar Tentar novamente ou Concluir. A prévia continua uma linha colorida; o tubo usa `PathToolService.preparePathCreatePlan` e `GeometryRegistry.create`. Usa curva `centripetal` conhecida no SpatialSeed (não supõe suporte a `polyline`); amostras limitadas à face, a interpolação pode ultrapassar levemente a borda. Cor e diâmetro 3–30 mm mantidos. Seleção de faces residentes por raycast; objetos canônicos dependem do adaptador nativo de seleção disponível no checkout. Sem novos tipos de geometria, colisões ou alterações no armazenamento.

## Câmera
Botão Câmera no cabeçalho (barra rolável). Personagem: acompanhamento original. Órbita: arrastar gira em torno do alvo; Pan: arrastar desloca posição e alvo; Zoom: arrastar verticalmente. Pinça e roda também fazem zoom nos modos livres. O adaptador encaminha as poses ao comando nativo `viewer.camera.look-at`; não é a ativação de todo o HUD de navegação do editor. O GameRuntime deixa de sobrescrever a pose quando a câmera é livre. Mantém sessão e física; para saltos multiescala, volte a Personagem. A retomada usa a posição atual e reativa o acompanhamento, que pode reenquadrar progressivamente. Não altera a transição S1.62. Mudança de modo bloqueada durante salto/desenho.

## Validação
Chromium: teste de UI com planejador simulado (erro deliberado, retry, cor/diâmetro, pausa por perda de apoio, concluir). Sintaxe JS/Python. O instalador executa testes com Three.js real instalado, mas planejador/controlador e DOM substitutos. Não houve teste do runtime real, WebGL, raycast nativo ou gestos no aparelho. Não se afirma que a causa original foi reproduzida: havia uma falha estrutural de feedback e a curva `polyline` pode ser incompatível. A mensagem agora permitirá diagnóstico específico caso o problema persista.

URL: http://127.0.0.1:8871/apps/gamebras-s147/?room=ms:0:0&scaleWindow=1&scaleExit=1&scene163=1
