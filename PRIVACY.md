# Privacidade

Vale para todas as formas de instalar o QualiLab no seu assistente: o plugin do marketplace (app
do Claude, Claude Code, ChatGPT/Codex), a extensão `.mcpb` do app do Claude e a extensão do Gemini
CLI. Todas rodam o mesmo servidor, na sua máquina.

## O que este pacote coleta

**Nada.** Não há telemetria, análise de uso, relatório de erro remoto ou identificador de
instalação. O servidor não faz nenhuma requisição de rede — nem para o QualiLab, nem para
terceiros, nem para verificar atualização.

## O que ele lê

Por padrão, o servidor procura arquivos `.qualilab` diretamente em **Documentos/QualiLab**
na localização indicada pelo sistema, em `~/Documents/QualiLab`, `~/Documentos/QualiLab` e na pasta
antiga `~/QualiLab`. Não percorre subpastas. Links simbólicos de arquivos ficam fora da lista. Uma pasta ou arquivo configurado explicitamente substitui toda
a descoberta automática. O modelo não pode indicar novos caminhos.

Ao listar, o assistente recebe os nomes dos arquivos e a pasta de origem, inclusive para
projetos que proíbem IA. Na descoberta automática, a pasta aparece com um rótulo sem o nome
do usuário. Uma pasta explícita aparece como “Pasta configurada”. A abertura
respeita a restrição de IA também em backups do rascunho local. Confira se Documentos está
sincronizada com serviços de armazenamento antes de salvar uma cópia.

## O que ele escreve

**Nada.** Todas as ferramentas são de leitura. O seu arquivo `.qualilab` não é alterado, e o pacote
não cria arquivo, cache ou índice em disco. Cada projeto é lido para a memória quando você manda
abrir, e some quando o programa fecha.

## Para onde o seu material vai

Para o assistente que **você** escolheu — por exemplo, Claude, Codex ou Gemini — como parte da conversa, e só o que as
ferramentas devolverem: os trechos que ele pedir, não o arquivo inteiro. Esse material fica sujeito
à política de privacidade e aos termos do fornecedor que você já usa; o QualiLab não é parte dessa
relação, não vê a sua chave e não intermedeia nada. **Não existe servidor do QualiLab no caminho.**

Se o seu corpus não pode sair da sua máquina de jeito nenhum, então ele não pode ir para um
assistente em nuvem — nem por aqui, nem colado numa caixa de texto. Essa decisão é anterior a este
pacote.

## A censura, e onde ela é garantia de verdade

As faixas que você marcou como sensíveis no QualiLab chegam ao modelo mascaradas com `█`, aplicadas
**dentro do servidor**, antes de qualquer busca, recorte ou contagem. A máscara preserva o
comprimento do texto, então as posições continuam válidas. A árvore omite códigos de censura e
as consultas omitem suas aplicações e definições. O retrato mostra contagens e omite os nomes dos códigos de censura.
Notas e justificativas de trechos que encostam na máscara são omitidas, e um subcódigo dentro de uma família de censura conta como censura mesmo sem a marcação. Títulos, nomes de autores,
categorias e outros campos livres da exportação completa ainda podem conter dados sensíveis.
Leia a prévia da cópia reduzida antes de compartilhar. Ela conserva o texto visível, os IDs
e os nomes dos códigos analíticos. As propostas de codificação voltam como JSON para revisão
e só a interface pode gravá-las após o aceite de cada item.

**Onde isso é uma fronteira real:** numa conversa em que o modelo não tem acesso ao seu disco. Ali
o único caminho até o corpus é o servidor — que sempre mascara.

**Onde não é, e isso precisa ser dito:** quando o modelo tem ferramentas de arquivo próprias
(Claude Code, ChatGPT/Codex, e o app do Claude quando a conversa alcança as suas pastas), o
`.qualilab` é um formato de
trabalho que carrega o texto **cru**. Se o assistente abrir o arquivo por fora — em vez de usar
estas ferramentas — ele lê sem máscara. O servidor é o caminho conveniente e correto, não uma
tranca. Nessas superfícies, trate a censura como uma convenção respeitada pelo assistente, não como
uma garantia técnica; se a garantia for indispensável, use o QualiLab numa conversa que não tenha
acesso às suas pastas.

## O que a censura nunca cobriu

Títulos de documento, valores de categoria e memos comuns vão como estão. O QualiLab não anonimiza
o corpus: ele mascara **as faixas que você marcou**. Se um nome está no título do documento, ele
viaja.

## Código aberto

Licença MIT, e o servidor usa apenas módulos nativos do Node.js e utilitários do sistema — dá para ler o que ele faz,
aqui mesmo, em [`plugins/qualilab/server/`](plugins/qualilab/server/). Ele é gerado a partir de um
repositório privado, onde o núcleo é extraído do próprio código do aplicativo QualiLab e cada
mudança é verificada por um cliente MCP real.

## Contato

Dúvida ou problema de privacidade:
[abra uma issue](https://github.com/LuizPF42/QualiLab-plugin/issues).
