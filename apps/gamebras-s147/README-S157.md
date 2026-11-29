# Gamebras S1.57 — piloto nativo de salto para miniatura

Base: S1.54/S1.55 na aplicação `apps/gamebras-s147` e o runtime SpatialSeed modificado pela S1.47. S1.56 é laboratório independente e não é requisito. Não inclui outro renderizador, GLB ou AnimationMixer. Instalação local, opt-in pelo botão **Escala ↘** / **Saltar para miniatura**. O salto normal permanece inalterado quando o botão não é usado.

## Sequência

1. Abra uma sala multiescala, caminhe/corra com os controles existentes e aproxime-se da miniatura central (distância horizontal entre 0,45 e 2,5 unidades do centro). O humanoide deve estar carregado, em chão plano. Oriente-se para a miniatura.
2. Toque no botão de salto multiescala. Ele usa a fila de salto nativa (`#jumpQueued`), sem alterar a física de impulso e subida. As animações existentes Jump/Fall/Land continuam sob CharacterAnimationSystem.
3. Na passagem de velocidade vertical positiva para não positiva, interpolamos o instante do ápice; se os pés não atingirem altura suficiente acima da miniatura, cancela-se apenas a transferência e continua-se o salto normal. Após o ápice aplica-se a descida guiada: q=v0*u+(1-v0)*u²; xz linear em q, y dos pés = y_apice - queda*q²; escala s=exp(log(0,1)*q²*(3-2q)). A duração padrão da descida é 0,85 s. A componente longitudinal inicial da velocidade nativa é aproveitada dentro dos limites do modelo; não se garante continuidade da componente transversal. A escala é aplicada ao nó visual existente em torno do pivô, sem criar malhas nem modificar o esqueleto. A distância e altura configuradas da câmera são reduzidas por s; o comportamento final depende da câmera nativa.
4. O centro da miniatura é identificado pelo piso `adj-N-floor-ms-preview`; o destino lógico é o filho 5 da sala residente atual. Os três níveis descendentes existentes são preservados. O controlador mantém a posição de aterrissagem por pelo menos 0,35 s para a animação nativa Land. Depois abre a sala filha na escala normal com o mecanismo de navegação S1.53. O novo referencial ainda recarrega a sessão, sem garantia de conservar orientação, câmera ou velocidade; se não houver transferência em quatro segundos, o piloto tenta restaurar a posição inicial, escala e câmera. A física durante a descida é cinemática: NÃO há detecção de colisão multiescala ou física proporcional; o colisor original permanece, e o piso pequeno é sensor. Evite obstáculos na trajetória.
5. O streaming e início de novas tarefas visuais ficam temporariamente suspensos enquanto a interface aguarda o salto; não há pré-carregamento GPU da sala filha nesta versão. Uma tarefa já em andamento pode concluir. O estado lógico anterior não é sobrescrito pelo instalador; o mecanismo existente de troca de sala mantém suas limitações.

## Instalação

`python instalar.py` faz preflight de Git, versão, âncoras de código, sintaxe e testes numéricos. `python instalar.py --apply` instala com backup dos arquivos alterados no diretório Git. `python instalar.py --rollback` reverte se os arquivos não tiverem alterações posteriores. Não publica. Use `--repo` para checkout alternativo.

Se uma âncora divergir, o instalador não escreve nada. `python diagnosticar.py` cria um ZIP com os arquivos de código locais pertinentes (sem incluir assets, dados do acervo, configurações Git ou credenciais). Envie esse ZIP se necessário. Não inclua segredos que possam estar no próprio código.

## Testes

36.036 amostras numéricas de trajetória; teste de máquina de estados, manutenção da posição/velocidade nativa na subida, escala/câmera no ápice, aterrissagem, cancelamento e recuperação. Sintaxe Node/Python verificada. As fontes completas atuais de GameRuntime.js e do renderer não estavam disponíveis no ambiente de desenvolvimento, portanto o patch está condicionado às âncoras verificadas no checkout local. Não se testou WebGL nem a integração nativa de ponta a ponta. Preflight local não substitui teste no aparelho.

## Critérios de aceitação no dispositivo

- O salto convencional, movimento, streaming e demais ambientes continuam funcionando fora do piloto.
- O GLB não pisca ou recarrega na fase de impulso/subida; permanece com tamanho 1 até o ápice.
- A miniatura está visível no centro, o personagem encolhe durante a descida, pousa sobre o piso e a câmera acompanha. Se não alcançar a altura necessária, a transferência é cancelada de modo visível.
- Após Land abre o filho correto; HUD e controles continuam utilizáveis. Medir a interrupção da troca de sessão separadamente.
- Nenhum aumento de draw calls por criação de uma segunda cópia do humanoide. FPS/latência/memória devem ser medidos no aparelho, sem assumir ganho.
