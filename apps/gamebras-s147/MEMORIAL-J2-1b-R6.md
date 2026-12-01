# Gamebras J2.1b-R6 — Estação Demo

Base: J2.1b-R5, branch experiment/gamebras-3d-s1, HEAD 02fb80c481acf7e712c1811284855f7fb5a04ff4. Patch incremental, preserva arquivos originais e os 52 clipes.

## Escala
Destino nominal calculado no reticulado inteiro n em [-10,8], tamanho 2^n. Interpolação R5 preservada, velocidade igual à R5. Dimensões de referência capturadas e reconstruídas a cada passo, sem multiplicação cumulativa. Em obstrução tenta restaurar nível inferior seguro; se até este não estiver livre, mantém a última dimensão segura intermediária; próximo comando usa o vizinho nominal na direção pedida. Não ignora colisões para retornar a 1x.

## Mobiliário
O proxy autoritativo continua no documento, mas as malhas estáticas já ajustadas e posicionadas pelo renderer são projetadas em partes triangulares do CollisionWorld. Cache por matriz de pose; atualização explícita da física depois de carregar os assets. Se o asset não carregar ou não fornecer geometria utilizável, preserva proxy. Geometria visual pode aumentar custo de consultas; medir Android. Não constitui CCD geral nem calibração das âncoras de sentar.

## Adversário
Adiciona proxy documental válido e UAL2_Standard.glb já existente; ativa o rig via API e mantém adversário estacionário para ensaio. Energia inteira 3, um ponto por ataque com interseção de trajetória amostrada da mão com cápsulas do esqueleto do adversário. As mãos e articulações são lidas após atualizar pose visual; raios aproximados, não interseção exata da pele, amostragem por frame, sem dano durante reação e recuperação. Hit_Knockback, LayToIdle e Idle_No_Loop; após terceiro golpe fica no final do clipe de impacto. O comportamento visual do clipe de impacto e da recuperação depende do GLB real. O adversário não tem perseguição, contra-ataque ou colisor sólido de locomoção nesta revisão; as cápsulas são volumes de detecção de golpes. Sem regeneração de energia durante sessão. HUD 3/3.

## Áudio
Seis efeitos PCM mono sintetizados originalmente para este patch: salto, aterrissagem, soco, impacto, escala e pegar/largar. Reutiliza GameAudioRuntime e bindings de eventos do sistema; música anterior preservada. Navegadores podem exigir gesto de usuário.

## Validação
Local: testes do solver real sobre cena sintética, 38 destinos nominais, retorno exato após obstrução, seis testes swept capsule, golpe fora de alcance, três acertos e dano único; reações por backend simulado; cinco regressões R5 (escala, assento/crouch, ações/escadas, pegar/largar, física regional), raycast de malha sintética; documento sintético; sintaxe. No teste local importação direta de SimulationClock devido à coleta parcial. Instalador usa módulos reais completos e inclui ProjectValidator real, leitura dos nomes de clipes do GLB e teste de projeção de geometria com Three.js instalado. Renderização, alinhamento, áudio e desempenho Android pendentes. Sem alterações de repositório remoto.
