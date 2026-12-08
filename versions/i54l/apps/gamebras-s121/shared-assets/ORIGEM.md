# Gamebras · UBS semirrealista

Abra `gamebras-ubs-jogavel.html` em um navegador com WebGL. Use o direcional no celular ou as setas e WASD no teclado. Aproxime-se de uma pessoa e toque em **Ação**, ou pressione **E**. **Plantão** abre a lista dos oito atendimentos e a aula. O HTML já contém todo o cenário, as imagens e os sons. Em Android, uma opção é baixar o HTML em Downloads, executar `cd /sdcard/Download && python -m http.server 8796 --bind 127.0.0.1` no Termux e abrir `http://127.0.0.1:8796/gamebras-ubs-jogavel.html` no navegador.

O arquivo `gamebras-ubs-imagens.zip` é o conjunto independente de PNGs. Os recortes incluem cada personagem em seu próprio arquivo, os quatro quadros por vista nas pranchas do médico, o atlas de marcha, a cadeira separada, os demais móveis, o mobiliário clínico portátil, os pisos e a prancha conceitual. A arte dos personagens, mobiliário, utensílios e texturas usou ImageGen. As placas de orientação foram desenhadas separadamente para manter a grafia exata.

O arquivo `gamebras-ubs-projeto.zip` é a campanha editável. Na aba de importação do Gamebras, escolha **Abrir ZIP** e selecione esse projeto. Dentro do ZIP, `aventura_diabetes.json` posiciona os recursos e guarda o mapa e o módulo clínico. Os demais arquivos são lidos por caminhos relativos à campanha. Para a câmera de entrada e os passos deste lote, abra a versão HTML entregue, que carrega um adaptador separado de apresentação.

## Recursos e limites desta prévia

- Os consultórios, recepção, espera e procedimentos são geometria navegável com bloqueios separados. A prancha conceitual dá referência à direção de arte e aparece no menu Plantão.
- A marcha usa um atlas de 1280 × 1280 com 16 células RGBA de 320 × 320. As linhas seguem sul, oeste, leste e norte na convenção da engine. O ciclo experimental tem 4 quadros a 4 fps. A arte frontal e de costas fornece oito desenhos originais. Duas direções usam espelhamento, inclusive de detalhes do vestuário. A figura em repouso usa a vista frontal de três quartos.
- As pessoas sentadas e as cadeiras têm fontes PNG separadas. A versão do jogo compõe os dois planos para manter o encaixe visual na câmera inicial. A posição e a escala dos recortes são estimativas para a apresentação. O último lote de especificações define como produzir oito vistas e ciclos mais longos a partir de uma fonte de identidade comum.
- Os oito passos são WAV PCM mono de 24 bits a 48 kHz, com 187 ms de duração. Há quatro variantes em cerâmica e quatro em concreto. Os efeitos são sintéticos, feitos de ruído filtrado e envelopes de impacto. O efeito de coleta usa uma camada sintética semelhante a fricção de tecido. A leitura por voz segue as capacidades do Gamebras.
- O jogo conserva as oito histórias e decisões clínicas da versão mãe. Só as referências de imagem da interface clínica foram atualizadas. O build gera um manifesto filho e preserva as demais fases do HTML.
