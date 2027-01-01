// What the PERSON reads or says through the server: the titles of the tools (permission dialogs) and the starting points
// (prompts). Everything the MODEL reads is in English (main.mjs, ql-core.gen.mjs).
//
// These two follow the language of the computer, and not the English of the rest, for the same reason: a starting point goes
// into the conversation as the person's own message, and the opening tells the model to find the language in that message. A
// starting point in English would have a Brazilian researcher asked, every time, whether to go on in English.
// The names are the contract (slash commands already installed on other people's machines) and stay in Portuguese.
const pedida = process.env.QUALILAB_LANG;
const local = /^[a-z]{2}/i.test(pedida || "") ? pedida : Intl.DateTimeFormat().resolvedOptions().locale;
export const LINGUA = /^pt/i.test(local) ? "pt" : /^es/i.test(local) ? "es" : "en";
const say = (pt, en, es) => LINGUA === "pt" ? pt : LINGUA === "es" ? es : en;

export const TITULO_SERVIDOR = say("QualiLab — leitura do corpus", "QualiLab: reading the corpus", "QualiLab: lectura del corpus");

export const TITULOS = {
  get_status: say("Diagnóstico da instalação", "Installation check", "Diagnóstico de la instalación"),
  get_instructions: say("Instruções dadas ao assistente", "Instructions given to the assistant", "Instrucciones dadas al asistente"),
  list_vocabulary: say("Vocabulário do texto mascarado", "Vocabulary of the masked text", "Vocabulario del texto enmascarado"),
  code_by_category: say("Código por categoria", "Code by attribute", "Código por categoría"),
  code_cooccurrence: say("Sobreposição de códigos", "Overlap of codes", "Superposición de códigos"),
  verify_quotes: say("Conferir citações", "Check quotations", "Verificar citas"),
  propose_codings: say("Preparar propostas para revisão", "Prepare proposals for review", "Preparar propuestas para revisión"),
  intercoder_summary: say("Revisão entre codificadores", "Review between coders", "Revisión entre codificadores"),
  audit_codebook: say("Verificar o esquema de códigos", "Check the code scheme", "Verificar el esquema de códigos"),
  list_links: say("Conexões registradas", "Recorded connections", "Conexiones registradas"),
  activity_summary: say("Resumo da atividade", "Activity summary", "Resumen de la actividad"),
  list_projects: say("Projetos na pasta", "Projects in the folder", "Proyectos en la carpeta"),
  open_project: say("Abrir projeto", "Open project", "Abrir proyecto"),
  get_project: say("Retrato do projeto", "Project snapshot", "Retrato del proyecto"),
  list_documents: say("Documentos do corpus", "Documents of the corpus", "Documentos del corpus"),
  get_document_content: say("Texto de um documento", "Text of a document", "Texto de un documento"),
  search_corpus: say("Buscar no corpus", "Search the corpus", "Buscar en el corpus"),
  list_codes: say("Esquema de códigos", "Code scheme", "Esquema de códigos"),
  list_codings: say("Trechos codificados", "Coded passages", "Fragmentos codificados"),
  list_memos: say("Memos do pesquisador", "Researcher's memos", "Memos del investigador"),
};

/* PROMPTS — o que a skill é para o plugin, o prompt é para a extensão. O .mcpb não tem mecanismo
 * de skills (é um pacote de SERVIDOR, não de instruções), e o chat do Claude Desktop é justamente
 * a superfície onde o pesquisador não-técnico chega sem saber o que pedir. Eles aparecem na
 * interface como pontos de partida, e cada um já carrega a ordem de entrada correta — o erro mais
 * comum do modelo aqui é analisar antes de chamar get_project.
 * SERVIDOS DE VERDADE (prompts/list e prompts/get), e não só declarados no manifesto: declarar sem
 * implementar deixa um botão que falha ao ser clicado.
 * O texto cita só as ferramentas que EXISTEM no modo (`pastas`): em arquivo único não há
 * list_projects/open_project, e mandar chamar ferramenta inexistente gasta um turno e ensina o modelo a
 * duvidar da própria lista. `instrucoes` é o mesmo texto do `instructions` do initialize. */
