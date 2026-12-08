# A2b.2e — Transposição tonal local e projeções derivadas

Concepção: Rogério Duarte. Base A2b.2d; mantém otimização gráfica, limites e correções dos simuladores DOM. Não publica. A versão aceita também A2b.2/A2b.2p e aplica a consolidação A2b.2d no mesmo procedimento transacional.

## Contrato tonal

- Frequência f = K/L, K = 160 × 220 na política vigente. O eixo tonal é logarítmico: n semitons implica razão 2^(n/12). A escala física é 2^(-n/12).
- Cada corda é dilatada em torno do seu próprio ponto médio, mantendo direção, centro e identidade. As trajetórias e seus parâmetros, duração, instrumento, ganho e grupos não são alterados. Escala espacial coletiva continua disponível, separadamente. `semitoneScale` tem uma implementação em `StringPitch.mjs`; `GeometricAffine` reexporta o símbolo existente para compatibilidade. Não introduzir motor matemático externo.
- Validar toda a seleção antes de alterar o modelo; rejeitar limites, não saturar silenciosamente o intervalo. A edição é desfazível pelo histórico existente. Notas já agendadas podem conservar a afinação anterior dentro da janela de antecipação; resposta contínua segue a política existente. A animação afim ativa bloqueia explicitamente esta operação para não consolidar nem sobrescrever sua geometria: composição não destrutiva de animações ainda pendente. Transporte de trajetórias não é parado.
- Uma corda finita pode deixar de alcançar um cruzamento ou passar a alcançá-lo. As interseções com a reta suporte e as fases dos contatos remanescentes não mudam (salvo tolerâncias numéricas). O período da trajetória não muda. Não prometer preservação de todos os eventos em transposição física. Se necessária, uma futura transposição acústica sem modificar contatos deve ser semântica distinta e explícita.

## Roadmap arquitetural (não implementado neste patch)

1. L0 autoral único; L1 cache de contatos na reta suporte por trajetória/corda, com filtro de extensão do segmento e semântica de tolerância. Mudanças de comprimento na mesma reta podem reutilizar interseções candidatas, refiltrando os contatos; não descartar contatos fora da extensão atual, pois podem tornar-se válidos. Validar contra `trajectoryCrossings` existente, inclusive tangências, vértices, colinearidade, fechamento, limites e transformações. Evitar aproximação geométrica não declarada.
2. L2 projeção acústica 1D: IDs, fase de arco e dados de contato relevantes; não duplicar definições de cordas. Recálculo por revisão e propriedades efetivamente alteradas. Equivariância sob transformação comum invertível; fases de arco preservadas por similaridades, não por afins arbitrárias. Planos externos/interações exigem invalidação própria. Benchmark antes/depois; não substituir implementação existente até equivalência comprovada.
3. L3 instâncias hierárquicas, transformação de tempo/pitch/ganho, continuidade de animações e composição de transformações. L4 congelamento reversível, cache de amostras e loops; renderização por orçamento e verificação de periodicidade, caudas e efeitos não lineares. Sem fonte de verdade paralela.

Validação: testes de núcleo com geometria/runner reais, teste de compatibilidade das interfaces e suíte do instalador; navegador/áudio Android ainda pendentes. Sem commit/push.
