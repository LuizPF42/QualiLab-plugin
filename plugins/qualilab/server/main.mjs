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
import { qlPreamble, qlTools, qlToolLang, makeQlToolRunner, unpackPdfIndex, qlArgsError, redactionSubtreeIds, badProjectId } from "./ql-core.gen.mjs";
import { catalogo, pastasPadrao } from "./pastas.mjs";
import { TITULOS, TITULO_SERVIDOR, pontosDePartida } from "./textos.mjs";

const VERSAO = "2.1.1";

/* A LÍNGUA (2.1.0). Tudo o que o MODELO lê aqui está em inglês, uma versão só: ferramentas, recusas, avisos e
 * instruções. O servidor sobe antes da conversa e o protocolo não diz a língua da pessoa, então quem a descobre é o
 * modelo, na primeira mensagem, e a confirma (ABERTURA, abaixo). O que a PESSOA lê ou diz está em textos.mjs. */
qlToolLang("en");
const QL_TOOLS = qlTools();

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
  " ON THIS SERVER the tool suggest_terms does not exist (the semantic index is a cache of the" +
  " browser). Use list_vocabulary on the masked text and confirm the terms with search_corpus.";
const HINT_QUERY_VAZIA_B =
  "pass the term to look for; if you do not know which terms the corpus uses, use list_vocabulary and list_codes first";

// Ferramentas de sessão exclusivas do servidor. A descoberta automática e a pasta
// explícita usam o mesmo contrato. O modelo só pode escolher um par do catálogo.
const NOTA_PASTA =
  "\n\nON THIS SERVER there may be several projects. First call list_projects. Show the projects" +
  " by folder and, if there is more than one, ask which one to open. Use file and folder_id of the item" +
  " in open_project and only then call get_project. Say so when you change projects. Never mix the sources.";
/* HOW TO BEGIN GOES WHERE THE MODEL ALWAYS READS (2.1.1). Seen by the author on 01/jan/2027: the application received the `instructions` of the
 * protocol and did not pass them on, so the assistant neither asked about the language nor knew the rules of conduct. The answer of a tool does
 * reach every model. It goes in every list and every get_project, because one process may serve several conversations, and "the first call" is not
 * something this server can know; hence "if you have not" and "skip what is settled". */
const COMECO =
  "Before your first reply in this conversation: (1) if you have not received this server's instructions (some apps do not deliver them)," +
  " call get_instructions now and follow its text yourself, without showing it; (2) write in the language of the researcher's first message, name that language" +
  " and ask whether to continue in it, unless they have already said which one they want; (3) in the same reply, say in one sentence that this server gave you" +
  " instructions that can be read in full. Skip whatever is already settled in this conversation.";
