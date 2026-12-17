# QualiLab — leitura do corpus, dentro do seu assistente

[English](README.en.md) · [Español](README.es.md)

Aponta o assistente que você já usa, **Claude**, **ChatGPT** ou **Gemini** (no Google Antigravity), para o corpus de um projeto
[QualiLab](https://github.com/LuizPF42/QualiLab): documentos, códigos, trechos codificados e
memos. O assistente passa a **pedir** o material em vez de recebê-lo colado numa caixa de texto.

## Comece com um exemplo

1. Crie **QualiLab** dentro de **Documentos**. Salve ali o [projeto fictício Biblioteca.qualilab](Biblioteca.qualilab)
   pelo botão de baixar o arquivo original. [Download direto no repositório público](https://raw.githubusercontent.com/LuizPF42/QualiLab-plugin/main/Biblioteca.qualilab).
2. Instale no assistente que você usa.
   - **Claude** (app): baixe [qualilab.mcpb](https://github.com/LuizPF42/QualiLab-plugin/releases/latest/download/qualilab.mcpb)
     e instale em **Configurações → Aplicativo para desktop → Extensões → Configurações avançadas →
     Instalar extensão**, deixando a pasta em branco ([passo a passo](#claude-mcpb)).
   - **ChatGPT / Codex**: confira se `node -v` responde no terminal. Se precisar, instale o [Node.js LTS](https://nodejs.org).
     Adicione o marketplace `LuizPF42/QualiLab-plugin` e instale `qualilab` ([passo a passo](#chatgpt-codex)).
   - **Gemini, no Google Antigravity**: escreva numa conversa com o agente
     `https://github.com/LuizPF42/QualiLab-plugin instale o plug-in` ([detalhes](#antigravity)).

   Os outros caminhos (o marketplace no app do Claude, o Claude Code e o Gemini CLI) estão em [Instalar](#instalar).
3. Abra uma conversa nova e peça **“Liste os projetos do QualiLab por pasta. Abra Biblioteca.qualilab
   e conte os documentos, códigos e trechos distintos.”** Espere **Biblioteca de bairro, 2 documentos,
   1 código e 2 trechos**. Se houver nomes repetidos, confirme a pasta.

Para usar seus dados, abra **exportar ▾ → Usar no meu assistente** no QualiLab 1.4.115 ou posterior.
Confira a prévia e salve a cópia na mesma pasta. Ela mantém texto mascarado, IDs, códigos analíticos
e marcações. Títulos e autores são substituídos. PDFs, categorias, revisões, memos, conexões e histórico
ficam de fora. **A cópia ainda pode identificar pessoas.** Guarde o original separadamente.
Para comparar categorias ou analisar memos, use a exportação completa apenas se puder compartilhar
esses dados. O arquivo completo contém o texto original.

> **Já usava o plugin?** A pasta anterior `~/QualiLab` continua disponível. Não precisa mover
> ou duplicar nada. [Veja como escolher uma única pasta](#onde-o-plugin-procura).

## Onde o plugin procura

O servidor consulta a pasta **QualiLab** dentro de Documentos indicada pelo sistema, inclusive
quando Documentos foi redirecionada. Também verifica `~/Documents/QualiLab`, `~/Documentos/QualiLab`
e `~/QualiLab` (`~` é a pasta pessoal). Uma pasta encontrada por dois caminhos aparece uma vez.
A busca se limita aos arquivos `.qualilab` diretamente nesses locais, sem percorrer subpastas.

- **Nomes iguais em pastas diferentes** aparecem separados. Diga ao assistente qual pasta usar.
  Só um projeto fica aberto por vez.
- **Para restringir o acesso**, escolha uma pasta em *Pasta dos projetos* na extensão do Claude.
  Se a instalação antiga guardou uma pasta, limpe esse campo para ativar a descoberta automática.
  Em configurações manuais, passe a pasta ao servidor ou defina `QUALILAB_FILE` no ambiente do
  cliente. Uma escolha explícita substitui a busca, mesmo se o caminho não existir.
- **Pasta nova ou lista vazia?** Confira a extensão do arquivo e peça para listar de novo.
  Criar a pasta ou adicionar um projeto dispensa reiniciar o assistente. Se houver aviso de
  permissão no Mac, verifique *Ajustes do Sistema → Privacidade e Segurança → Arquivos e Pastas*.

Confira se Documentos sincroniza com OneDrive, iCloud ou outro serviço antes de salvar dados
sensíveis. O plugin lê localmente, mas o assistente pode enviar os resultados ao provedor.

## Antes de instalar, o que isto faz e o que não faz

O seu cliente vai avisar, em vermelho, que plugins e extensões de terceiros não são controlados pelo
fornecedor. O aviso é justo, e a resposta é esta:

- **Só leitura.** Nenhuma das ferramentas escreve. O seu `.qualilab` não é alterado, e nada é
  gravado nele.
- **Nenhuma chave de API.** Quem fala com o modelo é o cliente que você já paga. Este pacote não
  vê chave nenhuma e não faz requisição de rede.
- **Nenhum servidor no caminho.** O corpus sai do arquivo, na sua máquina, direto para o cliente.
  Não há nuvem do QualiLab envolvida.
- **A censura do pesquisador é aplicada no servidor.** Faixas marcadas como sensíveis chegam ao
  modelo mascaradas com `█`, e a máscara preserva o comprimento do texto — as posições de caractere
  continuam válidas. **Onde isso é uma fronteira real:** numa conversa em que o assistente não tem
  ferramentas de arquivo próprias, e o servidor é o único caminho até o corpus. **Onde não é:**
  quando ele tem (Claude Code, ChatGPT/Codex, Antigravity, e o app do Claude quando a conversa
  alcança as suas pastas). O `.qualilab` é um formato de trabalho que carrega o texto **cru** — se
  o assistente abrir o arquivo por fora, lê sem máscara. Ali a censura é convenção respeitada, não
  tranca. Detalhes em [PRIVACY.md](PRIVACY.md).
- **Projeto que declara não usar IA não abre aqui.** Desde a 1.4.32, o QualiLab deixa desligar os
  recursos de IA de um projeto (Projeto → Recursos de IA), e essa decisão viaja dentro do
  `.qualilab`. Este pacote a respeita: com **um arquivo só**, ele sobe e toda consulta ao corpus responde
  explicando o motivo; com **uma pasta**, a lista continua completa e quem recusa é a abertura —
  os outros projetos seguem abrindo. Existe porque este servidor entrega corpus ao modelo a cada
  turno, que é exatamente o que aquela chave desliga no aplicativo. Como a censura, **não é uma
  tranca**: quem reativar a IA no próprio QualiLab e exportar de novo, passa.

## Qual instalação escolher

Escolha a linha do assistente que você já usa. Os três caminhos dão acesso às mesmas ferramentas.

| Assistente | Instalação | Precisa de algo extra? |
| :-- | :-- | :-- |
| **Claude** (app) | arquivo `.mcpb` (Releases) | não |
| **ChatGPT** (app) / Codex | marketplace deste repo | Node.js disponível no PATH |
| **Gemini**, no Google Antigravity (IDE / CLI / 2.0) | apontar o repositório e pedir para instalar | não |

Há também outros caminhos:

| Assistente | Instalação | Precisa de algo extra? |
| :-- | :-- | :-- |
| Claude (app), com atualização automática | marketplace deste repo | o Node.js |
| Claude Code no terminal | marketplace deste repo | o Node.js |
| Gemini CLI | `gemini extensions install` | não |
| Gemini (app de chat, gemini.google.com) | **não dá** — veja abaixo | — |

**No app do Claude, a extensão ou o marketplace, nunca os dois.** A extensão `.mcpb` não pede nada,
mas versão nova não chega sozinha: você instala de novo quando sair. O marketplace traz as versões
novas sozinho e precisa do [Node.js](https://nodejs.org) (versão LTS). Com os dois instalados, o
assistente vê as ferramentas em dobro e fica perguntando qual usar.

<details>
<summary><strong>Instalei e o assistente diz que não tem as ferramentas</strong></summary>

Primeiro, **reinicie o aplicativo**. Nos caminhos que precisam encontrar o Node.js (ChatGPT/Codex,
marketplace no app do Claude e Claude Code), confira se `node -v` responde num terminal novo.
Se o Node.js acabou de ser instalado e o app ainda não o encontra, **reinicie o computador**.

O motivo: cada programa herda o PATH de quem o abriu, e o Windows não avisa os programas já em
execução de que o PATH mudou, inclusive o Explorer, que é quem abre tudo.

**Ainda não aparece, no Windows?** Abra a pasta do plugin em um terminal e rode
`server\run-windows.cmd --doctor`. Se o comando funcionar, confira se o Node está no PATH do
aplicativo. Prefira configurar o caminho absoluto do executável nas configurações locais do cliente:
atualizações do plugin podem substituir alterações feitas dentro do cache.

</details>

## Instalar

Prepare [Documentos/QualiLab](#onde-o-plugin-procura) e siga apenas a seção do seu assistente.

<a id="claude-mcpb"></a>
<details>
<summary><strong>Claude (app): extensão <code>.mcpb</code></strong></summary>

1. Baixe o `qualilab.mcpb` da [última Release](https://github.com/LuizPF42/QualiLab-plugin/releases/latest).
2. No app do Claude, abra **Configurações** e clique em **Aplicativo para desktop**, na lista da
   esquerda.
3. Desça a página até **Extensões** e clique em **Gerenciar**, ao lado. Abre a tela das extensões,
   que de início diz "Nenhuma extensão instalada".
4. Clique em **Configurações avançadas**.
5. Desça até **Desenvolvedor de extensões** e clique em **Instalar extensão**. Acima do botão há um
   aviso de ferramentas de desenvolvedor: é por esse botão que se instala uma extensão baixada como
   arquivo.
6. Escolha o `qualilab.mcpb` que você baixou e confirme. Quando o app perguntar pela pasta dos
   projetos, deixe em branco: o plugin procura em Documentos/QualiLab sozinho.
7. Abra uma conversa nova e peça para listar os projetos do QualiLab.

Nenhum runtime precisa ser instalado: a extensão usa o Node.js que vem dentro do app do Claude. Se
você já instalou pelo marketplace, não instale a extensão também.

> **Atalho, quando funciona:** com o app aberto, um duplo clique no `qualilab.mcpb` abre a mesma
> tela de instalação. Na maioria dos computadores isso não acontece, e o caminho acima é o que vale.
> Os nomes das telas são os do app do Claude 19 (dezembro de 2026); se mudarem, procure por
> **Extensões** nas Configurações.

> **A extensão não se atualiza sozinha.** Um `.mcpb` instalado deste jeito é uma cópia local: nada
> nele aponta de volta para este repositório, então versão nova não chega. Para atualizar, baixe o
> `.mcpb` da [última Release](https://github.com/LuizPF42/QualiLab-plugin/releases/latest) e instale por cima — vale a pena conferir de
> vez em quando. (Pelo marketplace, no app do Claude, no Claude Code e no Codex, a versão nova
> chega sozinha.)

</details>

<a id="chatgpt-codex"></a>
<details>
<summary><strong>ChatGPT (app) / Codex</strong></summary>

Use o app de desktop em uma sessão com execução local ou o Codex no terminal. O servidor do
QualiLab precisa que o cliente encontre o comando `node`. Instale o [Node.js LTS](https://nodejs.org)
se o cliente não fornecer esse runtime.

> **Sol 6.2 Instantâneo no ChatGPT.** No teste com o QualiLab, esse modo não chamou a skill nem
> as ferramentas MCP do plugin. Para consultar um projeto, saia do Instantâneo e tente um modo
> com raciocínio, como Médio, em uma conversa com execução local.

Em **Configurações → Modo desenvolvedor → Plugins → Adicionar marketplace de plugins**:

- **Origem**: `LuizPF42/QualiLab-plugin`
- **Referência do Git**: `main`
- **Caminhos esparsos**: deixe **vazio** — o marketplace está na raiz do repositório.

Depois, instale o plugin `qualilab`. Na linha de comando:

```
codex plugin marketplace add https://github.com/LuizPF42/QualiLab-plugin
codex plugin add qualilab@qualilab
```

**Reinicie o app depois de instalar.** A configuração dos servidores é lida só na inicialização,
e quase todo sintoma de "não apareceu ferramenta nenhuma" é isso.

</details>

<a id="antigravity"></a>
<details>
<summary><strong>Gemini, no Google Antigravity (IDE / CLI / 2.0)</strong></summary>

O Antigravity instala só de ser apontado para o repositório. Numa conversa com o agente, escreva:

```
https://github.com/LuizPF42/QualiLab-plugin instale o plug-in
```

Ele baixa o plugin, instala na pasta global de configuração (no Windows,
`C:\Users\<você>\.gemini\config\plugins\qualilab`; no Linux e no macOS,
`~/.gemini/config/plugins/qualilab`), confere que o servidor responde e diz onde gerenciar o plugin.
Se a interface ainda não mostrar a página do plugin, atualize-a ou reinicie o aplicativo. Não precisa
do Node.js.

Para instalar à mão, copie a pasta `plugins/qualilab` do repositório para a pasta global acima
(disponível em todos os projetos) ou para `.agents/plugins/qualilab` na raiz de um projeto
(compartilhada pelo repositório). O Antigravity carrega a skill `qualilab` e inicia o servidor MCP
pelo `mcp_config.json`.

</details>

### Outros caminhos

<a id="claude-marketplace"></a>
<details>
<summary><strong>Claude (app) pelo marketplace, com o Node.js</strong></summary>

Precisa do Node.js (veja acima). Na tela de **Plugins** do app (em Configurações), clique em
**Adicionar marketplace** e escreva no campo **URL**:

```
LuizPF42/QualiLab-plugin
```

Depois **Sincronizar**, e instale o plugin `qualilab` que aparece na lista. Abra uma conversa nova
e peça para listar os projetos do QualiLab. Se você já instalou a extensão `.mcpb`, não instale o
plugin também.

> O endereço é o **deste** repositório, `LuizPF42/QualiLab-plugin`, e não o do aplicativo QualiLab.
> Com outro endereço, o app responde que "este repositório não é um marketplace" — o aviso é sobre
> o endereço, não sobre o pacote.

</details>

<a id="claude-code"></a>
<details>
<summary><strong>Claude Code no terminal</strong></summary>

Exige o Node.js (veja acima). O marketplace é o mesmo do app do Claude:

```
/plugin marketplace add LuizPF42/QualiLab-plugin
/plugin install qualilab@qualilab
```

Depois, `/reload-plugins` (ou reinicie a sessão).

</details>

<a id="gemini-cli"></a>
<details>
<summary><strong>Gemini CLI</strong></summary>

Este repositório também é uma **extensão do Gemini CLI** — o `gemini-extension.json` está na raiz,
que é onde o instalador procura. Uma linha:

```
gemini extensions install https://github.com/LuizPF42/QualiLab-plugin
```

Depois reinicie o `gemini`. Não há Node a instalar: o Gemini CLI **é** um programa Node, então o
runtime que este servidor precisa já veio com ele — o problema do Node descrito acima não se aplica.

Além das ferramentas, a extensão traz o vocabulário (o `GEMINI.md`, que é a mesma coisa que a
*skill* entregue ao Claude Code e ao Codex) e os pontos de partida como comandos de barra:
`/qualilab` — para quem abre a conversa sem saber o que pedir —, `/explorar_projeto`,
`/mapear_codebook`, `/evidencias_de_codigo`, `/buscar_casos_negativos`,
`/revisar_discordancias`, `/auditar_codebook` e `/comparar_grupos`.

Para restringir a leitura a uma pasta específica, edite o `gemini-extension.json` da extensão
instalada (a pasta que o instalador criou dentro de `~/.gemini/extensions/`) e acrescente o
caminho aos `args`:

```json
"args": ["${extensionPath}${/}plugins${/}qualilab${/}server${/}main.mjs", "C:\\Users\\voce\\Documentos\\corpus"]
```

</details>

<details>
<summary><strong>Gemini no navegador (gemini.google.com): o que não dá</strong></summary>

O app de chat do Gemini aceita apps personalizados, mas só pela **URL de um servidor MCP**: um
endereço na internet, que o Google alcança. Este pacote não tem endereço nenhum — ele é um programa
que roda na sua máquina e conversa pela entrada e saída padrão, e é justamente por isso que o
corpus não sai do seu computador.

Para caber ali, o `.qualilab` teria de ficar atrás de um servidor público, e as três promessas do
começo deste arquivo cairiam juntas: passaria a existir um servidor no caminho, o corpus sairia da
sua máquina, e a censura do pesquisador dependeria de uma máquina que não é a sua. **Não vamos
fazer isso**, e é melhor dizer isso do que oferecer um túnel e chamar de compatibilidade.

Se você quer o Gemini lendo o seu corpus hoje, o caminho é o **Gemini CLI**, acima: mesma conta,
mesmo modelo, e o corpus continua onde está.

</details>

## Usar

1. No QualiLab, escolha **exportar ▾ → .qualilab (projeto completo, nativo)**.
2. Salve em **Documentos → QualiLab** ou na pasta que configurou.
3. Peça para listar os projetos por pasta e abrir o desejado. Se houver um único projeto
   acessível e a listagem estiver completa, ele abre sozinho.

Cada projeto é lido **uma vez, quando é aberto**: o que o assistente enxerga é o retrato do
momento em que você exportou. Mudou o projeto no app? Exporte de novo e peça para abrir outra vez
— sem reinstalar nada.

Se o assistente responder que **o projeto declara não usar IA**, não é defeito: aquele projeto tem
os recursos de IA desligados no QualiLab, e o pacote respeita isso (veja a lista acima). Para
mudar, reative em **Projeto → Recursos de IA** no aplicativo e exporte o `.qualilab` de novo.

### Perguntas que você pode fazer

| Pedido | Ferramentas e cuidados |
|---|---|
| “Que palavras as pessoas usam para falar de acesso?” | `list_vocabulary` extrai palavras e expressões do texto mascarado. O assistente escolhe candidatas e confere ocorrências com `search_corpus`. Não há download de modelo nem vetores no arquivo. |
| “Compare o tema por região.” | `code_by_category` separa documentos elegíveis, documentos atingidos, trechos e aplicações. Grupos de múltipla escolha podem se sobrepor. |
| “Quais temas se cruzam?” | `code_cooccurrence` conta sobreposições de marcações. `list_links` mostra relações registradas pela equipe. |
| “O que precisamos revisar na reunião?” | `intercoder_summary`, `audit_codebook` e `activity_summary` organizam pendências, definições e atividades. A falta de revisão não indica acordo. |
| “Confira as citações contra o texto.” | `verify_quotes` confere versão, posição e texto literal. Uma citação pode estar mascarada, divergente ou sem âncora válida. |
| “Proponha codificações e me entregue o JSON de bundle.” | `propose_codings` prepara até 100 itens por vez. No original, abra **exportar → Usar no meu assistente → Revisar propostas de codificação**. Cole ou carregue o JSON. Confira cada justificativa antes de aceitar. |

A navegação usa `list_projects`, `open_project`, `get_project`, `list_documents`,
`get_document_content`, `list_codes`, `list_codings` e `list_memos`. Confira a camada e
o documento de cada evidência. Os oito prompts incluem a introdução, exploração do projeto,
mapa de códigos, evidências, casos negativos, revisão de discordâncias, auditoria e comparação de grupos.

### Verificar a instalação

Peça **“Use get_status e mostre a versão e quantos arquivos estão acessíveis.”**
Se a ferramenta não aparecer, reinicie o cliente e confira a instalação. Em uma cópia local
deste repositório, com Node.js instalado, rode a partir da raiz

```sh
node plugins/qualilab/server/main.mjs --doctor
```

No Windows, se o terminal não encontrar Node, experimente
`plugins\qualilab\server\run-windows.cmd --doctor`. O diagnóstico mostra versões, modo,
pastas acessíveis por identificador e contagem de arquivos legíveis. Ele não verifica o conteúdo.
Se o arquivo mudar durante a conversa, peça nova abertura. Em modo de arquivo único, reinicie
o servidor. Para limitar a saída por processo, configure `QUALILAB_MAX_CHARS` com um inteiro
positivo no ambiente do cliente. Ao atingir o limite a ferramenta informa o saldo e recusa
a resposta inteira. Por padrão esse limite fica desligado.

## Licença e origem

MIT. Este repositório é **gerado**: o servidor e os manifestos vêm de um repositório privado, onde
o núcleo é extraído do próprio código do aplicativo QualiLab — as duas portas de leitura rodam
literalmente o mesmo código, e a máscara de censura não é reimplementada em lugar nenhum. Cada
mudança é verificada ali por um cliente MCP real. Não edite os arquivos daqui — a próxima
publicação sobrescreve.
