<p align="center"><b>Português</b> · <a href="README.en.md">English</a> · <a href="README.es.md">Español</a></p>

<p align="center">
  <a href="https://qualilab.app"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/logo-escuro.svg">
    <img src="images/logo-claro.svg" alt="QualiLab QDA" width="300">
  </picture></a><br>
  <b>no seu assistente</b><br>
  <sub>Claude · ChatGPT · Gemini</sub>
</p>

Com este plugin, o assistente de IA que você já usa consulta um projeto do [QualiLab](https://github.com/LuizPF42/QualiLab): lê os documentos, os códigos, os trechos codificados e os memos, e pode conferir cada citação no texto. É gratuito, não pede chave de API e **só lê**: nada no projeto é alterado.

<p align="center">
  <a href="#instalar"><b>Instalar</b></a> &nbsp; · &nbsp; <a href="#testar-com-um-exemplo"><b>Testar</b></a> &nbsp; · &nbsp; <a href="#usar-o-seu-projeto"><b>Usar o seu projeto</b></a> &nbsp; · &nbsp; <a href="#antes-de-usar-dados-sensíveis"><b>Privacidade</b></a>
</p>

<p align="center">
  <img src="images/exemplo-pt.png" alt="O mesmo projeto aberto no QualiLab, com um nome sob a censura, e consultado no Gemini, no ChatGPT e no Claude: os três transcrevem o texto e listam os códigos, e o nome chega coberto por uma tarja." width="830"><br>
  <sub>Um pedido e uma resposta só, cada terço tirado do print de um assistente. <b><ins>Nos três, o nome censurado chega coberto.</ins></b></sub>
</p>

| Você pede | O assistente responde com |
| --- | --- |
| “Que palavras as pessoas usam para falar de acesso?” | As palavras do próprio corpus e as passagens em que aparecem. |
| “Compare este tema por região.” | Quantos documentos e trechos há em cada grupo. |
| “Quais temas se cruzam?” | Os códigos aplicados aos mesmos trechos e as conexões que a equipe registrou. |
| “Que casos contrariam esta interpretação?” | Trechos que a põem à prova, com o documento de cada um. |
| “O que precisamos discutir na reunião?” | Divergências entre codificadores, códigos sem definição e o que falta revisar. |
| “Confira as citações deste parágrafo.” | Se cada uma está no texto e no documento indicado. |
| “Proponha codificações para eu revisar.” | Uma lista que você aceita ou recusa, item por item, dentro do QualiLab. |

## Instalar

Escolha o assistente que você usa. As ferramentas são as mesmas, e nenhum dos três caminhos pede outro programa.

<a id="claude-mcpb"></a>

### Claude, no aplicativo para computador

1. Baixe o [**qualilab.mcpb**](https://github.com/LuizPF42/QualiLab-plugin/releases/latest/download/qualilab.mcpb).
2. No Claude, abra **Configurações → Aplicativo para desktop**. Em **Extensões**, clique em **Gerenciar** e depois em **Configurações avançadas**.
3. Em **Desenvolvedor de extensões**, clique em **Instalar extensão** e escolha o arquivo.
4. Quando o app perguntar pela pasta dos projetos, deixe em branco.

A extensão não se atualiza sozinha: quando sair versão nova, instale o arquivo novo por cima.

<a id="chatgpt-codex"></a>

### ChatGPT, no aplicativo para computador

1. Abra **Configurações → Modo desenvolvedor → Plugins → Adicionar marketplace de plugins**.
2. Em **Origem**, escreva `LuizPF42/QualiLab-plugin`. Em **Referência do Git**, `main`. Deixe **Caminhos esparsos** vazio.
3. Instale o plugin `qualilab` e reinicie o aplicativo.
4. Abra uma conversa com execução local.

> [!IMPORTANT]
> **Sol 6.2 Instantâneo no ChatGPT.** No teste com o QualiLab, esse modo não chamou a skill nem as ferramentas MCP do plugin. Para consultar um projeto, saia do Instantâneo e tente um modo com raciocínio, como Médio, em uma conversa com execução local.

<a id="antigravity"></a>

### Gemini, no Google Antigravity

Escreva ao agente:

```
https://github.com/LuizPF42/QualiLab-plugin instale o plug-in
```

Se o plugin não aparecer, reinicie o Antigravity.

<details>
<summary><b>Outros caminhos:</b> terminal (Codex, Claude Code, Gemini CLI) e atualização automática no Claude</summary>

<br>

No Codex, no Claude Code e no Claude pelo marketplace, instale antes o [Node.js](https://nodejs.org) (versão LTS, gratuito).

<a id="codex"></a>**Codex no terminal**

```
codex plugin marketplace add https://github.com/LuizPF42/QualiLab-plugin
codex plugin add qualilab@qualilab
```

<a id="claude-code"></a>**Claude Code no terminal**

```
/plugin marketplace add LuizPF42/QualiLab-plugin
/plugin install qualilab@qualilab
```

<a id="gemini-cli"></a>**Gemini CLI** (não precisa do Node.js à parte)

```
gemini extensions install https://github.com/LuizPF42/QualiLab-plugin
```

<a id="claude-marketplace"></a>**Claude no computador, com atualização automática.** Em **Configurações → Plugins → Adicionar marketplace**, escreva `LuizPF42/QualiLab-plugin`, sincronize e instale o `qualilab`. Use este caminho ou a extensão, nunca os dois: com ambos, o assistente vê as ferramentas em dobro.

**Antigravity, à mão.** Copie a pasta `plugins/qualilab` para `~/.gemini/config/plugins/qualilab`.

**Gemini no navegador (gemini.google.com) não funciona.** Ele só aceita servidores com endereço na internet, e este plugin roda no seu computador justamente para o projeto não precisar sair dele.

</details>

## Testar com um exemplo

1. Crie a pasta **QualiLab** dentro de **Documentos**.
2. Abra o projeto de exemplo [Apresentacao.qualilab](Apresentacao.qualilab), clique no botão de baixar e salve o arquivo nessa pasta.
3. Numa conversa nova, peça: “No QualiLab, abra o projeto Apresentação. Responda só com a transcrição na íntegra e a lista de códigos, sem títulos nem tabela.”

Antes de analisar, o assistente costuma perguntar se segue na sua língua e avisar que você pode ler as instruções que ele recebeu. Para lê-las a qualquer momento, peça: “Use get_instructions e mostre o texto na íntegra.”

A resposta certa é a da imagem no alto desta página: o texto, com o nome do fim **coberto por █**, e **três códigos**. Se aparecer “Fulana de Tal”, o assistente leu o arquivo sem passar pelo plugin.

## Usar o seu projeto

Salve o seu projeto na mesma pasta, **Documentos/QualiLab**. Há duas formas:

| | Cópia para análise | Projeto completo |
| --- | --- | --- |
| **Onde fica no QualiLab** | **Analisar ▸ Explorar com IA ▸ Usar no meu assistente** | **exportar ▾ ▸ .qualilab (projeto completo, nativo)** |
| **O que leva** | O texto já censurado, os códigos e as marcações. Títulos e autores são trocados. | Tudo, inclusive o texto original do que você censurou. |
| **O que não leva** | Categorias, memos, conexões, histórico e PDFs. | — |
| **Quando usar** | Na dúvida, comece por ela. | Para comparar grupos por categoria ou analisar memos. |

> [!NOTE]
O assistente vê o projeto como ele estava quando foi salvo. Se você mudou algo, salve de novo e peça para abrir outra vez.

## Antes de usar dados sensíveis

- **O que o assistente consulta vai para a empresa dele** (Anthropic, OpenAI ou Google), segundo os termos da sua conta. O QualiLab não recebe nada.
- **Trechos censurados chegam cobertos por █.** Isso vale para as ferramentas deste plugin. Sem ele, um assistente que abre os arquivos do computador lê o projeto completo e mostra os nomes censurados. Por isso, para material sensível, use a cópia para análise e guarde o original em outra pasta.
- **A cópia ainda pode identificar pessoas,** pelo que resta no texto. Confira a prévia antes de salvar.
- **Projeto com a IA desativada não abre.** O plugin respeita essa escolha da equipe.
- **Veja se a pasta Documentos sincroniza** com OneDrive, iCloud ou outro serviço.

A explicação completa está em [Privacidade](PRIVACY.md).

## Se algo não funcionar

- **O assistente diz que não tem as ferramentas.** Reinicie o aplicativo e abra uma conversa nova. Se continuar no ChatGPT, atualize o aplicativo; se ainda assim não der, instale o [Node.js](https://nodejs.org) e reinicie o computador.
- **O projeto não aparece na lista.** O arquivo precisa terminar em `.qualilab` e estar direto em Documentos/QualiLab, não numa subpasta. No Mac, veja a permissão em **Ajustes do Sistema → Privacidade e Segurança → Arquivos e Pastas**.
- **A conta da sua instituição não deixa instalar.** Algumas instituições bloqueiam extensões de fora. Fale com quem administra a conta ou use outro assistente, se as regras da pesquisa permitirem.
- **“Este repositório não é um marketplace.”** O endereço é `LuizPF42/QualiLab-plugin`, e não o do aplicativo QualiLab.
- **O projeto declara não usar IA.** Se a decisão mudou, ative a IA no selo **IA**, no alto da tela do QualiLab, e salve o projeto de novo.

Se nada disso resolver, peça ao assistente “Use get_status e mostre o resultado” e [abra uma issue](https://github.com/LuizPF42/QualiLab-plugin/issues) com a resposta.

<a id="onde-o-plugin-procura"></a>

<details>
<summary><b>Detalhes técnicos:</b> pastas, limites, ferramentas e diagnóstico</summary>

<br>

**Pastas.** O plugin procura arquivos `.qualilab`, sem entrar em subpastas, na pasta QualiLab dentro dos Documentos do sistema e em `~/Documents/QualiLab`, `~/Documentos/QualiLab` e `~/QualiLab`. Para limitar a uma só, preencha *Pasta dos projetos* na extensão do Claude ou defina `QUALILAB_FILE` (uma pasta ou um arquivo) no ambiente do cliente. A escolha explícita substitui a busca. No modo de arquivo único, reinicie o servidor quando o arquivo mudar.

**Limite de saída.** `QUALILAB_MAX_CHARS`, um número inteiro, limita quantos caracteres o plugin entrega por processo. Vem desligado.

**Ferramentas**, todas de leitura: `list_projects`, `open_project`, `get_project`, `list_documents`, `get_document_content`, `search_corpus`, `list_vocabulary`, `list_codes`, `list_codings`, `list_memos`, `list_links`, `code_by_category`, `code_cooccurrence`, `intercoder_summary`, `audit_codebook`, `activity_summary`, `verify_quotes`, `propose_codings`, `get_status` e `get_instructions`.

**Língua e instruções.** As ferramentas e as instruções vão ao assistente em inglês, uma versão só; ele responde na língua combinada com você, e as citações ficam na língua do material. `get_instructions` devolve as instruções palavra por palavra. Os títulos e os pontos de partida seguem a língua do computador (`QUALILAB_LANG`, com `pt`, `en` ou `es`, a troca).

**Pontos de partida**, nos clientes com comandos de barra: `/qualilab`, `/explorar_projeto`, `/mapear_codebook`, `/evidencias_de_codigo`, `/buscar_casos_negativos`, `/revisar_discordancias`, `/auditar_codebook` e `/comparar_grupos`.

**Propostas de codificação.** `propose_codings` devolve um JSON. No projeto original, abra **Explorar com IA ▸ Usar no meu assistente ▸ Revisar propostas de codificação** e cole ou carregue esse JSON. Só o que você aceitar é gravado.

**Diagnóstico.** Numa cópia deste repositório, com o Node.js instalado:

```
node plugins/qualilab/server/main.mjs --doctor
```

No Windows, se o terminal não achar o Node, use `plugins\qualilab\server\run-windows.cmd --doctor`.

</details>

## Licença

MIT. Este repositório é gerado a partir do código do QualiLab: o plugin usa as mesmas funções de leitura e de censura do aplicativo. Para sugerir uma mudança, abra uma issue, porque a próxima publicação sobrescreve o que for editado aqui.