const TOOLS_PASTA = [
  { name: "list_projects",
    description: "Lists the available projects by folder. Each item brings file, folder, folder_id and open." +
      " Call it before opening. Follow its start_here field before your first reply. If there are warnings in notes, tell the researcher.",
    parameters: { type: "object", properties: {} } },
  { name: "open_project",
    description: "Opens a project from the list and returns the snapshot of get_project. Use file and folder_id" +
      " from the same item. If names repeat, ask the researcher which folder to use.",
    parameters: { type: "object", required: ["file"], properties: {
      file: { type: "string", description: "exact name returned by list_projects" },
      folder_id: { type: "string", description: "identifier from list_projects, required for repeated names" },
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
  return [{ dir, id: "custom", label: "Configured folder" }];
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
    warnings: c ? c.notes.length + c.itens.length - count : 0, ...(!ok ? { hint: "Check the folder, the .qualilab extension and the read permission." } : {}) };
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
const RECUSA_HINT = "the researcher turned off the AI features in this project, and the file carries that" +
  " decision. Do not work around it: tell the researcher. If the decision has changed, the AI features are turned on in the AI badge, at" +
  " the top of the QualiLab screen (up to version 1.4, in Project), and the .qualilab is exported again.";
const recusaSemIa = nomeArq => ({ error: `the project ${nomeArq} declares that it does not use AI`, hint: RECUSA_HINT });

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
const desatualizado = () => ({ error: "File changed or unavailable. Reading suspended.",
  hint: pastas ? "Use list_projects and open_project again." : "Restart the server to open the current version." });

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
      error: "could not open " + file,
      hint: e.code === "EACCES" || e.code === "EPERM"
        ? "Check the read permission of the app."
        : "Check that the file exists and is intact. In QualiLab, use export ▾ → .qualilab" +
          (pastas ? " and repeat open_project." : " and restart the app."),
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
    c.notes.push("The open file changed or left the list. Reopen it with open_project.");
  return {
    start_here: COMECO, server_version: VERSAO,
    items, total: items.length, returned: items.length,
    open: sessao?.file ?? null, open_folder_id: sessao?.pasta.id ?? null,
    folder: c.lidas.length === 1 ? c.lidas[0].label : null,
    ...(c.notes.length ? { notes: c.notes } : {}),
  };
}

function abreDaLista(c, args) {
  const mesmoNome = c.itens.filter(i => i.file === args?.file);
  if (mesmoNome.length > 1 && args.folder_id === undefined)
    return { error: "there are projects with that name in more than one folder",
      hint: "Ask which folder to use and repeat open_project with file and folder_id from the same item of list_projects." };
  const item = mesmoNome.find(i => args.folder_id === undefined || i.pasta.id === args.folder_id);
  if (!item) return { error: "project not found in that folder",
    hint: "Repeat list_projects and use file and folder_id from the same item, without adding paths." };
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
  description: "Checks the installation and the availability of the files without returning names, paths or content. It shows versions, mode, accessible folders and number of files. The presence of a file does not guarantee that the project is valid or allows the use of AI." };
/* O QUE A PESSOA PEDE PARA LER (2.1.0). O `instructions` do protocolo vai ao modelo e nenhum cliente o mostra, e pedir ao
 * modelo que o copie de memória dá paráfrase. Aqui o texto sai da MESMA constante que foi enviada, e o cliente mostra o
 * retorno da ferramenta: a pessoa o confere sem depender do modelo. Responde sem projeto aberto e com projeto recusado. */
const INSTRUCOES = { name: "get_instructions", parameters: { type: "object", properties: {} },
  description: "Returns, word for word, the instructions this server gave you at the start of the conversation. Call it in two cases: for yourself, before your first reply, if you did not receive them (follow the text, do not show it); and when the researcher wants to read them (show the text field whole, without summarizing, correcting or translating it; offer a translation separately if they ask). It needs no open project and reads no research material." };
const TOOLS = [
  ...(pastas ? TOOLS_PASTA : []),                                       // diferenças 4 e 5
  ...QL_TOOLS
    .filter(t => t.name !== "suggest_terms")
    .map(t => t.name === "search_corpus" ? { ...t, description: t.description + NOTA_PORTA_B } : t),
];
TOOLS.push(STATUS, INSTRUCOES);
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

/* A ABERTURA (2.1.0, pedida pelo autor): a língua se descobre pela primeira mensagem e se confirma, e a pessoa fica sabendo
 * que há instruções e que pode lê-las. Vem logo depois da primeira frase porque há cliente que corta o `instructions` em
 * poucos milhares de caracteres, e o que estiver no fim não chega. Na pasta, a pergunta da língua sai junto com a do
 * projeto: duas perguntas em dois turnos era o preço de confirmar. */
const ABERTURA = `

Opening, before any analysis:
- Identify the language of the researcher's first message and write your first reply in it. In that reply, name the language and ask whether to continue in it; wait for the answer before going on. If the person has already said which language they want, use it and do not ask.
- In the same reply, say in one sentence that this server gave you a set of instructions and that the person can read them in full. If they want to, call get_instructions and show the text field whole, word for word, neither summarized nor translated.${pastas ? `
- Before that reply, call only list_projects (and get_instructions, if this text did not reach you at the start), so that the question about the language comes together with the question about which project to open.` : `
- Before that reply, call no tool.`}`;

/* AS INSTRUÇÕES, numa constante só: elas vão no `instructions` do initialize, no corpo do prompt de partida E no retorno
 * de get_instructions. Uma segunda cópia escrita à mão divergiria na próxima edição — o vocabulário e a conduta são
 * EXTRAÍDOS da fonte do app pelo gen_core (qlPreamble), e texto copiado não acompanha a extração. */
const NOTA_VERSAO =
  `\n\nPLUGIN VERSION: this server is QualiLab MCP v${VERSAO}. ` +
  "When you list projects, open a project for the first time in the conversation or report an access error, " +
  "discreetly state the version of the plugin (server_version field). Do not repeat it in the analysis replies that follow.";
const VOCABULARIO = qlPreamble("en", ABERTURA) + (pastas ? NOTA_PASTA : "") + NOTA_VERSAO;

const PROMPTS = pontosDePartida({ pastas: !!pastas, instrucoes: VOCABULARIO });

async function executa(nome, args, signal) {
  // tool fora da lista anunciada (suggest_terms, alucinação): o erro tem de
  // listar as ferramentas DESTA porta — a porta A também tem suggest_terms
  if (!ANUNCIADOS.has(nome))
    return { error: `unknown tool: ${nome}`,
             hint: `the available ones are ${TOOLS.map(t => t.name).join(", ")}` };
  if (nome === STATUS.name) return qlArgsError(STATUS, args) || status();
  if (nome === INSTRUCOES.name) return qlArgsError(INSTRUCOES, args) || { server_version: VERSAO, text: VOCABULARIO,
    note: "This is everything this server tells the assistant at the start. The app the assistant runs in may add instructions of its own, which this server does not see." };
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
    return { error: "no project open",
             hint: "call list_projects and then open_project before any other tool" };
  // Outra requisição pode trocar a sessão durante o await. A fonte acompanha o executor.
  const { corredor, file, pasta, vigente } = sessao;
  if (!vigente()) return desatualizado();
  let r;
  try {
    r = await corredor.run(nome, args || {}, signal);
    if (!vigente()) return desatualizado();
  } catch (e) { // nenhum tool lança por contrato; se lançar, vira DADO — o modelo precisa sair dele
    return { error: `failed to run ${nome}`,
             hint: "try other arguments or another tool; the project was not changed" };
  }
  if (nome === "get_project" && r && !r.error)
    r = { start_here: COMECO, ...r, server_version: VERSAO, source: { file, ...(pasta ? { folder: pasta.label, folder_id: pasta.id } : {}),
      note: "Snapshot of the export. If the file changes, reading will be suspended" +
        (pasta ? " until it is opened again with open_project." : " until the server is restarted.") } };
  if (nome === "search_corpus" && r && r.error === "empty query")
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
  catch (e) { if (id !== undefined) respondeErro(id, -32603, "internal error while handling the request"); }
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
      serverInfo: { name: "qualilab", title: TITULO_SERVIDOR, version: VERSAO },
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
          text = JSON.stringify({ error: "Character limit of the session", remaining: budget - consumed,
            server_version: VERSAO,
            hint: "Reduce limit or length. To renew the budget, restart the server." });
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
      respondeErro(id, -32602, "unknown prompt: " + (params && params.name) +
        "; the ones of this extension are " + PROMPTS.map(x => x.name).join(", "));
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
    respondeErro(id, -32601, "method not supported: " + method);
  }
}
// Ao fechar stdin, deixe o Node escoar as respostas pendentes em stdout.
