# Gamebras S1.91 — Integridade espacial e física

Patch incremental para a S1.90. O objetivo é impedir mudanças de referencial que eliminem um piso necessário e interromper a integração exterior se houver queda sem candidato a piso ou números fora do envelope operacional. Não implementa ainda escala intermediária, diretório de documentos-espaços ou recursividade ilimitada.

## Alterações

- `apps/web/bootstrap/window-integrity-s191.mjs`: janela candidata, retenção de regiões físicas, atualização/rollback do registro da janela.
- `apps/web/bootstrap/window-native-s160.mjs`: validação antes de armar e no commit; sincronização da projeção e colisores; adiar refill se a física depende de piso distante.
- `packages/game-runtime/src/physics-safety-s191.mjs`, `GameRuntime.js`: envelope numérico local, proteção de queda no exterior, checkpoint do apoio atual e reposicionamento explícito. O solver nativo permanece inalterado. A proteção não pausa os demais simuladores.
- `domain-ui-s186.mjs`: diagnóstico recolhido em Experimentos (indicação `!` em caso de proteção/adiamento); copiar diagnóstico e reposicionar. Nenhum HUD grande sobre os controles.
- Imports versionados e memorial cumulativo, sem mudanças na campanha, GLB ou controles anteriores.

## Instalação

Extraia o ZIP em pasta separada. `python -u instalar.py --apply` verifica os hashes da base S1.90, testa sintaxe, regressões e gates nativos antes de escrever. Não force se a base divergir. Não executa commit, push ou publicação. Guarde o diretório extraído. Para reverter, pare o servidor e execute `python -u instalar.py --rollback` nessa pasta. A restauração só é permitida se os arquivos ainda corresponderem aos hashes pós-instalação; preserva mudanças posteriores.

## Aceitação no aparelho

1. Abra o jogo sem as caixas (`domains185=0`) e reduza várias vezes sobre o piso. Teste crescimento de volta.
2. Repita durante caminhada e salto. Um adiamento de refill conserva o piso ancestral; pode faltar uma próxima escala segura. Cresça ou alcance outro apoio. Isso é uma proteção, não recursividade ilimitada.
3. Se o personagem cair indefinidamente ou surgir `Experimentos · !`, abra o painel, use Copiar diagnóstico e envie a saída. Se a proteção pausou o avatar, tente Reposicionar personagem. Se não recuperar, reinicie a sessão de teste.
4. Abra Estação Gravidade, atravesse ambas as caixas, diminua e saia; verifique câmera e animações anteriores.

## Evidência e limites

4.000 mudanças adjacentes de janela, proteção de piso ancestral, reversão local e recusa sem alteração. Teste do runtime com o solver recebido: salto normal, piso retirado, pausa e congelamento de passos, recuperação explícita após restaurar piso. Regressões S181–S190 executadas com adaptadores locais; álgebra afim auxiliar não distribuída, Three.js/Sandbox completos e WebGL não disponíveis no teste local. O instalador executa gates adicionais no checkout. Os testes de janela não representam milhares de transferências gráficas no aparelho. A causa específica do erro GLB não foi reproduzida. A precisão das raízes nativas, colisões contínuas, preservação de ramo após descarte e o estado canônico dos documentos-espaços continuam pendentes. Consulte a tabela de marcos no MEMORIAL.md.
