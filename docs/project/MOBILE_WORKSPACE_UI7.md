# UI7 — histórico e contexto de malha

Incremento exclusivamente de apresentação sobre UI6. O módulo CompactHudUi6.mjs permanece o ponto de composição; EditHud, comandos, runtime, AGENTS.md e documento autoritativo não são alterados.

- Histórico nativo: edit-hud-undo e edit-hud-redo encaminham history.undo/redo ou mesh.edit.undo/redo conforme o contexto. Não há histórico paralelo.
- Aplicar (mesh.edit.commit) e cancelar (mesh.edit.cancel) são controles diferentes; undo interno não encerra a sessão, fechar o painel Editar não cancela alterações.
- Durante a sessão, os controles de saída ocupam as primeiras duas posições do HUD. As preferências de outros ícones são preservadas; no layout padrão de oito posições, os ícones temporariamente deslocados continuam em Mais. Em grades menores, a rolagem permanece disponível. A sessão não é encerrada automaticamente.
- Paleta Transformações: mover, girar, escalar, selecionar, navegação, X/Y/Z, referencial, snap, influência proporcional e operações contextuais. Usa os controles nativos existentes e suas restrições. Os grupos de topologia, seleção e nível de edição continuam acessíveis. A paleta é flutuante, configurável e rolável; o botão ✥ alterna a visibilidade.
- O JSON de preferências usa versão 2, na mesma chave local da UI6. A migração do padrão antigo mantém oito ícones; configurações personalizadas conservam as referências e recebem undo/redo prioritários. Não modifica automaticamente arquivos de projeto.
- A atualização não resolve a auditoria completa da paridade scripts/CLI/GUI. Não acrescenta comandos de domínio nem modifica autorização, física, geometria ou materiais.
