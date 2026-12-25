#!/usr/bin/env node
// QualiLab — porta B: servidor MCP de LEITURA sobre um arquivo .qualilab.
//
// O que é: a mesma superfície de tools da tela "MCP/RAG" do app, atravessando fronteira de
// PROCESSO. Lá os tools são funções JS chamadas na própria página (não é MCP, apesar do nome da
// tela); aqui são tools MCP de verdade, para um cliente externo — Claude Desktop, Claude Code —
// apontar para o corpus. Quem fala com o modelo passa a ser o cliente do fornecedor, com a
// assinatura do pesquisador; o QualiLab não vê chave nenhuma.
//
// POR QUE JAVASCRIPT, E POR QUE ISTO É PEQUENO: o Claude Desktop embute um Node.js — extensão
// .mcpb em Node instala com dois cliques, sem o pesquisador instalar runtime nenhum. E os
// executores JÁ SÃO JavaScript: ql-core.gen.mjs é o código da tela MCP/RAG extraído byte a byte
// do index.html (gen_core.py, com --check no CI). Este arquivo só carrega o .qualilab, monta o
// contexto e fala o protocolo. A máscara de censura, a busca, as contagens: NADA disso é
// reimplementado — paridade com a porta A por construção.
//
// SEM DEPENDÊNCIAS de propósito (nem o SDK oficial): o protocolo aqui é 4 métodos sobre
// JSON-RPC/stdio (initialize, tools/list, tools/call, ping), e o test_client.py — que usa o SDK
// oficial de CLIENTE — é quem prova a conformidade. Dependência zero significa que o .mcpb é só
// os nossos módulos + manifest, e que a máquina de desenvolvimento não precisa de npm.
//
// Uso direto (sem .mcpb):
//     node main.mjs                                   (descoberta automática)
//     node main.mjs CAMINHO.qualilab
//     node main.mjs PASTA                             (modo pasta; ver abaixo)
//     claude mcp add qualilab -- node "<caminho>/main.mjs" "<caminho>/projeto.qualilab"
//
// Há um package.json ao lado, pronto para publicar este servidor no npm como `qualilab-mcp` — o
// que daria um `npx -y qualilab-mcp` de uma linha, no molde do pdf-viewer da própria Anthropic.
// NÃO ESTÁ PUBLICADO, e por isso nenhum README menciona npx: prometer instalação que não existe é
// pior do que não oferecê-la. Se um dia publicar, o build já confere a versão do package.json.
//
// SÓ LEITURA: nenhum tool escreve; o arquivo é lido ao abrir, sem recarga a quente.

