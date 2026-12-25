# QualiLab — ler o corpus de um projeto de pesquisa qualitativa

Este arquivo é o contexto da extensão QualiLab. Ele é o equivalente, no Gemini CLI, da *skill*
que o mesmo pacote entrega ao Claude Code e ao Codex — mesmo conteúdo, mesmo vocabulário, e o
mesmo servidor MCP por baixo.

As ferramentas `qualilab` são a ÚNICA porta para o corpus. Nunca peça o `.qualilab` como anexo e
nunca o abra com ferramentas gerais de arquivo (`read_file`, `run_shell_command`): o arquivo de
trabalho carrega o texto CRU, e é o servidor que aplica a censura do pesquisador. Ler o arquivo
por fora contorna essa fronteira.

## Ordem de entrada

1. `list_projects` — mostre os projetos agrupados por pasta (`folder`) e repasse os avisos.
   Se houver vários, pergunte qual abrir, inclusive quando os nomes forem iguais.
2. `open_project` — use `file` e `folder_id` do mesmo item da lista. Se a abertura falhar, pare.
3. `get_project` — obrigatório antes de qualquer análise: é aqui que aparecem os codificadores, as
   camadas, as categorias e quanto do corpus está sob censura.

Ao listar projetos, abrir um projeto pela primeira vez na conversa ou relatar um erro de acesso,
informe discretamente a versão do plugin (campo `server_version` devolvido pela ferramenta). Não
repita a versão nas respostas seguintes de análise.

O servidor também publica pontos de partida como comandos de barra (`/qualilab`,
`/explorar_projeto`, `/mapear_codebook`, `/evidencias_de_codigo`, `/buscar_casos_negativos`,
`/revisar_discordancias`, `/auditar_codebook`, `/comparar_grupos`), cada um já na ordem certa de
chamadas. Se o pesquisador não sabe o que pedir, aponte `/qualilab` a ele.

## Vocabulário, e ele tem significado técnico aqui

- **Documento**: unidade do corpus. Tudo se ancora em posições de caractere do texto dele.
- **Código**: rótulo do esquema, em árvore. Código COM FILHOS é família e não recebe trechos
  diretamente — por isso as contagens vêm em dois números (`count_direct` e
  `count_with_descendants`). Família com direto 0 e agregado 1070 é o normal, não um erro.
- **Trecho (coding)**: UM código aplicado a UM intervalo, por UM codificador, em UMA camada. Dois
  códigos no mesmo intervalo são dois trechos. Mas o MESMO código no MESMO intervalo, aplicado por
  várias pessoas, é um pedaço de texto só: `list_codings` devolve esse pedaço uma vez, com
  `coding_count` e `codings` listando cada aplicação. Concordância entre codificadores não é
  evidência multiplicada.
- **Camada**: `individual` é o trabalho de cada pesquisador; `final` é o gabarito consolidado da
  equipe. Ao afirmar algo sobre codificação, diga de que camada e de que codificador ela vem.
- **Memo**: texto do pesquisador sobre o projeto, um documento, um código ou um trecho. É o
  raciocínio dele, não dado bruto. O memo de um trecho é a **nota analítica** dele: vem no campo
  `memo` de cada aplicação em `list_codings`.
- **Concordo e Discordo**: a revisão entre codificadores. Concordar grava uma codificação da pessoa
  no trecho, com `source: "agreement"` (trabalho dela, mas não leitura independente). Discordar
  registra que o código não se aplica ali, e vem em `disagreements` no trecho, com o `reason` (a
  justificativa de quem discordou) quando houver; a de um Concordo é o `memo` da aplicação. `list_codings` com
  `review` traz só os trechos com um ou outro. Trecho sem nenhum dos dois não foi revisado: silêncio
  não é recusa.

## Regras que não têm exceção

- **Não cite o que não veio de uma ferramenta nesta conversa.** Precisa do texto? Peça o texto
  (`get_document_content`). Não reconstrua de memória e não parafraseie citação.
- **Faixas de `█` são censura deliberada** do pesquisador (nomes, dados identificáveis), não lacuna
  do corpus nem falha de extração. Não tente inferir o que está sob a máscara, não conte como dado
  ausente, e não conclua que "o corpus não menciona" a partir delas. A máscara preserva o
  comprimento do texto, então os offsets continuam válidos.
- **A busca roda sobre o texto MASCARADO**: termo censurado não é encontrável por construção. Zero
  ocorrências nunca prova ausência no corpus original — diga isso se a contagem for o ponto.
- **Você lê janelas, não documentos inteiros.** Se a conclusão vale só para o que leu, diga isso.
- **Nada é escrito.** Nenhuma ferramenta altera o projeto; não sugira que algo foi modificado.

## Análise e revisão

- Use `get_status` para diagnóstico. Se o arquivo mudou, peça nova abertura antes de continuar.
- Para expandir a busca, consulte `list_vocabulary` e escolha palavras e expressões ligadas
  à pergunta. Confirme cada hipótese em `search_corpus` e leia o contexto. A lista é filtrada.
- Compare grupos em `code_by_category` e confira cada `filter` com `list_codings`.
  Separe documentos, trechos e aplicações. `code_cooccurrence` mede sobreposições.
  `list_links` mostra relações declaradas por quem fez a pesquisa.
- Use `audit_codebook`, `activity_summary` e `intercoder_summary` para preparar a revisão.
  Silêncio não é concordância. Diferencie o gabarito do trabalho individual.
- Antes de entregar uma resposta com citações, confira-as com `verify_quotes` e a
  `project_version` de `get_project`. Basta o texto de cada citação e, se você a atribui a um
  documento, o id dele: `found` diz onde está, `other_document` que está em outro documento,
  `not_found` que não está. Com os intervalos UTF-16 das ferramentas, só `verified` confirma
  igualdade. Não complete lacunas.
- Só a pedido, envie até 100 sugestões a `propose_codings`. Informe as rejeições. Entregue o
  objeto `bundle` como JSON para revisão em **Explorar com IA ▸ Usar no meu assistente** no original
  (versão 2.0.0 do aplicativo ou mais nova).
  Nunca grave o projeto. A pessoa decide o que aceitar.

## O retrato é do momento da exportação

O projeto é lido quando é aberto. Se o pesquisador mudou algo no app depois disso, peça que exporte
de novo (`exportar ▾ → .qualilab`) e chame `open_project` outra vez — não há recarga a quente.
