# Gamebras J1.3b — mobilidade, apoio e tempo

Base: S1.91 + J1.3a efetivamente instalada; `experiment/gamebras-3d-s1`, HEAD `02fb80c481acf7e712c1811284855f7fb5a04ff4`. Hashes dos módulos em `manifest.json`; nenhuma alteração nos assets, geometria ou documentos espaciais. Preservar ferramentas de autoria J1.3a.

Relato de aceitação 30/11/2026: nas duas caixas, locomoção e animação lentas, salto sem impulso perceptível e repetição de landing; exterior com salto aparentemente flutuante. Não há medição de FPS ou diagnóstico do aparelho para atribuir todos os sintomas a uma causa.

## Correções

- `CharacterPhysics`: sonda de apoio não produz estado grounded durante subida. Regressão reproduzida na base com impulso baixo, em que deslocamento inicial menor que groundProbe resultava em grounded=true com velocidade ascendente positiva.
- `GameRuntime`: landing não zera velocidade nem cancela comandos de marcha. O lock é somente visual e dura no máximo 160 ms. Salto pode interromper landing; a consulta de duração deixa de clonar o status completo do esqueleto a cada tick.
- Política de jogabilidade S191: impulso ordinário a 75% do anterior; gravidade e impulso proporcionais ao tamanho exterior. Em referencial regional normalizado pelo corpo, gravidade usa a intensidade relativa `domain.gravity/9.8` multiplicada pela configuração de jogabilidade; o tamanho da caixa não alonga o tempo do salto. A cadência usa velocidade em unidades de corpo e rate regional aplicado uma vez. As trajetórias guiadas legadas e o perfil exterior sem janela residente conservam a política anterior. Gravidade zero ou rate deliberadamente diferente de 1 continuam casos especiais.
- Esta lei de gravidade é uma escolha de jogabilidade do avatar, NÃO uma unificação física definitiva: os pesos regionais ainda usam a própria gravidade em unidades regionais. Quedas longas de corpos muito pequenos podem durar mais; avaliar no aparelho. No documento espacial autoritativo futuro, consolidar unidades, relógios, gravidade e corpos de forma explícita. A ação de reduzir/crescer, portais e a geometria não mudaram.
- Diagnóstico leve em `statistics`: relógio real, segundos simulados, droppedSteps, custo do loop físico, último impulso, apoio e velocidade normalizada. Experimentos → Copiar diagnóstico de movimento (últimos 12 s, amostras de 500 ms). Não modificar maxCatchUpSteps nem mascarar a perda de passos. Streaming legado ainda pode usar redução explícita de dt a 20%; flag informada.

## Validação

Teste local com fontes reais de física e álgebra afim: reproduz falha de apoio na base; candidato passa 15 configurações (3 escalas exteriores, 4 orientações × 3 escalas regionais), tempo de voo medido aproximadamente 0,57 s após o primeiro passo do impulso (aprox. 0,58 s incluindo esse passo), altura relativa 0,776 e velocidade de marcha 4,5 unidades normalizadas/s. Regressões: cápsula/corredor e 12.244 passos S189, com tempo inicial de acomodação ampliado para 600 passos nas escalas pequenas; a gravidade agora é relativa ao corpo. Teste runtime exterior e duas orientações regionais com renderer/câmera/backend GLB simulados; localmente a dependência ausente scene-hierarchy do barrel runtime-layers foi contornada apenas no staging de teste pela exportação do SimulationClock real. O instalador repete os gates com o barrel real do checkout. Teste anterior J1.3a com backend simulado. WebGL, GLB, desempenho Android e travessia natural da campanha completa ainda não validados.

## Aceitação e reversão

Executar `bash instalar-e-testar.sh` no pacote extraído. Abre servidor nativo em origem nova, testa API e hash HTTP do GameRuntime, exibe URL completa. Com `--only-open`, verifica instalação sem aplicar. Testar salto exterior e nas câmaras, marcha durante landing, redução e saída. Se persistir lentidão, reproduzir por 10 s e copiar diagnóstico. Reverter com `python instalar.py --rollback` somente se hashes intactos; nenhum commit ou push.