import { accessSync, closeSync, constants, fstatSync, lstatSync, openSync, readFileSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { lerZip } from "./zip.mjs";
import { QL_PREAMBLE, QL_TOOLS, makeQlToolRunner, unpackPdfIndex, qlArgsError, redactionSubtreeIds, badProjectId } from "./ql-core.gen.mjs";
import { catalogo, pastasPadrao } from "./pastas.mjs";

const VERSAO = "2.0.0";

/* ------------------------------------------------------------------------------------------
 * As TRÊS diferenças deliberadas em relação à porta A — e só elas (documentadas no README):
 * 1. suggest_terms não é anunciado (decisão D-C da spec): o índice semântico é cache do IDB do
 *    navegador, não viaja no .qualilab. A nota abaixo é ANEXADA à descrição de search_corpus
 *    (reescrever o texto lá dentro divergiria em silêncio na próxima edição do index.html), e o
 *    hint de query vazia é trocado pelo mesmo motivo.
 * 2. get_project ganha um campo `source`: o modelo precisa saber que isto é o retrato de um
 *    ARQUIVO, sem recarga a quente.
 * 3. coders sai dos AUTORES DOS TRECHOS (é o que a descrição promete); a porta A usa a lista de
 *    membros do projeto, que um arquivo não carrega.
 * ------------------------------------------------------------------------------------------ */
const NOTA_PORTA_B =
  " NESTE SERVIDOR a ferramenta suggest_terms nao existe (o indice semantico e um cache do" +
  " navegador). Use list_vocabulary no texto mascarado e confirme os termos com search_corpus.";
const HINT_QUERY_VAZIA_B =
  "passe o termo a procurar; se não sabe que termos o corpus usa, use list_vocabulary e list_codes antes";

// Ferramentas de sessão exclusivas do servidor. A descoberta automática e a pasta
// explícita usam o mesmo contrato. O modelo só pode escolher um par do catálogo.
const NOTA_PASTA =
  "\n\nNESTE SERVIDOR pode haver vários projetos. Primeiro chame list_projects. Mostre os projetos" +
  " por pasta (folder) e, se houver mais de um, pergunte qual abrir. Use file e folder_id do item" +
  " em open_project e só então get_project. Avise ao trocar de projeto. Nunca misture as fontes.";
const TOOLS_PASTA = [
  { name: "list_projects",
    description: "Lista os projetos disponíveis por pasta. Cada item traz file, folder, folder_id e open." +
      " Chame antes de abrir. Se houver avisos em notes, informe o pesquisador.",
    parameters: { type: "object", properties: {} } },
  { name: "open_project",
    description: "Abre um projeto da lista e devolve o retrato de get_project. Use file e folder_id" +
      " do mesmo item. Se houver nomes repetidos, pergunte ao pesquisador qual pasta usar.",
    parameters: { type: "object", required: ["file"], properties: {
      file: { type: "string", description: "nome exato devolvido por list_projects" },
      folder_id: { type: "string", description: "identificador de list_projects, obrigatório para nomes repetidos" },
    } } },
];

// ---------------------------------------------------------------------------------------------
// carga do .qualilab (JSON plano ou zip com project.json + pdfindex/)
// ---------------------------------------------------------------------------------------------
function carregaQualilab(bruto) {
  const pdfIdx = Object.create(null);
  let db;
  if (bruto[0] === 0x50 && bruto[1] === 0x4b) { // "PK"
    // only what this server uses: the PDFs stay in the archive, unread
    const entradas = lerZip(bruto, (n) => n === "project.json" || (n.startsWith("pdfindex/") && n.endsWith(".json")));
    const projeto = entradas.get("project.json");
    if (!projeto) throw new Error("zip sem project.json: isto é um .qualilab?");
    db = JSON.parse(projeto.toString("utf8"));
    for (const [nome, dados] of entradas) {
      if (nome.startsWith("pdfindex/") && nome.endsWith(".json")) {
        const p = unpackPdfIndex(dados.toString("utf8"));
        if (p) pdfIdx[nome.slice("pdfindex/".length, -".json".length)] = p;
      }
    }
  } else {
    // BOM tolerado (o app descarta na ingestão; um .qualilab editado à mão pode ter)
    let texto = bruto.toString("utf8");
    if (texto.charCodeAt(0) === 0xfeff) texto = texto.slice(1);
    db = JSON.parse(texto);
  }
  if (!Array.isArray(db?.documents)) throw new Error("estrutura de projeto inválida");
  for (const chave of ["categories", "doc_values", "codes", "codings", "memos",
    "links", "link_relations", "disagreements", "activity"]) {
    if (db[chave] === undefined && chave !== "activity") db[chave] = [];
    if (db[chave] !== undefined && !Array.isArray(db[chave])) throw new Error("lista inválida");
  }
  if (db.documents.some(d => !d || typeof d.id !== "string" || typeof d.content !== "string"))
    throw new Error("documento inválido");
  if (badProjectId(db)) throw new Error("identificador inválido no campo " + badProjectId(db));
  return { db, pdfIdx };
}

function montaContexto(db, pdfIdx) {
  const meta = db._meta || {};
  const autores = [];
  const privados = redactionSubtreeIds(db.codes);
  for (const c of db.codings) {
    if (privados.has(c.code_id)) continue;
    const n = c.author_name;
    if (n && !autores.includes(n)) autores.push(n);
  }
  autores.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  return {
    project: { id: meta.id || "file-project", name: meta.name },
    projectMode: meta.mode || "individual",
    docs: db.documents, codes: db.codes, cats: db.categories,
    links: db.links || [], linkRelations: db.link_relations || [], activity: db.activity,
    allCodings: db.codings, allValues: db.doc_values, memos: db.memos,
    // Discordo (1.5.21). A file without the key predates it (app 1.4.62), so it has none: an empty
    // list, not "could not be read" (that null is the screen's case, a read that failed).
    disagreements: Array.isArray(db.disagreements) ? db.disagreements : [],
    coders: autores.map(n => ({ name: n })),   // diferença 3: autores dos trechos
    analysisCopy: meta.analysis_copy === true, pdfIdx,
  };
}

// ---------------------------------------------------------------------------------------------
// boot
// ---------------------------------------------------------------------------------------------
// um argumento com "${...}" é template do manifesto que o cliente NÃO substituiu (user_config
// opcional não preenchido, ou instalação feita à mão): tratar como ausente e cair no padrão, em
// vez de procurar uma pasta chamada "${user_config.pasta}" e morrer no boot
const naoVazio = a => a && !a.startsWith("-") && !a.includes("${");
const alvo = process.argv.slice(2).find(naoVazio) || (naoVazio(process.env.QUALILAB_FILE) && process.env.QUALILAB_FILE);

// Um destino explícito é exclusivo, mesmo ausente. Nunca procurar outras pastas nesse caso.
// Com stdin em pipe, subir e explicar a falha via MCP (exit imediato perde stderr no macOS).
function destinos(caminho) {
  if (!caminho) return pastasPadrao();
  const dir = resolve(caminho);
  try {
    if (!statSync(dir).isDirectory()) return null;
  } catch {
    if (/\.qualilab$/i.test(dir)) return null;
  }
  return [{ dir, id: "custom", label: "Pasta configurada" }];
}
const pastas = destinos(alvo);
const budget = Number(process.env.QUALILAB_MAX_CHARS);
let consumed = 0;
const doctor = process.argv.includes("--doctor");
function status() {
  const c = pastas && catalogo(pastas);
  function readable(path) {
    try { accessSync(path, constants.R_OK); return statSync(path).isFile(); }
    catch { return false; }
  }
  const count = c ? c.itens.filter(i => readable(join(i.pasta.dir, i.file))).length : Number(readable(resolve(alvo)));
  const ok = count > 0;
  return { version: VERSAO, node: process.version, ok,
    mode: pastas ? (alvo ? "folder" : "auto") : "file",
    accessible_folders: c?.lidas.map(p => p.id), files: count,
    warnings: c ? c.notes.length + c.itens.length - count : 0, ...(!ok ? { hint: "Confira a pasta, a extensão .qualilab e a permissão de leitura." } : {}) };
}
if (doctor) {
  const report = status();
  console.log(JSON.stringify(report));
  process.exitCode = report.ok ? 0 : 1;
}
/* S7 — PROJETO QUE DECLARA NÃO USAR IA NÃO ABRE AQUI.
   Este servidor lê o .qualilab e despeja corpus a cada turno do laço, que é literalmente o eixo do
   interruptor `restrict_ai` acontecendo FORA do aplicativo. Fechar as telas de IA no app e deixar
   esta porta aberta seria fechar a porta e deixar a janela.
   A decisão é de SESSÃO, então mora aqui e não no núcleo extraído pelo gen_core.py — mesma família
   das cinco diferenças deliberadas desta porta.
   NÃO é fronteira técnica, e nada aqui finge que seja: quem editar o JSON da configuração, ou
   tirar a declaração no próprio QualiLab e exportar de novo, passa. O que isto faz é o mesmo que o
   app faz — limitar a VAZÃO, que é o que importa quando o dano é proporcional à quantidade. */
// O backup automático do rascunho local guarda a mesma decisão na raiz.
const declaraSemIa = db => db._meta?.restrict_ai === "all" || db.restrict_ai === "all";
const RECUSA_HINT = "o pesquisador desativou os recursos de IA neste projeto, e o arquivo carrega essa" +
  " decisão. Não contorne: diga isso a ele. Se a decisão mudou, ele ativa os Recursos de IA no selo IA, no" +
  " alto da tela do QualiLab (até a versão 1.4, em Projeto), e exporta o .qualilab de novo.";
const recusaSemIa = nomeArq => ({ error: `o projeto ${nomeArq} declara não usar IA`, hint: RECUSA_HINT });

let sessao = null;
let recusaBoot = null; // Fixa apenas no modo arquivo único.
let escolhaExplicita = false;

function assinatura(s) {
  return s.isFile() ? [s.dev, s.ino, s.size, s.ctimeNs, s.mtimeNs].join(":") : null;
}

function assinaturaDoCaminho(path, pasta) {
  try {
    return assinatura((pasta ? lstatSync : statSync)(path, { bigint: true }));
  } catch { return null; }
}
const desatualizado = () => ({ error: "Arquivo alterado ou indisponível. Leitura suspensa.",
  hint: pastas ? "Use list_projects e open_project de novo." : "Reinicie o servidor para abrir a versão atual." });

function abreProjeto({ file, pasta }) {
  try {
    const path = pasta ? join(pasta.dir, file) : resolve(alvo);
    const stamp = assinaturaDoCaminho(path, pasta);
    if (!stamp) throw new Error("arquivo indisponível");
    const vigente = () => assinaturaDoCaminho(path, pasta) === stamp;
    // Confira o arquivo aberto antes de ler. O nome da lista pode ter mudado entre a consulta e o open.
    const flags = constants.O_RDONLY | (constants.O_NONBLOCK ?? 0) |
      (pasta ? (constants.O_NOFOLLOW ?? 0) : 0);
    const fd = openSync(path, flags);
    let bruto;
    try {
      const assinaturaAberta = () => assinatura(fstatSync(fd, { bigint: true }));
      if (assinaturaAberta() !== stamp || !vigente()) return desatualizado();
      bruto = readFileSync(fd);
      if (assinaturaAberta() !== stamp) return desatualizado();
    } finally {
      closeSync(fd);
    }
    const { db, pdfIdx } = carregaQualilab(bruto);
    if (!vigente()) return desatualizado();
    if (declaraSemIa(db)) return recusaSemIa(file);
    const corredor = makeQlToolRunner(montaContexto(db, pdfIdx));
    sessao = { file, pasta, corredor, vigente };
    return null;
  } catch (e) {
    // JSON.parse pode incluir texto cru do corpus na mensagem de erro.
    return {
      error: "não consegui abrir " + file,
      hint: e.code === "EACCES" || e.code === "EPERM"
        ? "Confira a permissão de leitura do aplicativo."
        : "Confira se o arquivo existe e está íntegro. No QualiLab, use exportar ▾ → .qualilab" +
          (pastas ? " e repita open_project." : " e reinicie o aplicativo."),
    };
  }
}

function abreUnico(c) {
  if (!sessao && !escolhaExplicita && c.itens.length === 1 && !c.notes.length)
    return abreProjeto(c.itens[0]);
  return null;
}

function listaProjetos(c) {
  const items = c.itens.map(({ file, pasta }) => ({
    file, folder: pasta.label, folder_id: pasta.id,
    open: sessao?.file === file && sessao.pasta.id === pasta.id,
  }));
  if (sessao && (!sessao.vigente() || !items.some(i => i.open)))
    c.notes.push("O arquivo aberto mudou ou saiu da lista. Reabra com open_project.");
  return {
    server_version: VERSAO,
    items, total: items.length, returned: items.length,
    open: sessao?.file ?? null, open_folder_id: sessao?.pasta.id ?? null,
    folder: c.lidas.length === 1 ? c.lidas[0].label : null,
    ...(c.notes.length ? { notes: c.notes } : {}),
  };
}

function abreDaLista(c, args) {
  const mesmoNome = c.itens.filter(i => i.file === args?.file);
  if (mesmoNome.length > 1 && args.folder_id === undefined)
    return { error: "há projetos com esse nome em mais de uma pasta",
      hint: "Pergunte qual pasta usar e repita open_project com file e folder_id do mesmo item de list_projects." };
  const item = mesmoNome.find(i => args.folder_id === undefined || i.pasta.id === args.folder_id);
  if (!item) return { error: "projeto não encontrado nessa pasta",
    hint: "Repita list_projects e use file e folder_id do mesmo item, sem acrescentar caminhos." };
  return abreProjeto(item);
}

// O diagnóstico e a negociação MCP funcionam antes de ler o primeiro projeto.
if (!doctor && process.stdin.isTTY && !pastas) {
  recusaBoot = abreProjeto({ file: basename(alvo) });
  if (recusaBoot) {
    console.error("qualilab-mcp:", recusaBoot.error);
    if (process.stdin.isTTY) process.exit(1);
  }
} else if (!doctor && process.stdin.isTTY) {
  const c = catalogo(pastas);
  if (c.erro) console.error("qualilab-mcp:", c.erro.error);
  else abreUnico(c);
  if (c.erro && process.stdin.isTTY) process.exit(1);
}

// diferença 1: a lista anunciada não tem suggest_terms, e search_corpus leva a nota anexada
const STATUS = { name: "get_status", parameters: { type: "object", properties: {} },
  description: "Confere a instalação e a disponibilidade dos arquivos sem devolver nomes, caminhos ou conteúdo. Mostra versões, modo, pastas acessíveis e quantidade de arquivos. A presença de um arquivo não garante que o projeto seja válido ou permita o uso de IA." };
const TOOLS = [
  ...(pastas ? TOOLS_PASTA : []),                                       // diferenças 4 e 5
  ...QL_TOOLS
    .filter(t => t.name !== "suggest_terms")
    .map(t => t.name === "search_corpus" ? { ...t, description: t.description + NOTA_PORTA_B } : t),
];
TOOLS.push(STATUS);
const ANUNCIADOS = new Set(TOOLS.map(t => t.name));

/* ANOTAÇÕES (`annotations` do MCP) — a submissão ao diretório da Anthropic EXIGE title e os hints
 * de leitura/destruição em toda ferramenta, e o cliente usa os dois: o title é o que aparece no
 * diálogo de permissão (o nome cru "get_document_content" não diz nada a quem não programa), e o
 * readOnlyHint é o que deixa o cliente parar de perguntar a cada chamada num laço de leitura.
 *
 * TODAS são readOnly, e isto é o produto, não uma conveniência: nenhuma ferramenta escreve, o
 * arquivo é aberto só para leitura e o .qualilab não é alterado. `open_project` entra junto porque
 * o que ela troca é QUAL arquivo está carregado nesta sessão — nada no disco muda.
 * openWorldHint FALSO: não há rede nem acesso fora da pasta servida; o universo é fechado e é o
 * que o pesquisador escolheu. */
const TITULOS = {
  get_status: "Diagnóstico da instalação",
  list_vocabulary: "Vocabulário do texto mascarado",
  code_by_category: "Código por categoria",
  code_cooccurrence: "Sobreposição de códigos",
  verify_quotes: "Conferir citações",
  propose_codings: "Preparar propostas para revisão",
  intercoder_summary: "Revisão entre codificadores",
  audit_codebook: "Verificar o esquema de códigos",
  list_links: "Conexões registradas",
  activity_summary: "Resumo da atividade",
  list_projects: "Projetos na pasta",
  open_project: "Abrir projeto",
  get_project: "Retrato do projeto",
  list_documents: "Documentos do corpus",
  get_document_content: "Texto de um documento",
  search_corpus: "Buscar no corpus",
  list_codes: "Esquema de códigos",
  list_codings: "Trechos codificados",
  list_memos: "Memos do pesquisador",
};
// title fora E dentro de annotations de propósito: o campo de topo é da revisão nova do protocolo,
// e cliente de vintage anterior só lê o de dentro. Repetir custa nada; faltar deixa o nome cru.
function anotada(t) {
  const title = TITULOS[t.name];
  return {
    name: t.name, description: t.description, inputSchema: t.parameters,
    ...(title ? { title } : {}),
    annotations: { ...(title ? { title } : {}), readOnlyHint: true, destructiveHint: false,
                   idempotentHint: true, openWorldHint: false },
  };
}

/* O VOCABULÁRIO, numa constante só: ele vai no `instructions` do initialize E no corpo do prompt
 * de partida. Uma segunda cópia escrita à mão divergiria na próxima edição do index.html — o
 * QL_PREAMBLE é EXTRAÍDO de lá pelo gen_core, e texto copiado não acompanha a extração. */
const NOTA_VERSAO =
  `\n\nVERSÃO DO PLUGIN: este servidor é o QualiLab MCP v${VERSAO}. ` +
  "Ao listar projetos, abrir um projeto pela primeira vez na conversa ou relatar um erro de acesso, " +
  "informe discretamente a versão do plugin (campo server_version). Não repita nas respostas seguintes de análise.";
const VOCABULARIO = QL_PREAMBLE + (pastas ? NOTA_PASTA : "") + NOTA_VERSAO;

/* PROMPTS — o que a skill é para o plugin, o prompt é para a extensão. O .mcpb não tem mecanismo
 * de skills (é um pacote de SERVIDOR, não de instruções), e o chat do Claude Desktop é justamente
 * a superfície onde o pesquisador não-técnico chega sem saber o que pedir. Eles aparecem na
 * interface como pontos de partida, e cada um já carrega a ordem de entrada correta — o erro mais
 * comum do modelo aqui é analisar antes de chamar get_project.
 * SERVIDOS DE VERDADE (prompts/list e prompts/get), e não só declarados no manifesto: declarar sem
 * implementar deixa um botão que falha ao ser clicado. */
const INICIO = pastas
  ? "Chame list_projects. Se houver vários projetos, pergunte qual abrir indicando as pastas. " +
    "Use file e folder_id do mesmo item em open_project. Se falhar, pare. Depois chame get_project."
  : "Comece chamando get_project.";
const PROMPTS = [
  /* O DEGRAU ANTERIOR AOS OUTROS TRÊS, e vem primeiro na lista porque é onde se começa. Os outros
   * são TAREFAS: quem escolhe "mapear o esquema" já sabe o que quer. Faltava a porta de quem abre
   * o chat sem saber o que pedir e teria de acertar o primeiro prompt no chute — este abre o
   * projeto e DEVOLVE A BOLA com o que dá para pedir, em vez de sair analisando por conta.
   * O vocabulário viaja aqui além do `instructions` de propósito: nem todo cliente injeta as
   * instructions do servidor no contexto do modelo, e neste turno a chegada é garantida. */
  {
    name: "qualilab",
    title: "QualiLab — começar aqui",
    description: "Ponto de partida: ensina o vocabulário ao assistente, abre o projeto e lista o" +
      " que dá para pedir a partir dele.",
    arguments: [],
    texto: () =>
      // sem repetir o imperativo: o VOCABULARIO já abre mandando lê-lo antes de chamar ferramenta,
      // e duas ordens iguais em sequência leem como texto gerado, não como enquadramento
      "Vamos trabalhar com o meu projeto QualiLab. O que vem abaixo é o vocabulário desta" +
      " ferramenta, e o erro mais comum aqui é analisar antes de abrir o projeto.\n\n" +
      VOCABULARIO + "\n\n" +
      INICIO +
      "\n\nFeito isso, informe discretamente a versão do plugin (server_version) e me diga em três ou quatro linhas o que há aqui — quantos documentos," +
      " quantos códigos, quantos trechos, se existe gabarito e quanto do corpus está sob censura" +
      " — e então me ofereça, em lista curta, o que dá para pedir a partir deste projeto: mapear" +
      " o esquema de códigos, reunir as evidências de um código, buscar um termo no corpus, ler" +
      " um documento, levantar os memos. Não analise conteúdo ainda: espere eu escolher.",
  },
  {
    name: "explorar_projeto",
    title: "Explorar um projeto",
    description: "Abre um projeto e faz o retrato inicial: corpus, esquema de códigos e censura.",
    arguments: [],
    // o texto cita só as ferramentas que EXISTEM neste modo: em arquivo único não há
    // list_projects/open_project, e mandar chamar ferramenta inexistente gasta um turno e ensina
    // o modelo a duvidar da própria lista
    texto: () =>
      "Me dê o retrato inicial do projeto QualiLab. " + INICIO +
      " Depois informe discretamente a versão do plugin (server_version) e me diga, em texto corrido: quantos documentos há e de que tipo, como" +
      " está organizado o esquema de códigos, quais camadas e codificadores existem, e quanto do" +
      " corpus está sob censura. Não analise conteúdo ainda — quero saber com o que estou lidando.",
  },
  {
    name: "mapear_codebook",
    title: "Mapear o esquema de códigos",
    description: "Descreve a árvore de códigos com contagens, separando famílias de códigos folha.",
    arguments: [],
    texto: () =>
      INICIO + " Mapeie o esquema de códigos deste projeto com list_codes. Ao" +
      " apresentar, separe as FAMÍLIAS (códigos com filhos, que agrupam e não recebem trechos" +
      " diretamente) dos códigos folha, e para cada uma mostre os dois números de contagem" +
      " (diretos e com descendentes) explicando o que cada um significa. Diga de que camada vêm as" +
      " contagens. Ao final, aponte o que chama atenção: códigos muito usados, famílias vazias," +
      " ramos desbalanceados.",
  },
  {
    name: "evidencias_de_codigo",
    title: "Reunir evidências de um código",
    description: "Junta os trechos codificados com um código, com a fonte de cada um.",
    arguments: [
      { name: "codigo", description: "nome do código a investigar", required: true },
    ],
    texto: (a) =>
      `Reúna as evidências do código "${a.codigo || "(peça o nome ao pesquisador)"}" neste projeto.` +
      " " + INICIO + " Ache o código com list_codes e traga os trechos com list_codings. Para" +
      " cada trecho que citar, diga o documento, a camada e o codificador de onde veio, e cite" +
      " apenas texto que a ferramenta devolveu nesta conversa. Se precisar de contexto ao redor de" +
      " um trecho, leia a janela com get_document_content antes de interpretar. Ao final, resuma o" +
      " que os trechos têm em comum e o que os divide — dizendo quantos você leu de quantos existem.",
  },
  { name: "buscar_casos_negativos", title: "Buscar casos negativos", arguments: [],
    description: "Pergunte qual hipótese investigar. Use list_vocabulary e search_corpus para procurar contraexemplos, confira o contexto e use verify_quotes. Informe alcance e lacunas da busca. Não deduza o que há nas máscaras.", texto: () => INICIO + " Pergunte qual hipótese investigar. Use list_vocabulary e search_corpus para procurar contraexemplos, confira o contexto e use verify_quotes. Informe alcance e lacunas da busca. Não deduza o que há nas máscaras." },
  { name: "revisar_discordancias", title: "Preparar a reunião de revisão", arguments: [],
    description: "Use intercoder_summary e list_codings com review disagreed. Separe pendências, discordâncias e ausência de revisão. Cite documentos e intervalos, sem interpretar silêncio como acordo.", texto: () => INICIO + " Use intercoder_summary e list_codings com review disagreed. Separe pendências, discordâncias e ausência de revisão. Cite documentos e intervalos, sem interpretar silêncio como acordo." },
  { name: "auditar_codebook", title: "Revisar o esquema de códigos", arguments: [],
    description: "Use audit_codebook e list_codes para localizar definições ausentes, nomes repetidos e códigos sem uso. Confira exemplos antes de sugerir mudanças.", texto: () => INICIO + " Use audit_codebook e list_codes para localizar definições ausentes, nomes repetidos e códigos sem uso. Confira exemplos antes de sugerir mudanças." },
  { name: "comparar_grupos", title: "Comparar grupos do corpus", arguments: [],
    description: "Pergunte qual código, categoria e camada comparar. Use code_by_category, confira as células com list_codings e verifique as citações. Separe denominadores, trechos e aplicações e indique categorias de múltipla escolha.", texto: () => INICIO + " Pergunte qual código, categoria e camada comparar. Use code_by_category, confira as células com list_codings e verifique as citações. Separe denominadores, trechos e aplicações e indique categorias de múltipla escolha." },
];

async function executa(nome, args, signal) {
  // tool fora da lista anunciada (suggest_terms, alucinação): o erro tem de
  // listar as ferramentas DESTA porta — a porta A também tem suggest_terms
  if (!ANUNCIADOS.has(nome))
    return { error: `ferramenta desconhecida: ${nome}`,
             hint: `as disponíveis são ${TOOLS.map(t => t.name).join(", ")}` };
  if (nome === STATUS.name) return qlArgsError(STATUS, args) || status();
  if (!pastas && !sessao && !recusaBoot) recusaBoot = abreProjeto({ file: basename(alvo) });
  if (recusaBoot) return recusaBoot;
  const ferramenta = TOOLS_PASTA.find(t => t.name === nome);
  if (nome === "open_project") {
    escolhaExplicita = true;
    sessao = null;
  }
  if (ferramenta) {
    const recusa = qlArgsError(ferramenta, args);
    if (recusa) return recusa;
  }
  if (pastas && (ferramenta || !sessao)) {
    const c = catalogo(pastas);
    if (c.erro) return c.erro;
    if (nome === "open_project") {
      const erro = abreDaLista(c, args);
      if (erro) return erro;
      nome = "get_project"; args = {};
    } else {
      const erro = abreUnico(c);
      if (nome === "list_projects") {
        if (erro) c.notes.push(erro.error, erro.hint);
        return listaProjetos(c);
      }
      if (erro) return erro;
    }
  }
  if (!sessao)
    return { error: "nenhum projeto aberto",
             hint: "chame list_projects e depois open_project antes de qualquer outra ferramenta" };
  // Outra requisição pode trocar a sessão durante o await. A fonte acompanha o executor.
  const { corredor, file, pasta, vigente } = sessao;
  if (!vigente()) return desatualizado();
  let r;
  try {
    r = await corredor.run(nome, args || {}, signal);
    if (!vigente()) return desatualizado();
  } catch (e) { // nenhum tool lança por contrato; se lançar, vira DADO — o modelo precisa sair dele
    return { error: `falha ao executar ${nome}`,
             hint: "tente outros argumentos ou outra ferramenta; o projeto não foi alterado" };
  }
  if (nome === "get_project" && r && !r.error)
    r = { ...r, server_version: VERSAO, source: { file, ...(pasta ? { folder: pasta.label, folder_id: pasta.id } : {}),
      note: "Retrato da exportação. Se o arquivo mudar, a leitura será suspensa" +
        (pasta ? " até nova abertura com open_project." : " até reiniciar o servidor.") } };
  if (nome === "search_corpus" && r && r.error === "query vazia")
    r = { ...r, hint: HINT_QUERY_VAZIA_B };
  return r;
}

// ---------------------------------------------------------------------------------------------
// JSON-RPC 2.0 sobre stdio (mensagens delimitadas por \n — o transporte stdio do MCP).
// Feito à mão de propósito: são 4 métodos, e o test_client.py (SDK oficial de CLIENTE) é quem
// prova a conformidade. isError fica FALSO mesmo em {error,hint}: o envelope de erro é resposta
// que o modelo precisa LER para se corrigir (spec §3), não falha de transporte.
// ---------------------------------------------------------------------------------------------
function responde(id, result) {
  process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, result }) + "\n");
}
function respondeErro(id, code, message) {
  process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } }) + "\n");
}

