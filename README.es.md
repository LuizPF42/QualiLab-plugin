# QualiLab en tu asistente

[Português](README.md) · [English](README.en.md)

1. Crea la carpeta **QualiLab** dentro de **Documentos**. Guarda allí [Biblioteca.qualilab](Biblioteca.qualilab) con el botón de descarga del archivo original.
2. En Claude Desktop, abre [qualilab.mcpb](https://github.com/LuizPF42/QualiLab-plugin/releases/latest/download/qualilab.mcpb) y deja la carpeta en blanco. Claude incluye Node.js. Para gestionar las actualizaciones desde el marketplace, instala Node.js 18 o posterior, añade `LuizPF42/QualiLab-plugin` en Plugins e instala `qualilab`.
3. Reinicia el cliente local. Pide “Enumera mis proyectos de QualiLab por carpeta. Abre Biblioteca.qualilab y cuenta los documentos, códigos y fragmentos distintos”. Espera **Biblioteca de bairro, 2 documentos, 1 código y 2 fragmentos**.

## Otros clientes locales

Usa los comandos de tu cliente. Escribe los comandos con barra en Claude Code y los demás en la terminal. El cliente debe admitir MCP local.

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

En Antigravity copia `plugins/qualilab` a `~/.gemini/config/plugins/qualilab`. Consulta la [configuración para Gemini Code Assist](README.md#gemini-code-assist-vs-code--jetbrains).

## Tu proyecto

En QualiLab 1.4.115 o posterior, abre **Exportar → Usar en mi asistente**. Revisa y descarga una copia separada. Conserva texto enmascarado, identificadores, nombres de códigos analíticos y marcas. Sustituye títulos y autores y excluye PDF, categorías, notas, enlaces e historial. Aún puede identificar personas. La exportación completa contiene el texto original. Comprueba la sincronización en la nube y la política de tu proveedor. El servidor funciona localmente, sin red, y rechaza proyectos con IA desactivada. Otras herramientas de archivos pueden eludir la máscara. Consulta la [política de privacidad](PRIVACY.md).

Pide vocabulario y confirma términos en contexto, compara grupos en una exportación completa, examina superposiciones o verifica citas. Para recibir propuestas, pide el JSON de `bundle` de `propose_codings`. Revisa cada elemento en **Usar en mi asistente** en el proyecto original. El servidor nunca escribe en el proyecto.

## Diagnóstico

La búsqueda usa Documentos del sistema y las carpetas QualiLab de `~/Documents`, `~/Documentos` y tu carpeta personal. Solo incluye archivos directamente en esas carpetas. Define una carpeta o archivo exclusivo mediante `QUALILAB_FILE`. Pide `get_status` o ejecuta `node plugins/qualilab/server/main.mjs --doctor` en la raíz del repositorio. Si el archivo cambia, vuelve a abrirlo o reinicia el servidor en modo de archivo único.