export function pontosDePartida({ pastas, instrucoes }) {
  const inicio = pastas
    ? say("Chame list_projects. Se houver vários projetos, pergunte qual abrir indicando as pastas. " +
        "Use file e folder_id do mesmo item em open_project. Se falhar, pare. Depois chame get_project.",
        "Call list_projects. If there are several projects, ask which one to open, naming the folders. " +
        "Use file and folder_id from the same item in open_project. If it fails, stop. Then call get_project.",
        "Llama a list_projects. Si hay varios proyectos, pregunta cuál abrir indicando las carpetas. " +
        "Usa file y folder_id del mismo ítem en open_project. Si falla, detente. Después llama a get_project.")
    : say("Comece chamando get_project.", "Start by calling get_project.", "Empieza llamando a get_project.");
  // the last four have one text for the menu and for the conversation
  const curto = (name, title, corpo) => ({ name, title, arguments: [], description: corpo, texto: () => inicio + " " + corpo });
  return [
    /* O DEGRAU ANTERIOR AOS OUTROS, e vem primeiro na lista porque é onde se começa. Os outros
     * são TAREFAS: quem escolhe "mapear o esquema" já sabe o que quer. Faltava a porta de quem abre
     * o chat sem saber o que pedir e teria de acertar o primeiro prompt no chute — este abre o
     * projeto e DEVOLVE A BOLA com o que dá para pedir, em vez de sair analisando por conta.
     * As instruções viajam aqui além do `instructions` de propósito: nem todo cliente as põe no
     * contexto do modelo, e neste turno a chegada é garantida. E a pessoa as lê: é mensagem dela. */
    {
      name: "qualilab",
      title: say("QualiLab — começar aqui", "QualiLab: start here", "QualiLab: empezar aquí"),
      description: say("Ponto de partida: mostra e envia as instruções ao assistente, abre o projeto e lista o que dá para pedir a partir dele.",
        "Starting point: shows and sends the instructions to the assistant, opens the project and lists what can be asked of it.",
        "Punto de partida: muestra y envía las instrucciones al asistente, abre el proyecto y lista lo que se puede pedir a partir de él."),
      arguments: [],
      texto: () =>
        say("Vamos trabalhar com o meu projeto QualiLab. Abaixo estão as instruções desta ferramenta, em inglês, na" +
          " íntegra; o erro mais comum aqui é analisar antes de abrir o projeto.",
          "Let's work on my QualiLab project. Below are the instructions of this tool, in full; the most common" +
          " mistake here is to analyze before opening the project.",
          "Vamos a trabajar con mi proyecto QualiLab. Abajo están las instrucciones de esta herramienta, en inglés y" +
          " completas; el error más común aquí es analizar antes de abrir el proyecto.") +
        "\n\n---\n" + instrucoes + "\n---\n\n" + inicio + "\n\n" +
        say("Feito isso, informe discretamente a versão do plugin (server_version) e me diga em três ou quatro linhas o que há aqui — quantos documentos," +
          " quantos códigos, quantos trechos, se existe gabarito e quanto do corpus está sob censura" +
          " — e então me ofereça, em lista curta, o que dá para pedir a partir deste projeto: mapear" +
          " o esquema de códigos, reunir as evidências de um código, buscar um termo no corpus, ler" +
          " um documento, levantar os memos. Não analise conteúdo ainda: espere eu escolher.",
          "Once that is done, discreetly state the version of the plugin (server_version) and tell me in three or four lines what is here: how many documents," +
          " codes and passages, whether there is a reference layer and how much of the corpus is redacted. Then offer me, in a short list," +
          " what can be asked of this project: map the code scheme, gather the evidence for a code, search for a term in the corpus, read" +
          " a document, go through the memos. Do not analyze content yet: wait for me to choose.",
          "Hecho eso, informa discretamente la versión del plugin (server_version) y dime en tres o cuatro líneas qué hay aquí: cuántos documentos," +
          " códigos y fragmentos, si existe la capa de referencia y cuánto del corpus está bajo censura. Después ofréceme, en una lista corta," +
          " lo que se puede pedir a partir de este proyecto: mapear el esquema de códigos, reunir las evidencias de un código, buscar un término en el corpus, leer" +
          " un documento, revisar los memos. No analices contenido todavía: espera a que yo elija."),
    },
    {
      name: "explorar_projeto",
      title: say("Explorar um projeto", "Explore a project", "Explorar un proyecto"),
      description: say("Abre um projeto e faz o retrato inicial: corpus, esquema de códigos e censura.",
        "Opens a project and gives the initial picture: corpus, code scheme and redaction.",
        "Abre un proyecto y hace el retrato inicial: corpus, esquema de códigos y censura."),
      arguments: [],
      texto: () => say(
        "Me dê o retrato inicial do projeto QualiLab. " + inicio +
        " Depois informe discretamente a versão do plugin (server_version) e me diga, em texto corrido: quantos documentos há e de que tipo, como" +
        " está organizado o esquema de códigos, quais camadas e codificadores existem, e quanto do" +
        " corpus está sob censura. Não analise conteúdo ainda — quero saber com o que estou lidando.",
        "Give me the initial picture of the QualiLab project. " + inicio +
        " Then discreetly state the version of the plugin (server_version) and tell me, in running text: how many documents there are and of what kind, how" +
        " the code scheme is organized, which layers and coders exist, and how much of the corpus is redacted. Do not analyze content yet: I want to know what I am dealing with.",
        "Dame el retrato inicial del proyecto QualiLab. " + inicio +
        " Después informa discretamente la versión del plugin (server_version) y dime, en texto corrido: cuántos documentos hay y de qué tipo, cómo" +
        " está organizado el esquema de códigos, qué capas y codificadores existen, y cuánto del corpus está bajo censura. No analices contenido todavía: quiero saber con qué estoy tratando."),
    },
    {
      name: "mapear_codebook",
      title: say("Mapear o esquema de códigos", "Map the code scheme", "Mapear el esquema de códigos"),
      description: say("Descreve a árvore de códigos com contagens, separando famílias de códigos folha.",
        "Describes the code tree with counts, separating families from leaf codes.",
        "Describe el árbol de códigos con conteos, separando familias de códigos hoja."),
      arguments: [],
      texto: () => inicio + say(
        " Mapeie o esquema de códigos deste projeto com list_codes. Ao" +
        " apresentar, separe as FAMÍLIAS (códigos com filhos, que agrupam e não recebem trechos" +
        " diretamente) dos códigos folha, e para cada uma mostre os dois números de contagem" +
        " (diretos e com descendentes) explicando o que cada um significa. Diga de que camada vêm as" +
        " contagens. Ao final, aponte o que chama atenção: códigos muito usados, famílias vazias," +
        " ramos desbalanceados.",
        " Map the code scheme of this project with list_codes. When you present it, separate the FAMILIES (codes with children, which group and do not receive passages" +
        " directly) from the leaf codes, and for each one show the two counts (direct and with descendants), explaining what each means. Say which layer the" +
        " counts come from. At the end, point out what stands out: heavily used codes, empty families, unbalanced branches.",
        " Mapea el esquema de códigos de este proyecto con list_codes. Al presentarlo, separa las FAMILIAS (códigos con hijos, que agrupan y no reciben fragmentos" +
        " directamente) de los códigos hoja, y para cada una muestra los dos conteos (directos y con descendientes) explicando qué significa cada uno. Di de qué capa vienen los" +
        " conteos. Al final, señala lo que llama la atención: códigos muy usados, familias vacías, ramas desbalanceadas."),
    },
    {
      name: "evidencias_de_codigo",
      title: say("Reunir evidências de um código", "Gather the evidence for a code", "Reunir evidencias de un código"),
      description: say("Junta os trechos codificados com um código, com a fonte de cada um.",
        "Gathers the passages coded with a code, with the source of each one.",
        "Reúne los fragmentos codificados con un código, con la fuente de cada uno."),
      arguments: [{ name: "codigo", description: say("nome do código a investigar", "name of the code to investigate", "nombre del código por investigar"), required: true }],
      texto: a => say(
        `Reúna as evidências do código "${a.codigo || "(peça o nome ao pesquisador)"}" neste projeto.` +
        " " + inicio + " Ache o código com list_codes e traga os trechos com list_codings. Para" +
        " cada trecho que citar, diga o documento, a camada e o codificador de onde veio, e cite" +
        " apenas texto que a ferramenta devolveu nesta conversa. Se precisar de contexto ao redor de" +
        " um trecho, leia a janela com get_document_content antes de interpretar. Ao final, resuma o" +
        " que os trechos têm em comum e o que os divide — dizendo quantos você leu de quantos existem.",
        `Gather the evidence for the code "${a.codigo || "(ask the researcher for the name)"}" in this project.` +
        " " + inicio + " Find the code with list_codes and bring the passages with list_codings. For each passage you quote, say which document, layer and coder it came from, and quote" +
        " only text that the tool returned in this conversation. If you need the context around a passage, read the window with get_document_content before interpreting. At the end, summarize" +
        " what the passages have in common and what divides them, saying how many you read out of how many exist.",
        `Reúne las evidencias del código "${a.codigo || "(pide el nombre al investigador)"}" en este proyecto.` +
        " " + inicio + " Encuentra el código con list_codes y trae los fragmentos con list_codings. Para cada fragmento que cites, di el documento, la capa y el codificador de donde vino, y cita" +
        " solo texto que la herramienta devolvió en esta conversación. Si necesitas contexto alrededor de un fragmento, lee la ventana con get_document_content antes de interpretar. Al final, resume" +
        " qué tienen en común los fragmentos y qué los divide, diciendo cuántos leíste de cuántos existen."),
    },
    curto("buscar_casos_negativos", say("Buscar casos negativos", "Look for negative cases", "Buscar casos negativos"), say(
      "Pergunte qual hipótese investigar. Use list_vocabulary e search_corpus para procurar contraexemplos, confira o contexto e use verify_quotes. Informe alcance e lacunas da busca. Não deduza o que há nas máscaras.",
      "Ask which hypothesis to investigate. Use list_vocabulary and search_corpus to look for counterexamples, check the context and use verify_quotes. State the reach and the gaps of the search. Do not deduce what is under the masks.",
      "Pregunta qué hipótesis investigar. Usa list_vocabulary y search_corpus para buscar contraejemplos, verifica el contexto y usa verify_quotes. Informa el alcance y las lagunas de la búsqueda. No deduzcas lo que hay bajo las máscaras.")),
    curto("revisar_discordancias", say("Preparar a reunião de revisão", "Prepare the review meeting", "Preparar la reunión de revisión"), say(
      "Use intercoder_summary e list_codings com review disagreed. Separe pendências, discordâncias e ausência de revisão. Cite documentos e intervalos, sem interpretar silêncio como acordo.",
      "Use intercoder_summary and list_codings with review disagreed. Separate pending items, disagreements and absence of review. Cite documents and ranges, without reading silence as agreement.",
      "Usa intercoder_summary y list_codings con review disagreed. Separa pendientes, discrepancias y ausencia de revisión. Cita documentos e intervalos, sin interpretar el silencio como acuerdo.")),
    curto("auditar_codebook", say("Revisar o esquema de códigos", "Review the code scheme", "Revisar el esquema de códigos"), say(
      "Use audit_codebook e list_codes para localizar definições ausentes, nomes repetidos e códigos sem uso. Confira exemplos antes de sugerir mudanças.",
      "Use audit_codebook and list_codes to find missing definitions, repeated names and unused codes. Check examples before suggesting changes.",
      "Usa audit_codebook y list_codes para localizar definiciones ausentes, nombres repetidos y códigos sin uso. Verifica ejemplos antes de sugerir cambios.")),
    curto("comparar_grupos", say("Comparar grupos do corpus", "Compare groups of the corpus", "Comparar grupos del corpus"), say(
      "Pergunte qual código, categoria e camada comparar. Use code_by_category, confira as células com list_codings e verifique as citações. Separe denominadores, trechos e aplicações e indique categorias de múltipla escolha.",
      "Ask which code, attribute and layer to compare. Use code_by_category, check the cells with list_codings and verify the quotations. Separate denominators, passages and applications and point out multiple-choice attributes.",
      "Pregunta qué código, categoría y capa comparar. Usa code_by_category, verifica las celdas con list_codings y comprueba las citas. Separa denominadores, fragmentos y aplicaciones e indica las categorías de opción múltiple.")),
  ];
}