const rl = !doctor && createInterface({ input: process.stdin, terminal: false });
// NOTHING a client sends may take the process down. The parse below filters what is not a request
// object; this catch covers the rest: a field the MODEL controls, such as {"toString":1} where a
// string was expected, threw while being interpolated inside executa, an unhandled rejection.
if (rl) rl.on("line", async (linha) => {
  let id;
  try { const m = JSON.parse(String(linha).trim() || "null"); id = m && typeof m === "object" ? m.id : undefined; } catch { /* not JSON: trataLinha ignores it */ }
  try { await trataLinha(linha); }
  catch (e) { if (id !== undefined) respondeErro(id, -32603, "erro interno ao tratar o pedido"); }
});
const ativos = new Map();
async function trataLinha(linha) {
  linha = linha.trim();
  if (!linha) return;
  let msg;
  try { msg = JSON.parse(linha); } catch { return; } // lixo no stdin: ignora, não derruba
  // Valid JSON that is not a request object ("null", a number, a batch array) used to throw in the
  // destructuring below: an unhandled rejection that took the whole server down.
  if (!msg || typeof msg !== "object" || Array.isArray(msg)) return;
  const { id, method, params } = msg;
  if (typeof method !== "string") return;            // resposta a request nosso (não fazemos nenhum)

  if (method === "initialize") {
    responde(id, {
      // ecoa a versão pedida: este servidor só usa o núcleo do protocolo (tools), estável em
      // todas as revisões; recusar versão nova quebraria clientes à toa
      protocolVersion: (params && params.protocolVersion) || "2025-06-18",
      capabilities: { tools: {}, prompts: {} },
      serverInfo: { name: "qualilab", title: "QualiLab — leitura do corpus", version: VERSAO },
      instructions: VOCABULARIO,
    });
  } else if (method === "notifications/cancelled") {
    ativos.get(params?.requestId)?.abort();
  } else if (method === "notifications/initialized" || method.startsWith("notifications/")) {
    // notificações não têm resposta
  } else if (method === "ping") {
    responde(id, {});
  } else if (method === "tools/list") {
    responde(id, { tools: TOOLS.map(anotada) });
  } else if (method === "tools/call") {
    const ac = new AbortController();
    ativos.set(id, ac);
    try {
      const saida = await executa(params?.name, params?.arguments, ac.signal);
      if (ac.signal.aborted) return;
      const resposta = saida && saida.error && !saida.server_version
        ? { ...saida, server_version: VERSAO } : saida;
      let text = JSON.stringify(resposta);
      if (!resposta.error && Number.isSafeInteger(budget) && budget > 0) {
        if (text.length > budget - consumed)
          text = JSON.stringify({ error: "Limite de caracteres da sessão", remaining: budget - consumed,
            server_version: VERSAO,
            hint: "Reduza limit ou length. Para renovar o orçamento, reinicie o servidor." });
        else consumed += text.length;
      }
      responde(id, { content: [{ type: "text", text }], isError: false });
    } finally { ativos.delete(id); }
  } else if (method === "prompts/list") {
    responde(id, { prompts: PROMPTS.map(p => ({
      name: p.name, title: p.title, description: p.description, arguments: p.arguments })) });
  } else if (method === "prompts/get") {
    const p = PROMPTS.find(x => x.name === (params && params.name));
    if (!p) {
      respondeErro(id, -32602, "prompt desconhecido: " + (params && params.name) +
        " — os desta extensão são " + PROMPTS.map(x => x.name).join(", "));
    } else {
      responde(id, { description: p.description, messages: [
        { role: "user", content: { type: "text", text: p.texto((params && params.arguments) || {}) } }] });
    }
  } else if (method === "resources/list" || method === "resources/templates/list") {
    // LISTA VAZIA, e não -32601: cliente real pergunta mesmo sem a capability anunciada. O app do
    // ChatGPT chama resources/list logo após o initialize e registra o erro
    // (`Failed to list resources ... Mcp error: -32601`); responder o erro correto pelo protocolo
    // custava um servidor considerado problemático por um cliente que só queria saber que não há
    // nada. Resources continua vazio de verdade — não servimos nenhum, e anunciar que sim seria
    // pior. Prompts saiu daqui em 1.5.1: agora são servidos, e a capability é anunciada.
    responde(id, method === "resources/list" ? { resources: [] } : { resourceTemplates: [] });
  } else if (id !== undefined) {
    respondeErro(id, -32601, "método não suportado: " + method);
  }
}
// Ao fechar stdin, deixe o Node escoar as respostas pendentes em stdout.
