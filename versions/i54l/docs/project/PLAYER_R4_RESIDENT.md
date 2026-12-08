# Player R4 — runtime residente e contexto pedagógico

Data: 03/12/2026. Autoria do projeto: Rogério Duarte. Incremento experimental sobre Player R3.

## Evidências e escopo

- R3 criava um iframe em cada clique Jogar e chamava dispose/removia o iframe no retorno ao catálogo. Isso repetia boot.js, manifesto da versão, configuração, extensões, estilos, importação de módulos, inicialização do runtime/WebGL e recuperação. Não há medição real da contribuição relativa de cada fase.
- Os cinco pacotes EF9 recebidos contêm context.tema, context.bloom e context.maguerez, além de controles, indicadores e medidores. R3 ocultava o stage-hud. Quatro entradas tinham Z fora do piso; todas usavam centro Y=1,8 com proxy de altura 1,7. Cópias no catálogo passam a Y=0,85, Z=3,4 / 3,2 / 4,2 / 3,3 / 3,3, respectivamente. Nenhuma outra propriedade dos pacotes foi alterada; ZIP original preservado.
- Catálogo leve com preparação residente após a primeira exibição. Um iframe temporário é mantido entre execuções. O host só aceita mensagens da origem e janela corretas, com token do frame e ID da execução. Saída normal: stage.stop, project.new, verificação de estado e de objetos remanescentes. Falha, cancelamento ou timeout: descartar frame e reconstruir somente sob demanda. Não é isolamento novo de segurança; o Worker SES continua sendo a fronteira de execução. O editor não usa este adaptador.
- Contexto em janela reabrível, HUD existente com controles/medidores/gráficos, diálogos nativos visíveis. context.presentation é convenção de apresentação opcional no contexto existente: title, text, sections [{title,text}], image {src,alt} (PNG/JPEG/WebP inline base64, src <=100000 caracteres), actions (até 12 IDs de controles validados). Sem HTML arbitrário, URL externa, nova capability ou execução de código. Ação usa stage.control e seu alcance; não cria comando novo.
- Estação: port geométrico parcial da receita demo-estacao-j21.mjs + demo-estacao-j21.json do ZIP gamebras-port-r1; piso 18×12, paredes, degraus, mobiliário e adversário proxy. Movimentação usa o modo personagem do runtime. Não reproduz GLB, rig, soco, NPC autônomo, assentos, manipulação de móveis ou mudança de escala declarativa. Não declarar equivalência com o original. Próxima auditoria de portabilidade deve expor contratos existentes em vez de duplicá-los.

## Auditoria

spatialseed.player-audit/2: tempo de catálogo, boot residente, lançamentos cold/warm, preparação, delta de recursos/bytes informados pelo browser, limpeza, até 20 lançamentos. A medição de bytes não inclui memória nem CPU e pode ser incompleta por limites de Resource Timing. O preparo por experiência ainda executa geometria e sistema SES, valida planos, projeta recursos e cria estado. Não prometer abertura instantânea. Próximas etapas: benchmark real Android online/offline e sequência repetida, orçamento de memória, investigar caches de planos/recursos, reduzir custo de boot sem enfraquecer segurança, convergir HUD declarativo com Gamebras/Estúdio SVG/GIL e retomar G2/O5.

## Evidência de validação

Testes locais: protocolo do frame real em DOM/runtime simulados (duas etapas e programa, saída, limpeza, falha de limpeza, origem/ID), posições EF9, verificação isolada de expressões e apresentação dos seis pacotes alterados/novos, importação do ZIP original e equivalência de todas as propriedades EF9 salvo entry. Chromium bloqueado por ERR_BLOCKED_BY_ADMINISTRATOR. Gates integrais SES e registro de geometrias, interação visual, memória e desempenho Android pendentes até execução no checkout. Sem commit/push/merge/reset remoto. Snapshot parcial, não cópia integral.
