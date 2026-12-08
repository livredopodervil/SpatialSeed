# Procedimentos P3 — distribuição e escala

Incremento sobre P2/M4, preservando Gamebras R12, UI7 e documentos anteriores.

## Contratos

- `spatial.create(type,{scale:[sx,sy,sz],...})`: escala local positiva e independente das dimensões da geometria. Sem `scale`, permanece `[1,1,1]`.
- `spatial.scatter({targetIds:[id1,id2],rule:{...}})`: emite o comando existente `surface.scatter.s1.set` para objetos existentes. A regra S2 mantém suporte a filamentos, cards, modelos GLB estáticos, conjunto de modelos, semente e expressões afins com `t`.
- `spatial.scatter({targetIds:[id],remove:true})`: remove regras.
- `scene.context.contracts` publica os contratos; `surface.scatter.s1.status` permite consultar a regra e os totais.

Uma sessão pode preparar várias operações de distribuição. O commit valida a revisão, exige um plano homogêneo, prepara toda a distribuição (incluindo orçamentos S2) e escreve um único DataObject existente, reversível pelo histórico. Não cria objetos de cena nem colisores. A GUI usa o mesmo serviço.

Por enquanto, criação, câmera, mapas e distribuição são planos separados. IDs de objetos criados são obtidos após `plan commit`, por consultas ou resultado do commit. Não se introduz um novo interpretador nem se concede acesso arbitrário aos comandos.

## Exemplo

Crie um terreno com `program spatial.create("box",{name:"Prado",size:[10,.2,10],position:[0,-.1,0]})`, confirme com `plan commit`, selecione o terreno e consulte `runtime query scene.context.inspect {"scope":"selection","fields":["identity"]}`. Use o ID obtido no procedimento do exemplo `examples/procedures/prado-p3.ss`.

## Próximas etapas

Composição de planos heterogêneos, referências a handles de novos objetos, agrupamento/instâncias e agentes. Para colisões: medir custo por fase (projeção, broad phase, narrow phase, contatos e atualização de animados), comparar colisor analítico de caixa/cilindro com malha triangular, manter equivalência de apoio e colisão, e testar Gamebras e raposa em Android. Nenhuma alteração de colisão nesta entrega.
