# QualiLab in your assistant

[Português](README.md) · [Español](README.es.md)

1. Create a **QualiLab** folder inside **Documents**. Download [Biblioteca.qualilab](Biblioteca.qualilab) there using the raw file download button.
2. Install it in the assistant you use.
   - **Claude** (app): download [qualilab.mcpb](https://github.com/LuizPF42/QualiLab-plugin/releases/latest/download/qualilab.mcpb) and install it under **Settings → Desktop app → Extensions → Advanced settings → Install extension**, leaving the folder blank. Double-clicking the file works on few computers.
   - **ChatGPT / Codex**: check that `node -v` works. Install [Node.js LTS](https://nodejs.org) if needed. In a local execution session, add the marketplace `LuizPF42/QualiLab-plugin` under Plugins and install `qualilab` (or run the two `codex` commands below).
   - **Gemini, in Google Antigravity**: tell the agent `https://github.com/LuizPF42/QualiLab-plugin install the plug-in`.
3. Restart your local client. Ask “List my QualiLab projects by folder. Open Biblioteca.qualilab and count documents, codes and distinct excerpts.” Expect **Biblioteca de bairro, 2 documents, 1 code, 2 excerpts**.

> **Sol 6.2 Instant in ChatGPT.** In testing with QualiLab, this mode did not invoke the plugin’s skill or MCP tools. To query a project, switch from Instant to a reasoning mode such as Medium in a chat with local execution.

## Other routes

In the Claude app you can also install from the marketplace (`LuizPF42/QualiLab-plugin` under Plugins, then `qualilab`): updates arrive by themselves, but it needs Node.js 18+. Use the extension or the marketplace plugin, never both. Enter slash commands in Claude Code and the others in a terminal. Local MCP support is required.

```sh
# Claude Code
/plugin marketplace add LuizPF42/QualiLab-plugin
/plugin install qualilab@qualilab

# Codex
codex plugin marketplace add https://github.com/LuizPF42/QualiLab-plugin
codex plugin add qualilab@qualilab

# Gemini CLI
gemini extensions install https://github.com/LuizPF42/QualiLab-plugin
```

To install by hand in Antigravity, copy `plugins/qualilab` to `~/.gemini/config/plugins/qualilab`.

## Your project

In QualiLab 1.4.115+, open **Export → Use in my assistant**. Preview and download a separate copy. This keeps masked text, IDs, analytic code names and markings. It replaces titles and authors and excludes PDFs, attributes, memos, links and history. It can still identify people. Full exports contain raw text. Check your cloud sync settings and your assistant provider's data policy. The server runs locally, has no network access and refuses projects with AI disabled. Other file tools may bypass masking. See [privacy](PRIVACY.md).

Ask for vocabulary and confirm terms in context, compare groups on a full export, inspect overlapping codes or check quotations. For proposed codes request the `bundle` JSON from `propose_codings`. In the original project review each item under **Use in my assistant**. The server never writes to the project.

## Troubleshooting

Discovery uses the system Documents directory and the QualiLab folders under `~/Documents`, `~/Documentos` and your home directory. Only files directly inside those folders are listed. Set a single folder or file with `QUALILAB_FILE` to replace discovery. Ask for `get_status`, or run `node plugins/qualilab/server/main.mjs --doctor` from the repository root. Reopen a changed file or restart the server in single-file mode.
