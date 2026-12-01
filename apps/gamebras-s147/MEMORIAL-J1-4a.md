# Gamebras / SpatialSeed — S1.91 + J1.4a — preparação da demo

Base J1.3d, HEAD 02fb80c481acf7e712c1811284855f7fb5a04ff4, branch experiment/gamebras-3d-s1. A publicação S1.91/J1.3d não foi confirmada nesta sessão; preservar a release e continuar em desenvolvimento. Sincronização antes de modificar: 292 hashes reconstruídos conferidos; memorial J1.3d é o 293º guard para verificar no Termux. Nenhum commit, push, alteração de assets ou cenas.

## Requisitos relatados

- Entrada em caixa pode não ativar simulador regional: detectar ocupação de volume e reconciliar domínio, sem teletransporte através de paredes; manter regras de abertura, gravidade, transformação e histerese. Pendente; não há amostra da passagem defeituosa nesta sessão.
- Tubos e cenas densas pesados, penetração e apoio impreciso em objetos; aceleração durante encolhimento. Prioridade: broad phase, medir, depois CCD/contato e continuidade da velocidade. Não reduzir residência dos colisores que foi corrigida na J1.3d.
- Animação esquelética; sentar e levantar; personagens e assets mais elaborados, materiais e texturas; demo jogável distribuível. Manter Gamebras independente dos motores e autoridade espacial explícita.

## Implementado

1. Índice hierárquico de AABBs por mundo imutável, preguiçoso para 48 ou mais colisores após três consultas. Reutiliza hierarquia existente de blocos; seleciona candidatos conservadoramente, mantém ordem, narrow phase, margem, raios e empate originais. Sem excluir níveis ou malhas; não introduz outro solver. Arrays normalizados e congelados podem ser reutilizados através dos aliases de importação do módulo; novos mundos recebem novos índices. Pode aumentar custo se o mundo for reconstruído repetidamente, sobretudo no streaming; não prova ganho de FPS. Diagnóstico compacto inclui physicsMs, frame, steps, dropped, wall, sim. Não altera custo de construção dos triângulos ou faz CCD.
2. Laboratório em Experimentos: listar clipes reais, prévia visual em repouso (Sit se existir), cancelar ao caminhar/saltar ou manualmente. Usa comandos character.animation.clips e character.animation.play existentes. Modo opt-in previewAtRest, não altera colisor, apoio ou movimento. Ainda NÃO é sentar fisicamente em banco/cadeira; root motion e pose real devem ser validados no aparelho. Para assento real, declarar capacidade seat no documento, âncora local, orientação e espaço de saída, testar alcance/ocupação/colisão, manter estado sentado independente do clip, adaptar posição, pose e volume, cancelar/levantar com validação de espaço e preservar referencial/gravidade.
3. Coletor inventariar-assets.py: varre apenas diretórios de assets conhecidos no checkout; extrai do JSON GLB/glTF nomes de ossos, skins, clipes, duração se declarada, materiais e imagens; inventaria tamanhos, formatos, texturas e possíveis arquivos de licença. Não copia assets ou credenciais; ausência de metadados de licença não implica liberdade de redistribuir. Não analisa rig BVH/FBX/DAE nesta etapa. Não gera novos assets. Coletor não modifica repositório e recusa sobrescrever saída.

## Validação efetiva

- Teste J1.4a: 281 corpos x 2 skins, 4 consultas corpo/AABB, contra oracle linear; 100 raios, empate e novo mundo. 516 colisores sintéticos (inclui mesh, ancestral e caixa pequena). Benchmark local 8430 consultas: J1.3d 101,81 ms; J1.4a 41,14 ms (uma medição após aquecimento; não extrapolar para Android). Teste de prévia com backend simulado, cancelamento e transição; teste coletor com GLB sintético.
- Regressão J1.3d: 63 janelas, 28 raios, salto e aterrissagem, seleção de colisores; J1.3b: 15 configurações físicas e 4 orientações gravitacionais, duração de animação. Passaram localmente.
- J1.3c integral e teste runtime J1.3b bloqueados localmente por dependências ausentes da coleta (frames.mjs e scene-hierarchy/src/index.js). Instalador usa checkout real e executa ambos antes de escrever. Se falhar, não instalar. WebGL, UI mobile, realismo de pose e desempenho no aparelho não testados.

## Demo proposta para revisão — Estação Gravidade

Manter a campanha e as duas caixas existentes; preparar uma área de entrada, bancada/assentos e mobiliário para interações; trecho de plataformas de escalas adjacentes; zonas gravitacionais com feedback claro; objetivo curto (explorar, acionar dispositivo, retornar). A estética deve ser coerente com materiais PBR simples, escala consistente, iluminação controlada e modelos leves. Os objetos carregam identidade, capacidades (seat, interact, solid), âncoras e referência ao asset; motores gráficos projetam a mesma semântica. Selecionar modelos e texturas existentes após inventário e auditoria de licenças. Não criar uma fase concorrente nem substituir a cena atual silenciosamente. Implementação da demo e critérios finais ainda pendentes.

## Instalação

`bash instalar-e-testar.sh` valida base, testes e hashes servidos, inicia servidor nativo S147 com parâmetros S1.91. `--only-open` verifica e reabre. Reversão local com `python -u instalar.py --rollback` no diretório extraído, após parar servidor. Nenhum push. `python inventariar-assets.py --output ~/storage/downloads/gamebras-assets-j14a.json` gera inventário para compartilhar depois de revisão. 
