# Gamebras J1.3a — continuidade de jogabilidade e autoria

Data: 30/11/2026. Autor: Rogerio Duarte; assistência OpenAI. Complemento do MEMORIAL-J1-2.md, sem substituir o histórico. Base local sincronizada: ZIP `gamebras-sync-j12r3-20261130-201223.zip`; HEAD 02fb80c481acf7e712c1811284855f7fb5a04ff4, branch experiment/gamebras-3d-s1. 289 fontes conferidas por SHA-256: 71 idênticas, 218 adicionais; cinco módulos J1.2-R3 intactos. Não é um checkout integral.

## Invariantes permanentes

1. Sincronização dos ambientes é o primeiro gate: branch, HEAD, hashes da versão instalada e arquivos pertinentes, alterações locais, execução efetiva. Não presumir promoção de um pacote. Git é fonte de verdade versionada; preservar alterações locais, sem push/merge/publicação implícitos.
2. Nomenclatura: SpatialSeed. Gamebras permanece independente dos motores gráficos; preservar RetroForge 2.5D e demais adaptadores. Compartilhar capacidades por contratos; não transformar o renderer ou o editor em autoridade espacial.
3. Documento espacial autoritativo: identidade, geometria, regiões, vínculos e referenciais; representação gráfica, colisores, animação, estado de painel e preview são projeções/estados derivados com ciclo de vida explícito. Convergência gradual sem apagar alternativas antes de comprovar equivalência.

## J1.3a — candidato incremental

- `CharacterAnimationSystem`: opt-in por observação de movimento para duração máxima de landing (160 ms no GameRuntime); usa duração e velocidade efetivas do clip, sem alongar clipes curtos. Expõe o intervalo restante. Novo salto cancela bloqueio. Chamadas antigas mantêm comportamento anterior. Cadência usa stride medido quando disponível, ou velocidade nominal de caminhada/corrida da configuração como fallback (heurística, não IK nem medida do comprimento do passo).
- `GameRuntime`: elimina deadline concorrente e reativação forçada do sistema de animação; freio físico anterior passa a seguir o intervalo informado pelo controlador. Salto explícito continua contornando o freio. Mantém solver, cápsula, BVH, escala, câmera, eventos e dimensões.
- Backend Three.js: parâmetro opcional `warp` no crossfade, desativado para transições automáticas geridas para não mudar a taxa solicitada; comportamento padrão permanece.
- `face-tube-native-s167.mjs`: a malha tubular residente criava MeshStandardMaterial diretamente, fora do cache do renderer, com FrontSide padrão. Corrigido para DoubleSide. Sem duplicação de geometria; colisores preservam a malha existente. Isso não é espessura física.
- `menu-tree-s169.mjs`: Tubo na face permanece como ferramenta Gamebras; tubo nativo, distribuição e helper nativo ficam em Desenhar → SpatialSeed · desenho nativo. IDs/comandos das folhas preservados. Não altera o vínculo entre o helper nativo e a seleção da ferramenta especial; não resolve ainda seleção de plano arbitrário no tubo nativo.

## Evidência

Node 22.16.0 local: teste do controlador de animação verdadeiro com backend simulado (landing longo/curto/ausente, salto durante landing, compatibilidade legada, cadência em cinco escalas, fallback e árvore de menu); sintaxe dos candidatos; cápsula 216 consultas e 300 passos em corredor; S189 6484 passos com fontes físicas e álgebra afim reais recebidas. Importação integral local do GameRuntime bloqueada por dependência scene-hierarchy ausente; não confundir com erro no checkout. Three.js, GLB ativo, DOM/touch e WebGL não executados localmente. O instalador exige gates adicionais no checkout: importmap real, testes J1.2 de materiais, planejador/registro reais, raycast interno, projeção de colisão e mixer real com clipes sintéticos. Se qualquer teste falhar, não instala.

## Próximos marcos (não implementados)

J1.3b: medir contatos, rampas, degraus, penetração, deslizamento, CCD conforme necessidade e desempenho real; investigar projeção/edição em plano e espessura de tubo só após confirmação. J2: asset real, cadência medida, blending, root motion, apoio dos pés e IK opcional; correção visual nunca modifica colisor. S1.92 escala contínua; S1.93 diretório canônico de documentos-espaços, ocorrências e referenciais; S1.94 contenção/portais/recursividade genérica; S1.95 unificação procedural. Manter contratos independentes da implementação gráfica.
