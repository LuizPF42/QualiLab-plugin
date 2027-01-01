<p align="center"><a href="README.md">Português</a> · <b>English</b> · <a href="README.es.md">Español</a></p>

<p align="center">
  <a href="https://qualilab.app"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/logo-escuro.svg">
    <img src="images/logo-claro.svg" alt="QualiLab QDA" width="300">
  </picture></a><br>
  <b>in your assistant</b><br>
  <sub>Claude · ChatGPT · Gemini</sub>
</p>

With this plugin, the AI assistant you already use can consult a [QualiLab](https://github.com/LuizPF42/QualiLab) project: it reads the documents, codes, coded passages and memos, and can check every quotation against the text. It is free, needs no API key and is **read-only**: nothing in the project is changed.

<p align="center">
  <a href="#install"><b>Install</b></a> &nbsp; · &nbsp; <a href="#try-it-with-an-example"><b>Try it</b></a> &nbsp; · &nbsp; <a href="#use-your-own-project"><b>Use your own project</b></a> &nbsp; · &nbsp; <a href="#before-you-use-sensitive-data"><b>Privacy</b></a>
</p>

<p align="center">
  <img src="images/exemplo-en.png" alt="The same project open in QualiLab, with a name under the redaction, and read in Gemini, ChatGPT and Claude: all three transcribe the text and list the codes, and the name arrives covered by a bar." width="830"><br>
  <sub>One request and one answer, each third taken from a screenshot of one assistant (the project is in Portuguese). <b><ins>In all three, the redacted name arrives covered.</ins></b></sub>
</p>

| You ask | The assistant answers with |
| --- | --- |
| “What words do people use to talk about access?” | Words from your own corpus and the passages where they appear. |
| “Compare this theme across regions.” | How many documents and passages there are in each group. |
| “Which themes overlap?” | The codes applied to the same passages and the links your team recorded. |
| “Which cases contradict this interpretation?” | Passages that put it to the test, each with its document. |
| “What should we discuss at the meeting?” | Disagreements between coders, codes without a definition and what still needs review. |
| “Check the quotations in this paragraph.” | Whether each one is in the text and in the document you named. |
| “Suggest codings for me to review.” | A list you accept or reject, item by item, inside QualiLab. |

## Install

Pick the assistant you use. The tools are the same, and none of the three routes needs another program.

<a id="claude-mcpb"></a>

### Claude, desktop app

1. Download [**qualilab.mcpb**](https://github.com/LuizPF42/QualiLab-plugin/releases/latest/download/qualilab.mcpb).
2. In Claude, open **Settings → Desktop app**. Under **Extensions**, open **Advanced settings**.
3. Click **Install extension** and choose the file.
4. When the app asks for the project folder, leave it blank.

The extension does not update itself: when a new version comes out, install the new file over the old one.

<a id="chatgpt-codex"></a>

### ChatGPT, desktop app

1. Turn on developer mode in **Settings**, open **Plugins** and add a plugin marketplace.
2. Use `LuizPF42/QualiLab-plugin` as the source and `main` as the Git reference. Leave sparse paths empty.
3. Install the `qualilab` plugin and restart the app.
4. Start a chat with local execution.

> [!IMPORTANT]
> **Sol 6.2 Instant in ChatGPT.** In testing with QualiLab, this mode did not call the plugin’s skill or MCP tools. To consult a project, leave Instant and try a reasoning mode, such as Medium, in a chat with local execution.

<a id="antigravity"></a>

### Gemini, in Google Antigravity

Tell the agent:

```
https://github.com/LuizPF42/QualiLab-plugin install the plug-in
```

If the plugin does not show up, restart Antigravity.

<details>
<summary><b>Other routes:</b> terminal (Codex, Claude Code, Gemini CLI) and automatic updates in Claude</summary>

<br>

For Codex, Claude Code and Claude through the marketplace, install [Node.js](https://nodejs.org) first (LTS version, free).

<a id="codex"></a>**Codex in the terminal**

```
codex plugin marketplace add https://github.com/LuizPF42/QualiLab-plugin
codex plugin add qualilab@qualilab
```

<a id="claude-code"></a>**Claude Code in the terminal**

```
/plugin marketplace add LuizPF42/QualiLab-plugin
/plugin install qualilab@qualilab
```

<a id="gemini-cli"></a>**Gemini CLI** (no separate Node.js needed)

```
gemini extensions install https://github.com/LuizPF42/QualiLab-plugin
```

<a id="claude-marketplace"></a>**Claude on the desktop, with automatic updates.** Under **Plugins** in Settings, add the marketplace `LuizPF42/QualiLab-plugin`, sync it and install `qualilab`. Use this route or the extension, never both: with both, the assistant sees every tool twice.

**Antigravity, by hand.** Copy the `plugins/qualilab` folder to `~/.gemini/config/plugins/qualilab`.

**Gemini in the browser (gemini.google.com) does not work.** It only accepts servers with an internet address, and this plugin runs on your computer precisely so that the project does not have to leave it.

</details>

## Try it with an example

1. Create a **QualiLab** folder inside **Documents**.
2. Open the example project [Apresentacao.qualilab](Apresentacao.qualilab) (it is in Portuguese), click the download button and save the file in that folder.
3. In a new chat, ask: “In QualiLab, open the project Apresentação. Answer only with the full transcription and the list of codes, with no headings or tables.”

Before analyzing, the assistant usually asks whether to continue in your language and tells you that you can read the instructions it received. To read them at any time, ask: “Use get_instructions and show the full text.”

The right answer is the one in the picture at the top of this page: the text, with the name at the end **covered by █**, and **three codes**. If “Fulana de Tal” shows up, the assistant read the file without going through the plugin.

## Use your own project

Save your project in the same folder, **Documents/QualiLab**. There are two ways:

| | Analysis copy | Complete project |
| --- | --- | --- |
| **Where to find it in QualiLab** | **Analyze ▸ Explore with AI ▸ Use in my assistant** | **export ▾ ▸ .qualilab (complete project, native)** |
| **What it takes** | The text already redacted, the codes and the codings. Titles and authors are replaced. | Everything, including the original text of what you redacted. |
| **What it leaves out** | Attributes, memos, links, history and PDFs. | — |
| **When to use it** | When in doubt, start here. | To compare groups by attribute or to analyze memos. |

> [!NOTE]
The assistant sees the project as it was when you saved it. If you changed something, save it again and ask it to reopen the project.

## Before you use sensitive data

- **What the assistant consults goes to its company** (Anthropic, OpenAI or Google), under the terms of your account. QualiLab receives nothing.
- **Redacted passages arrive covered by █.** This holds for the tools in this plugin. Without it, an assistant that opens the files on your computer reads the complete project and shows the redacted names. So, for sensitive material, use the analysis copy and keep the original in another folder.
- **The copy can still identify people,** through what remains in the text. Check the preview before saving.
- **A project with AI turned off does not open.** The plugin respects that choice.
- **Check whether your Documents folder syncs** with OneDrive, iCloud or another service.

The full explanation, in Portuguese, is in [Privacidade](PRIVACY.md).

## If something does not work

- **The assistant says it does not have the tools.** Restart the app and start a new chat. If it persists in ChatGPT, update the app; if that does not help, install [Node.js](https://nodejs.org) and restart the computer.
- **The project is not in the list.** The file name must end in `.qualilab` and the file must be directly in Documents/QualiLab, not in a subfolder. On a Mac, check **System Settings → Privacy & Security → Files and Folders**.
- **Your institution’s account does not let you install it.** Some institutions block outside extensions. Talk to whoever manages the account or use another assistant, if your research rules allow it.
- **“This repository is not a marketplace.”** The address is `LuizPF42/QualiLab-plugin`, not the one of the QualiLab app.
- **The project declares that it does not use AI.** If that decision changed, turn AI on in the **AI** badge at the top of the QualiLab screen and save the project again.

If none of this helps, ask the assistant “Use get_status and show the result” and [open an issue](https://github.com/LuizPF42/QualiLab-plugin/issues) with the answer.

<a id="onde-o-plugin-procura"></a>

<details>
<summary><b>Technical details:</b> folders, limits, tools and diagnostics</summary>

<br>

**Folders.** The plugin looks for `.qualilab` files, without entering subfolders, in the QualiLab folder inside the system’s Documents and in `~/Documents/QualiLab`, `~/Documentos/QualiLab` and `~/QualiLab`. To limit it to one, fill in the project folder in the Claude extension or set `QUALILAB_FILE` (a folder or a file) in the client’s environment. An explicit choice replaces the search. In single-file mode, restart the server when the file changes.

**Output limit.** `QUALILAB_MAX_CHARS`, an integer, limits how many characters the plugin delivers per process. It is off by default.

**Tools**, all read-only: `list_projects`, `open_project`, `get_project`, `list_documents`, `get_document_content`, `search_corpus`, `list_vocabulary`, `list_codes`, `list_codings`, `list_memos`, `list_links`, `code_by_category`, `code_cooccurrence`, `intercoder_summary`, `audit_codebook`, `activity_summary`, `verify_quotes`, `propose_codings`, `get_status` and `get_instructions`.

**Language and instructions.** The tools and the instructions go to the assistant in English, a single version; it replies in the language agreed with you, and quotations stay in the language of the material. `get_instructions` returns the instructions word for word. The titles and the starting points follow the language of the computer (`QUALILAB_LANG`, set to `pt`, `en` or `es`, changes it).

**Starting points**, in clients with slash commands: `/qualilab`, `/explorar_projeto`, `/mapear_codebook`, `/evidencias_de_codigo`, `/buscar_casos_negativos`, `/revisar_discordancias`, `/auditar_codebook` and `/comparar_grupos`.

**Coding proposals.** `propose_codings` returns a JSON. In the original project, open **Explore with AI ▸ Use in my assistant ▸ Review coding proposals** and paste or load that JSON. Only what you accept is saved.

**Diagnostics.** In a copy of this repository, with Node.js installed:

```
node plugins/qualilab/server/main.mjs --doctor
```

On Windows, if the terminal cannot find Node, use `plugins\qualilab\server\run-windows.cmd --doctor`.

</details>

## License

MIT. This repository is generated from the QualiLab source code: the plugin uses the same reading and redaction functions as the app. To suggest a change, open an issue, because the next release overwrites anything edited here.
