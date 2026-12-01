# S1.80 — Escala direta e continuidade da locomoção

Base obrigatória: S1.79 exata. Patch cirúrgico, sem alterar a amostra regional, os laboratórios, a publicação ou o motor de colisões nativo. Sem commit/push. Faça backup de dados do navegador separadamente; rollback restaura os arquivos, não o estado da sessão.

## Ações
- Botões −/+ junto de Correr/Pular/Ação: toque inicia encolher/crescer, sem abrir submenu e sem soltar o direcional. Também são folhas diretas no menu Ação. Os saltos para dentro/fora/alvo estão em Saltos dirigidos e exigem apoio como antes.
- A mudança livre não injeta salto, não exige estar apoiado, não usa destino de aterrissagem e não interrompe a chamada de stepCharacterPhysics. Pode ser iniciada durante um salto normal. Mantém a curva S1.75 e o seletor de aceleração. Apenas uma transformação por vez.
- O modo personagem precisa estar ativo. Não invocamos a troca de câmera nesse percurso porque a troca dispara reset de input no código anterior.
- A posição horizontal e o ponto dos pés, bem como a velocidade física no instante da troca, são preservados no referencial comum. v_nova = v_antiga / fator do novo referencial. O controlador físico poderá ajustar a velocidade em passos seguintes conforme suas próprias regras. O colisor ainda conserva as dimensões antigas até a confirmação da mudança; não é dinâmica contínua de colisor. Crescer pode ser recusado por sobreposição no início ou no final. A configuração futura de entrada/saída nos objetos está preservada.
- O commit não aplica movimento de suporte através de uma mudança de unidades. Reconstrói os colisores, restaura identidade de apoio quando este ainda existe, e publica `contact180` no status da ação. No console do wrapper, `gbScaleLastContact180` registra oldSupport, supportRetained, wasGrounded, oldFoot, newFoot, expectedFoot. Caso o apoio tenha desaparecido, o console informa explicitamente. O piso ainda precisa de teste real; não há correção global de tunneling nem retenção de ancestral depois que ele sai da janela.

## Diagnóstico
A mensagem 'Ápice abaixo do piso da miniatura' pertence a `descentPlan` em `scale-jump-s157.mjs`, exclusivamente ao salto dirigido, quando a altura dos pés no ápice menos a altura do destino é inferior a 0,06 unidade. Não é uma restrição necessária da escala livre. A S1.75 também exigia `grounded` em três níveis (status, jump, runtime), zerava a velocidade, suspendia a física e acionava reset de input da câmera. A nova ação livre ignora esses requisitos de salto dirigido. Outras recusas podem decorrer da falta de referencial residente, limites de precisão de objetos nativos, colisão ao crescer ou operação ainda em curso. Não mascaramos esses erros.

## Teste curto
1. Na sala inicial, mantenha direcional pressionado e toque − com outro dedo. Verifique que movimento e escala continuam. Depois pressione +, onde houver espaço.
2. Pule e toque − no ar. Não deve surgir a mensagem de ápice da miniatura. Não há destino imposto; a física continua usando o piso disponível.
3. Abra Arquitetura e repita o teste com a amostra regional: 12/12 filhos intactos. Não use undo entre escalas. Se atravessar o piso, anote a região e número de reduções sucessivas; o caso precisa de investigação própria.

## Validação
Testes locais de sintaxe, 286 casos de menu/permissão e 400 transformações matemáticas de posição, velocidade e piso residente na primeira transferência. O gate do instalador carrega o GameRuntime candidato e a física do checkout com superfície e relógio simulados: quatro cenários de locomoção, ar, expansão e bloqueio. A suíte nativa não foi executada no ambiente de produção deste ZIP porque CharacterPhysics.js não está no contrato enviado; deve passar antes da escrita no checkout. Nenhum teste WebGL/Android foi realizado. Reversão: `python instalar.py --rollback` na pasta extraída, sem modificar arquivos de instalação posteriores.
