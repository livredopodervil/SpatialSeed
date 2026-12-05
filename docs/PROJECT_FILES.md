# Arquivos de projeto

O formato inicial do Spatial Seed é um JSON autocontido com extensão `.spatialseed`.

Módulos:

- `ProjectSerializer`: cria o documento persistível;
- `ProjectValidator`: valida e normaliza;
- `ProjectService`: prepara, abre e cria documentos sem depender do DOM;
- `BrowserProjectFileGateway`: escolhe o seletor nativo quando disponível e
  preserva download/input como fallback compatível.

O arquivo salva cena, objetos, materiais, texturas, editor, pivô e configuração do renderer. Não salva seleção, logs nem histórico de undo/redo.

No esquema 2, objetos renderizáveis referenciam obrigatoriamente um
`appearanceId`. Grupos lógicos não possuem aparência porque não geram geometria;
seus filhos preservam as referências visuais e a relação `parentId`.

O comando `project.save` devolve um documento preparado (`text`, `filename`,
`mediaType` e `bytes`). A camada web decide como transportá-lo. Isso permite
que console, interface e automações compartilhem a mesma serialização sem que o
núcleo do projeto dispare efeitos visuais.

## Abertura compatível (FILE-R1)

O botão Abrir do projeto atual aciona diretamente o seletor HTML, sem filtro MIME. O gateway e o validador existentes continuam responsáveis pela leitura e validação do conteúdo, inclusive do contêiner híbrido SSLAB2 (.ssbin). Salvar em dispositivos móveis reconhecidos usa o download compatível; Salvar compacto continua baixando o formato híbrido opcional. A abertura em nova aba conserva o fluxo anterior. O seletor não deve modificar o mundo até o documento ser validado.
