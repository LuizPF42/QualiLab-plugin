// Descoberta local. Só a configuração do pesquisador escolhe diretórios.
// Nenhum caminho ou comando vem do modelo. O catálogo é refeito a cada listagem/abertura.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join, resolve } from "node:path";

// user-dirs.dirs é texto em formato shell. Ler a atribuição sem executar o arquivo.
export function documentosXdg(texto, home) {
  const valor = texto.match(/^[ \t]*XDG_DOCUMENTS_DIR[ \t]*=[ \t]*"((?:\\.|[^"\\\r\n])*)"[ \t]*(?:#.*)?$/m)?.[1];
  if (!valor) return null;
  const caminho = valor.replace(/^\$HOME(?=\/|$)/, () => home).replace(/\\(["\\$`])/g, "$1");
  // $HOME sozinho desativa a pasta XDG. A raiz antiga já tem lugar próprio na lista.
  return isAbsolute(caminho) && resolve(caminho) !== home ? caminho : null;
}

function documentosDoSistema(home) {
  // Consulta única no boot, sem perfil, seletor, criação de pasta ou dependências npm.
  // Se o cliente bloquear o utilitário nativo, os caminhos convencionais continuam valendo.
  const opcoes = { encoding: "utf8", windowsHide: true, timeout: 2500, stdio: ["ignore", "pipe", "ignore"] };
  try {
    if (process.platform === "win32") {
      const ps = join(process.env.SystemRoot, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
      return execFileSync(ps, ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command",
        "[Console]::OutputEncoding=[Text.Encoding]::UTF8; [Environment]::GetFolderPath('MyDocuments','DoNotVerify')"
      ], opcoes).trim();
    }
    if (process.platform === "darwin") {
      return execFileSync("/usr/bin/osascript", ["-l", "JavaScript", "-e",
        "ObjC.import('Foundation'); ObjC.unwrap($.NSFileManager.defaultManager.URLsForDirectoryInDomains($.NSDocumentDirectory, $.NSUserDomainMask).firstObject.path)"
      ], opcoes).trim();
    }
    const config = process.env.XDG_CONFIG_HOME;
    const dir = config && isAbsolute(config) ? config : join(home, ".config");
    return documentosXdg(readFileSync(join(dir, "user-dirs.dirs"), "utf8"), home);
  } catch { return null; }
}

export function pastasPadrao(home = homedir(), documentos = documentosDoSistema(home)) {
  const pastas = [];
  function inclui(base, id, label) {
    if (!base || !isAbsolute(base)) return;
    const dir = resolve(base, "QualiLab");
    if (!pastas.some(p => p.dir === dir)) pastas.push({ dir, id, label });
  }
  inclui(documentos, "system", "System documents/QualiLab");
  inclui(join(home, "Documents"), "documents", "~/Documents/QualiLab");
  inclui(join(home, "Documentos"), "documentos", "~/Documentos/QualiLab");
  inclui(home, "home", "~/QualiLab");
  return pastas;
}

export function catalogo(pastas) {
  const itens = [], lidas = [], notes = [], vistas = new Set();
  for (const pasta of pastas) {
    try {
      // Ex.: Documentos e Documents podem ser dois nomes para o mesmo diretório.
      const real = realpathSync.native(pasta.dir);
      if (vistas.has(real)) continue;
      const arquivos = readdirSync(pasta.dir, { withFileTypes: true });
      vistas.add(real);
      lidas.push(pasta);
      const nomes = [];
      for (const entrada of arquivos) {
        if (!/\.qualilab$/i.test(entrada.name)) continue;
        if (!entrada.isFile() || entrada.isSymbolicLink()) continue;
        nomes.push(entrada.name);
      }
      for (const file of nomes.sort()) itens.push({ file, pasta });
    } catch (e) {
      if (e.code !== "ENOENT") notes.push("Could not list " + pasta.label +
        ". Check that it is a folder and that the app has read permission.");
    }
  }
  if (!lidas.length) {
    const destino = pastas[0].id === "custom" ? pastas[0].label : "Documents/QualiLab";
    return { itens, lidas, notes, erro: {
      error: notes.length ? notes.join(" ") : "could not find the folder " + destino,
      hint: "Check the access or create the folder " + destino + ", put a .qualilab file in it" +
        " (export ▾ in QualiLab) and repeat list_projects without restarting the app.",
    } };
  }
  if (!itens.length) notes.push("No .qualilab file in the accessible folders. Put the file directly in the folder and repeat list_projects.");
  return { itens, lidas, notes };
}
