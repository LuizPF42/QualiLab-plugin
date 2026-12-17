# QualiLab en tu asistente

[Português](README.md) · [English](README.en.md)

1. Crea la carpeta **QualiLab** dentro de **Documentos**. Guarda allí [Biblioteca.qualilab](Biblioteca.qualilab) con el botón de descarga del archivo original.
2. Instálalo en el asistente que usas.
   - **Claude** (app): descarga [qualilab.mcpb](https://github.com/LuizPF42/QualiLab-plugin/releases/latest/download/qualilab.mcpb) e instálalo en **Configuración → Aplicación de escritorio → Extensiones → Configuración avanzada → Instalar extensión**, dejando la carpeta en blanco. El doble clic en el archivo funciona en pocos equipos.
   - **ChatGPT / Codex**: comprueba que `node -v` funcione. Instala [Node.js LTS](https://nodejs.org) si hace falta. En una sesión con ejecución local, añade el marketplace `LuizPF42/QualiLab-plugin` en Plugins e instala `qualilab` (o ejecuta los dos comandos `codex` de abajo).
   - **Gemini, en Google Antigravity**: escribe al agente `https://github.com/LuizPF42/QualiLab-plugin instala el plug-in`.
3. Reinicia el cliente local. Pide “Enumera mis proyectos de QualiLab por carpeta. Abre Biblioteca.qualilab y cuenta los documentos, códigos y fragmentos distintos”. Espera **Biblioteca de bairro, 2 documentos, 1 código y 2 fragmentos**.

> **Sol 6.2 Instantáneo en ChatGPT.** En las pruebas con QualiLab, este modo no llamó a la skill ni a las herramientas MCP del plugin. Para consultar un proyecto, sal del modo Instantáneo y prueba un modo con razonamiento, como Medio, en una conversación con ejecución local.

## Otros caminos

En la app de Claude también puedes instalar desde el marketplace (`LuizPF42/QualiLab-plugin` en Plugins, luego `qualilab`): las actualizaciones llegan solas, pero necesita Node.js 18 o posterior. Usa la extensión o el plugin del marketplace, nunca los dos. Escribe los comandos con barra en Claude Code y los demás en la terminal. El cliente debe admitir MCP local.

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

Para instalar a mano en Antigravity, copia `plugins/qualilab` a `~/.gemini/config/plugins/qualilab`.

## Tu proyecto

En QualiLab 1.4.115 o posterior, abre **Exportar → Usar en mi asistente**. Revisa y descarga una copia separada. Conserva texto enmascarado, identificadores, nombres de códigos analíticos y marcas. Sustituye títulos y autores y excluye PDF, categorías, notas, enlaces e historial. Aún puede identificar personas. La exportación completa contiene el texto original. Comprueba la sincronización en la nube y la política de tu proveedor. El servidor funciona localmente, sin red, y rechaza proyectos con IA desactivada. Otras herramientas de archivos pueden eludir la máscara. Consulta la [política de privacidad](PRIVACY.md).

Pide vocabulario y confirma términos en contexto, compara grupos en una exportación completa, examina superposiciones o verifica citas. Para recibir propuestas, pide el JSON de `bundle` de `propose_codings`. Revisa cada elemento en **Usar en mi asistente** en el proyecto original. El servidor nunca escribe en el proyecto.

## Diagnóstico

La búsqueda usa Documentos del sistema y las carpetas QualiLab de `~/Documents`, `~/Documentos` y tu carpeta personal. Solo incluye archivos directamente en esas carpetas. Define una carpeta o archivo exclusivo mediante `QUALILAB_FILE`. Pide `get_status` o ejecuta `node plugins/qualilab/server/main.mjs --doctor` en la raíz del repositorio. Si el archivo cambia, vuelve a abrirlo o reinicia el servidor en modo de archivo único.
