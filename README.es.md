<p align="center"><a href="README.md">Português</a> · <a href="README.en.md">English</a> · <b>Español</b></p>

<p align="center">
  <a href="https://qualilab.app"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/logo-escuro.svg">
    <img src="images/logo-claro.svg" alt="QualiLab QDA" width="300">
  </picture></a><br>
  <b>en tu asistente</b><br>
  <sub>Claude · ChatGPT · Gemini</sub>
</p>

Con este plugin, el asistente de IA que ya usas consulta un proyecto de [QualiLab](https://github.com/LuizPF42/QualiLab): lee los documentos, los códigos, los fragmentos codificados y los memos, y puede comprobar cada cita en el texto. Es gratuito, no pide clave de API y **solo lee**: nada cambia en el proyecto.

<p align="center">
  <a href="#instalar"><b>Instalar</b></a> &nbsp; · &nbsp; <a href="#probar-con-un-ejemplo"><b>Probar</b></a> &nbsp; · &nbsp; <a href="#usar-tu-proyecto"><b>Usar tu proyecto</b></a> &nbsp; · &nbsp; <a href="#antes-de-usar-datos-sensibles"><b>Privacidad</b></a>
</p>

<p align="center">
  <img src="images/exemplo-es.png" alt="El mismo proyecto abierto en QualiLab, con un nombre bajo la censura, y consultado en Gemini, ChatGPT y Claude: los tres transcriben el texto y listan los códigos, y el nombre llega cubierto por una barra." width="830"><br>
  <sub>Un pedido y una sola respuesta, cada tercio tomado de una captura de un asistente (el proyecto está en portugués). <b><ins>En los tres, el nombre censurado llega cubierto.</ins></b></sub>
</p>

| Pides | El asistente responde con |
| --- | --- |
| “¿Qué palabras usa la gente para hablar de acceso?” | Las palabras del propio corpus y los fragmentos en que aparecen. |
| “Compara este tema por región.” | Cuántos documentos y fragmentos hay en cada grupo. |
| “¿Qué temas se cruzan?” | Los códigos aplicados a los mismos fragmentos y las conexiones que registró el equipo. |
| “¿Qué casos contradicen esta interpretación?” | Fragmentos que la ponen a prueba, con el documento de cada uno. |
| “¿Qué tenemos que discutir en la reunión?” | Discrepancias entre codificadores, códigos sin definición y lo que falta revisar. |
| “Comprueba las citas de este párrafo.” | Si cada una está en el texto y en el documento indicado. |
| “Propón codificaciones para que yo las revise.” | Una lista que aceptas o rechazas, elemento por elemento, dentro de QualiLab. |

## Instalar

Elige el asistente que usas. Las herramientas son las mismas, y ninguno de los tres caminos pide otro programa.

<a id="claude-mcpb"></a>

### Claude, en la aplicación de escritorio

1. Descarga [**qualilab.mcpb**](https://github.com/LuizPF42/QualiLab-plugin/releases/latest/download/qualilab.mcpb).
2. En Claude, abre **Configuración → Aplicación de escritorio**. En **Extensiones**, abre **Configuración avanzada**.
3. Haz clic en **Instalar extensión** y elige el archivo.
4. Cuando la aplicación pregunte por la carpeta de los proyectos, déjala en blanco.

La extensión no se actualiza sola: cuando salga una versión nueva, instala el archivo nuevo encima.

<a id="chatgpt-codex"></a>

### ChatGPT, en la aplicación de escritorio

1. Activa el modo de desarrollador en **Configuración**, abre **Plugins** y añade un marketplace de plugins.
2. Usa `LuizPF42/QualiLab-plugin` como origen y `main` como referencia de Git. Deja vacías las rutas dispersas (*sparse*).
3. Instala el plugin `qualilab` y reinicia la aplicación.
4. Abre una conversación con ejecución local.

> [!IMPORTANT]
> **Sol 6.2 Instantáneo en ChatGPT.** En la prueba con QualiLab, este modo no llamó a la skill ni a las herramientas MCP del plugin. Para consultar un proyecto, sal del Instantáneo y prueba un modo con razonamiento, como Medio, en una conversación con ejecución local.

<a id="antigravity"></a>

### Gemini, en Google Antigravity

Escribe al agente:

```
https://github.com/LuizPF42/QualiLab-plugin instala el plug-in
```

Si el plugin no aparece, reinicia Antigravity.

<details>
<summary><b>Otros caminos:</b> terminal (Codex, Claude Code, Gemini CLI) y actualización automática en Claude</summary>

<br>

En Codex, en Claude Code y en Claude mediante el marketplace, instala antes [Node.js](https://nodejs.org) (versión LTS, gratuito).

<a id="codex"></a>**Codex en la terminal**

```
codex plugin marketplace add https://github.com/LuizPF42/QualiLab-plugin
codex plugin add qualilab@qualilab
```

<a id="claude-code"></a>**Claude Code en la terminal**

```
/plugin marketplace add LuizPF42/QualiLab-plugin
/plugin install qualilab@qualilab
```

<a id="gemini-cli"></a>**Gemini CLI** (no necesita Node.js aparte)

```
gemini extensions install https://github.com/LuizPF42/QualiLab-plugin
```

<a id="claude-marketplace"></a>**Claude en el escritorio, con actualización automática.** En **Plugins**, dentro de Configuración, añade el marketplace `LuizPF42/QualiLab-plugin`, sincronízalo e instala `qualilab`. Usa este camino o la extensión, nunca los dos: con ambos, el asistente ve las herramientas por duplicado.

**Antigravity, a mano.** Copia la carpeta `plugins/qualilab` a `~/.gemini/config/plugins/qualilab`.

**Gemini en el navegador (gemini.google.com) no funciona.** Solo acepta servidores con dirección en internet, y este plugin se ejecuta en tu computadora justamente para que el proyecto no tenga que salir de ella.

</details>

## Probar con un ejemplo

1. Crea la carpeta **QualiLab** dentro de **Documentos**.
2. Abre el proyecto de ejemplo [Apresentacao.qualilab](Apresentacao.qualilab) (está en portugués), haz clic en el botón de descarga y guarda el archivo en esa carpeta.
3. En una conversación nueva, pide: “En QualiLab, abre el proyecto Apresentação. Responde solo con la transcripción íntegra y la lista de códigos, sin títulos ni tablas.”

Antes de analizar, el asistente suele preguntar si sigue en tu lengua y avisar que puedes leer las instrucciones que recibió. Para leerlas en cualquier momento, pide: “Usa get_instructions y muestra el texto completo.”

La respuesta correcta es la de la imagen al inicio de esta página: el texto, con el nombre del final **cubierto por █**, y **tres códigos**. Si aparece “Fulana de Tal”, el asistente leyó el archivo sin pasar por el plugin.

## Usar tu proyecto

Guarda tu proyecto en la misma carpeta, **Documentos/QualiLab**. Hay dos formas:

| | Copia para análisis | Proyecto completo |
| --- | --- | --- |
| **Dónde está en QualiLab** | **Analizar ▸ Explorar con IA ▸ Usar en mi asistente** | **exportar ▾ ▸ .qualilab (proyecto completo, nativo)** |
| **Qué lleva** | El texto ya censurado, los códigos y las marcas. Los títulos y autores se sustituyen. | Todo, incluido el texto original de lo que censuraste. |
| **Qué no lleva** | Categorías, memos, conexiones, historial y PDF. | — |
| **Cuándo usarla** | En caso de duda, empieza por ella. | Para comparar grupos por categoría o analizar memos. |

> [!NOTE]
El asistente ve el proyecto como estaba cuando se guardó. Si cambiaste algo, guárdalo de nuevo y pide que lo abra otra vez.

## Antes de usar datos sensibles

- **Lo que el asistente consulta va a su empresa** (Anthropic, OpenAI o Google), según los términos de tu cuenta. QualiLab no recibe nada.
- **Los fragmentos censurados llegan cubiertos por █.** Esto vale para las herramientas de este plugin. Sin él, un asistente que abre los archivos de la computadora lee el proyecto completo y muestra los nombres censurados. Por eso, para material sensible, usa la copia para análisis y guarda el original en otra carpeta.
- **La copia aún puede identificar personas,** por lo que queda en el texto. Revisa la vista previa antes de guardar.
- **Un proyecto con la IA desactivada no se abre.** El plugin respeta esa decisión del equipo.
- **Comprueba si la carpeta Documentos se sincroniza** con OneDrive, iCloud u otro servicio.

La explicación completa, en portugués, está en [Privacidade](PRIVACY.md).

## Si algo no funciona

- **El asistente dice que no tiene las herramientas.** Reinicia la aplicación y abre una conversación nueva. Si continúa en ChatGPT, actualiza la aplicación; si aun así no funciona, instala [Node.js](https://nodejs.org) y reinicia la computadora.
- **El proyecto no aparece en la lista.** El archivo debe terminar en `.qualilab` y estar directamente en Documentos/QualiLab, no en una subcarpeta. En Mac, revisa **Ajustes del Sistema → Privacidad y seguridad → Archivos y carpetas**.
- **La cuenta de tu institución no te deja instalarlo.** Algunas instituciones bloquean extensiones externas. Habla con quien administra la cuenta o usa otro asistente, si las reglas de la investigación lo permiten.
- **“Este repositorio no es un marketplace.”** La dirección es `LuizPF42/QualiLab-plugin`, no la de la aplicación QualiLab.
- **El proyecto declara que no usa IA.** Si la decisión cambió, activa la IA en el sello **IA**, arriba en la pantalla de QualiLab, y guarda el proyecto de nuevo.

Si nada de esto lo resuelve, pide al asistente “Usa get_status y muestra el resultado” y [abre una issue](https://github.com/LuizPF42/QualiLab-plugin/issues) con la respuesta.

<a id="onde-o-plugin-procura"></a>

<details>
<summary><b>Detalles técnicos:</b> carpetas, límites, herramientas y diagnóstico</summary>

<br>

**Carpetas.** El plugin busca archivos `.qualilab`, sin entrar en subcarpetas, en la carpeta QualiLab dentro de los Documentos del sistema y en `~/Documents/QualiLab`, `~/Documentos/QualiLab` y `~/QualiLab`. Para limitarlo a una sola, rellena la carpeta de los proyectos en la extensión de Claude o define `QUALILAB_FILE` (una carpeta o un archivo) en el entorno del cliente. Una elección explícita sustituye la búsqueda. En modo de archivo único, reinicia el servidor cuando el archivo cambie.

**Límite de salida.** `QUALILAB_MAX_CHARS`, un número entero, limita cuántos caracteres entrega el plugin por proceso. Viene desactivado.

**Herramientas**, todas de lectura: `list_projects`, `open_project`, `get_project`, `list_documents`, `get_document_content`, `search_corpus`, `list_vocabulary`, `list_codes`, `list_codings`, `list_memos`, `list_links`, `code_by_category`, `code_cooccurrence`, `intercoder_summary`, `audit_codebook`, `activity_summary`, `verify_quotes`, `propose_codings`, `get_status` y `get_instructions`.

**Lengua e instrucciones.** Las herramientas y las instrucciones van al asistente en inglés, una sola versión; responde en la lengua acordada contigo, y las citas quedan en la lengua del material. `get_instructions` devuelve las instrucciones palabra por palabra. Los títulos y los puntos de partida siguen la lengua de la computadora (`QUALILAB_LANG`, con `pt`, `en` o `es`, la cambia).

**Puntos de partida**, en los clientes con comandos de barra: `/qualilab`, `/explorar_projeto`, `/mapear_codebook`, `/evidencias_de_codigo`, `/buscar_casos_negativos`, `/revisar_discordancias`, `/auditar_codebook` y `/comparar_grupos`.

**Propuestas de codificación.** `propose_codings` devuelve un JSON. En el proyecto original, abre **Explorar con IA ▸ Usar en mi asistente ▸ Revisar propuestas de codificación** y pega o carga ese JSON. Solo se guarda lo que aceptes.

**Diagnóstico.** En una copia de este repositorio, con Node.js instalado:

```
node plugins/qualilab/server/main.mjs --doctor
```

En Windows, si la terminal no encuentra Node, usa `plugins\qualilab\server\run-windows.cmd --doctor`.

</details>

## Licencia

MIT. Este repositorio se genera a partir del código de QualiLab: el plugin usa las mismas funciones de lectura y de censura que la aplicación. Para sugerir un cambio, abre una issue, porque la próxima publicación sobrescribe lo que se edite aquí.
