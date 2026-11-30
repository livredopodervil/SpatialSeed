# Gamebras S1.53 — escala relativa integrada (experimental)

Base: `apps/gamebras-s147`, com os aperfeiçoamentos S1.50/S1.51. S1.52 fornece a matemática afim original. Nenhuma mudança no núcleo do renderizador, física ou acervo. Não é outro laboratório Three.js.

## Contrato de espaço

`ms:<nível>:<índice>` usa inteiros BigInt; cada sala tem 12 × 10 unidades locais. Vizinhos incrementam/decrementam o índice; dez filhos por sala; pai de índice i é a divisão euclidiana por 10, inclusive para índices negativos. A transformação do filho em relação ao pai é escala uniforme 0,1 e translação no eixo X pelo subespaço. A miniatura do filho 5 reaproveita cinco caixas de piso/parede, com colisão sensor e sem anexar texturas individuais. Não há coordenada global em ponto flutuante. A escala global é expressa simbolicamente como 10^(-nível), sem computar potências globais. Níveis negativos também existem. Identificadores têm tamanho crescente: não há infinitude física.

O mesmo `loadRoom`, `loadProject`, `expand`, `stream.mjs`, delta S1.45 e runtime nativo realizam as salas. Apenas quatro salas residentes no modo multiescala (a vizinhança necessária tem três); caches preexistentes continuam limitados. A cada seis células de deslocamento, reinicia-se a sessão no referencial atual com X/Z relativos, para limitar crescimento da origem e do grafo. Troca de nível por comando explícito também reinicia a sessão, com posicionamento no centro do filho ou no centro da célula correspondente do pai. Y e orientação seguem a inicialização do personagem; não é transformação contínua de câmera, velocidade, física ou tempo. Não há transição visual contínua nem passagem automática pela miniatura nesta etapa.

## Instalação e reversão

Execute `python instalar.py` para preflight sem escrita no repositório, depois `python instalar.py --apply`. `--repo` permite indicar o checkout real. O instalador confirma Git, base, âncoras e dependências, testa a matemática, as regressões de geração e expansão em Node, preserva todos os arquivos existentes, e não faz commit/push. `python instalar.py --rollback` restaura os arquivos apenas se não sofreram outras alterações. Backups ficam no diretório Git local, fora da aplicação.

## Validação visual pendente

No servidor original, abra `apps/gamebras-s147/?room=ms:0:0&resident=4`, ou use **Escala** no cabeçalho da aplicação. Verifique miniatura, movimento pelas portas, entrada/saída, níveis negativos, retorno ao acervo, posição X/Z após seis salas, estabilidade visual, colisões, FPS, draw calls e memória. A porta de teste deve ser nova para evitar cache de módulos e alterações de origem de armazenamento. O teste automatizado não executa WebGL, nem prova que as caixas foram efetivamente agrupadas em uma chamada de desenho. Não publicar antes da validação no aparelho.
