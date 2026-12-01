# Formato actual de plugins de Claude Code

Investigación en español. **Corte: 1 de diciembre de 2026**, no una predicción del resto del mes. Documentación oficial consultada en vivo y CLI local **Claude Code 2.1.333**. Los ejemplos son propios, con sintaxis JSON real; los nombres `mi-org`, `audit-kit`, `equipo-plugins` y los valores de configuración ilustrativos deben sustituirse por los propios. Una URL dentro de un ejemplo no constituye una fuente: las fuentes verificadas se enlazan expresamente.

## 1. Conclusiones que cambian una implementación

- Un plugin es un directorio de componentes. El manifiesto va en `.claude-plugin/plugin.json`; `skills/`, `agents/`, `hooks/` y demás quedan **fuera** de `.claude-plugin/`. El manifiesto es opcional; si existe, `name` es su único campo obligatorio. [Referencia del manifiesto](https://code.claude.com/docs/en/plugins/manifest-reference).
- Para contenido nuevo se prefieren skills. `commands/*.md` sigue funcionando y comparte frontmatter con skills. El usuario puede invocar `/audit-kit:review`; el plugin también puede aportar agentes, hooks, MCP, LSP, estilos, monitores y otros componentes. [Componentes](https://code.claude.com/docs/en/plugins/components).
- **Feedback normal de `PostToolUse`:** stdout JSON con `hookSpecificOutput.hookEventName: "PostToolUse"` y `additionalContext`, exit 0. El texto entra en el contexto de Claude al lado del resultado. `systemMessage` tiene como destinatario habitual al usuario, y no reemplaza ese canal. [Hooks: contexto](https://code.claude.com/docs/en/hooks#add-context-for-claude).
- **Impedir que Claude termine:** en `Stop`, emitir `{"decision":"block","reason":"..."}` y exit 0, o stderr con exit 2. La referencia actual admite también `additionalContext` en `Stop` para continuar con feedback sin presentarlo como error. Revisar `stop_hook_active` y establecer un límite propio. [Stop](https://code.claude.com/docs/en/hooks#stop).
- Sí existen `${CLAUDE_PLUGIN_DATA}`, `userConfig`, `experimental.monitors`, `claude plugin validate` y `claude plugin eval`. **Node no está garantizado** por tener Claude Code: su distribución actual es un binario nativo. [Manifiesto](https://code.claude.com/docs/en/plugins/manifest-reference), [evaluaciones](https://code.claude.com/docs/en/plugin-evals), [instalación](https://code.claude.com/docs/en/setup).

## 2. Estructura del directorio

```text
audit-kit/
├── .claude-plugin/
│   └── plugin.json
├── skills/
│   └── review/
│       ├── SKILL.md
│       ├── references/
│       └── scripts/
├── commands/
│   └── about.md
├── agents/
│   └── reviewer.md
├── hooks/
│   └── hooks.json
├── scripts/
│   ├── post-tool.mjs
│   └── stop.mjs
├── monitors/
│   └── monitors.json
├── output-styles/
│   └── concise.md
├── themes/
│   └── team.json
├── workflows/
│   └── audit.js
├── bin/
├── evals/
│   └── review-request/
│       ├── prompt.md
│       └── graders/
│           └── criteria.md
├── .mcp.json
├── .lsp.json
├── README.md
└── LICENSE
```

No hay que crear carpetas vacías ni componentes que no se utilicen. `scripts/`, `references/`, `README.md` y `LICENSE` son convenciones de distribución, no componentes que Claude ejecute automáticamente. Un `CLAUDE.md` en la raíz del plugin **no se carga como instrucciones**; la validación advierte sobre él. Un `SKILL.md` en la raíz puede representar una única skill si no hay `skills/` ni una clave `skills`. `bin/` agrega ejecutables al PATH de las herramientas de shell bajo las condiciones documentadas; tiene restricciones de distribución en claude.ai/Cowork. [Layout y componentes](https://code.claude.com/docs/en/plugins/manifest-reference#standard-layout), [ejecutables](https://code.claude.com/docs/en/plugins/components#executables).

No confundir un plugin con `.claude/` de un proyecto. Para convertir configuraciones locales en un plugin se trasladan los componentes a la raíz anterior y se ajustan sus rutas. [Crear un plugin](https://code.claude.com/docs/en/plugins/create).

## 3. Esquema completo documentado de `.claude-plugin/plugin.json`

Esta sección es un **inventario de campos y formas aceptadas**, no un JSON Schema oficial inventado. La autoridad de validación es el CLI de la versión objetivo. `$schema` es una ayuda opcional para el editor y no determina el esquema del runtime. [Referencia oficial](https://code.claude.com/docs/en/plugins/manifest-reference).

### 3.1 Todos los campos del manifiesto

| Campo | Tipo / forma | Regla o función |
|---|---|---|
| `$schema` | string | Ignorado al cargar; URL de esquema para herramientas externas. |
| `name` | string, obligatorio si hay manifiesto | Identificador y namespace. Usar kebab-case. No vacío, espacios, `@`, `:`, separadores de ruta ni controles. |
| `displayName` | string | Nombre visible; no cambia el identificador. |
| `version` | string | Se recomienda semver, pero el campo no exige semver. Afecta caché y actualizaciones. |
| `description` | string | Descripción breve. |
| `author` | object | `name` requerido dentro del objeto; `email` y `url` opcionales. |
| `homepage` | string | URL que debe poder parsearse. |
| `repository` | string | Referencia al repositorio; el runtime no valida su URL. |
| `license` | string | Identificador SPDX recomendado. |
| `keywords` | string[] | Etiquetas de descubrimiento. |
| `metadata` | object libre | Datos del autor; Claude Code no interpreta su contenido. |
| `icon` | string | Metadato del directorio de Anthropic, no del runtime. |
| `documentationUrl` | string | Ídem, enlace a documentación. |
| `supportUrl` | string | Ídem, soporte. |
| `privacyPolicyUrl` | string | Ídem, privacidad. |
| `termsOfServiceUrl` | string | Ídem, términos. |
| `defaultEnabled` | boolean, default `true` | Estado inicial si el usuario no eligió otro. |
| `engines` | object | `{"claude-code": ">=2.1.333"}`: rango semver de compatibilidad. Disponible desde 2.1.323. |
| `dependencies` | array | Nombres o descriptores de otros plugins; no paquetes npm. |
| `network` | object | `{"hosts":["api.example.com"]}` declara hosts para revisión; **no concede ni bloquea red**. Desde 2.1.328. El dominio de esta celda es ilustrativo. |
| `userConfig` | object | Mapa de opciones, desarrollado en §9. |
| `types` | string path | Archivo `.d.ts` con declaraciones para un mod. |
| `channels` | object[] | Canales vinculados a servidores MCP; §3.5. |
| `skills` | path o path[] | Directorios con skills, o directorio que contiene directamente `SKILL.md`. También acepta `"."`. |
| `commands` | path, path[] u object | Archivos `.md`, directorios o mapa de comandos. |
| `agents` | path o path[] | **Archivos `.md`**, no directorios en esta clave. El directorio predeterminado sí se descubre recursivamente. |
| `hooks` | path, object o array mixto | Archivos JSON con wrapper o mapa inline sin wrapper; §3.3. |
| `mcpServers` | path, object o array mixto | Archivos JSON, configuración inline, bundles `.mcpb`/`.dxt` y URL HTTPS a esos bundles. |
| `lspServers` | path, object o array mixto | Archivos JSON o mapa de servidores inline. |
| `outputStyles` | path o path[] | Archivo o directorio de estilos. |
| `workflows` | path o path[] | Archivos `.js` o directorios de workflows. |
| `experimental` | object | Contenedor de las tres claves siguientes, sujetas a cambios. |
| `experimental.themes` | path o path[] | Archivo o directorio de temas. |
| `experimental.monitors` | path o array inline | Archivo JSON con array de monitores o ese array directamente. |
| `experimental.evals` | path o path[] | Directorio de casos de evaluación, default `evals/`; si es array solo se usa la primera entrada. |

`themes` y `monitors` como claves **top-level** aún cargan, con advertencias; para contenido nuevo usar `experimental`. Las claves top-level desconocidas se eliminan con warning. Los objetos internos de opciones `userConfig`, canales, configuraciones LSP y entradas de monitores son estrictos: una clave desconocida puede impedir cargar el plugin. Los campos `icon` y los cuatro enlaces de listado no son un mecanismo para incorporar componentes. [Campos y desconocidos](https://code.claude.com/docs/en/plugins/manifest-reference#fields).

### 3.2 Rutas y composición

Todos los paths de componentes deben comenzar con `./`, existir y permanecer dentro de la raíz. Evitar `..`, rutas absolutas y enlaces que escapen del paquete. Excepciones: `skills: "."` y las URL HTTPS de bundles MCP. `experimental.evals` se comprueba al evaluar y admite el nombre de directorio con o sin `./`.

| Comportamiento | Claves |
|---|---|
| Reemplazan la ubicación predeterminada | `commands`, `agents`, `outputStyles`, `workflows`, `experimental.themes`, `experimental.monitors` |
| Se agregan a la ubicación predeterminada | `skills` |
| Se fusionan con el archivo predeterminado | `hooks`, `mcpServers`, `lspServers` |

Para conservar `commands/` al agregar otro directorio: `"commands": ["./commands/", "./extra-commands/"]`. No repetir innecesariamente `hooks/hooks.json` en `hooks`, porque ya se carga por descubrimiento. En mapas MCP/LSP, las definiciones posteriores del mismo servidor reemplazan las anteriores. [Reglas de rutas](https://code.claude.com/docs/en/plugins/manifest-reference#path-rules).

### 3.3 Ejemplo amplio de manifiesto y formas alternativas

El siguiente manifiesto requiere los archivos indicados. El servidor MCP es una configuración de ejemplo: aprobar su esquema no prueba que `server.mjs` implemente MCP.

```json
{
  "name": "audit-kit",
  "displayName": "Herramientas de revisión",
  "version": "1.0.0",
  "description": "Revisión de cambios y feedback de calidad",
  "author": { "name": "Equipo de desarrollo" },
  "license": "MIT",
  "keywords": ["review", "quality"],
  "metadata": { "ownerTeam": "engineering" },
  "defaultEnabled": true,
  "engines": { "claude-code": ">=2.1.333" },
  "dependencies": [],
  "network": { "hosts": [] },
  "skills": ["./extra-skills/"],
  "commands": {
    "about": {
      "content": "Explicá qué aporta este plugin.",
      "description": "Describe el plugin",
      "argumentHint": "[tema]",
      "model": "inherit",
      "allowedTools": ["Read", "Grep"]
    },
    "status": { "source": "./commands/status.md" }
  },
  "agents": ["./agents/reviewer.md"],
  "hooks": "./config/extra-hooks.json",
  "mcpServers": {
    "local-audit": {
      "command": "node",
      "args": ["${CLAUDE_PLUGIN_ROOT}/server.mjs"],
      "env": { "AUDIT_MODE": "${user_config.mode}" }
    }
  },
  "lspServers": {
    "go": {
      "command": "gopls",
      "args": ["serve"],
      "extensionToLanguage": { ".go": "go" }
    }
  },
  "outputStyles": "./output-styles/",
  "experimental": {
    "monitors": "./monitors/monitors.json",
    "themes": "./themes/",
    "evals": "evals"
  },
  "userConfig": {
    "mode": {
      "type": "string",
      "title": "Modo",
      "description": "Profundidad de la revisión",
      "options": ["quick", "full"],
      "default": "quick"
    }
  },
  "channels": []
}
```

En el mapa `commands`, cada valor debe tener **exactamente uno** entre `source` y `content`. Los opcionales son `description`, `argumentHint`, `model` y `allowedTools` —camelCase aquí, distinto del frontmatter YAML—. [Comandos inline](https://code.claude.com/docs/en/plugins/manifest-reference#commands).

Formas válidas adicionales, como fragmentos para fusionar en un manifiesto:

```json
{
  "commands": ["./commands/", "./other-commands/check.md"],
  "skills": ["./extra-skills/", "."],
  "hooks": [
    "./config/pre-hooks.json",
    {
      "PostToolUse": [
        {
          "matcher": "Write|Edit",
          "hooks": [
            {
              "type": "command",
              "command": "node",
              "args": ["${CLAUDE_PLUGIN_ROOT}/scripts/post-tool.mjs"]
            }
          ]
        }
      ]
    }
  ]
}
```

Un **archivo** de hooks, incluyendo `config/pre-hooks.json`, usa `{"hooks":{"PreToolUse":[...]}}`; el objeto inline de la clave `hooks` del manifiesto usa directamente `{"PreToolUse":[...]}`. Los puntos suspensivos de esta frase explican la forma: no son JSON para copiar. En §5 hay archivos completos.

Dependencias entre plugins:

```json
{
  "dependencies": [
    "shared-review",
    "tools@equipo-plugins",
    { "name": "base-kit", "marketplace": "equipo-plugins", "version": "^1.2.0" }
  ]
}
```

El nombre simple se resuelve en el marketplace del plugin. Para dependencias entre marketplaces se aplica la política `allowCrossMarketplaceDependenciesOn` del catálogo del plugin solicitado. [Dependencias](https://code.claude.com/docs/en/plugins/dependencies).

### 3.4 MCP y LSP

`.mcp.json` usa un wrapper `mcpServers`; `.lsp.json` usa directamente el mapa de servidores:

```json
{
  "mcpServers": {
    "audit-api": {
      "command": "node",
      "args": ["${CLAUDE_PLUGIN_ROOT}/server.mjs"],
      "env": {
        "CACHE_DIR": "${CLAUDE_PLUGIN_DATA}/cache",
        "API_TOKEN": "${user_config.api_token}"
      }
    }
  }
}
```

```json
{
  "go": {
    "command": "gopls",
    "args": ["serve"],
    "extensionToLanguage": { ".go": "go" },
    "transport": "stdio",
    "requestTimeout": 60000,
    "restartOnCrash": true,
    "maxRestarts": 3,
    "diagnostics": true
  }
}
```

Campos completos de una entrada LSP: obligatorios `command` y `extensionToLanguage` (al menos una extensión con punto); opcionales `args`, `transport`, `env`, `initializationOptions`, `settings`, `workspaceFolder`, `startupTimeout`, `shutdownTimeout`, `requestTimeout`, `restartOnCrash`, `maxRestarts`, `diagnostics`. Los timeouts son enteros positivos en **milisegundos**; `maxRestarts` admite cero. `transport: "socket"` se acepta, pero la referencia dice que el runtime ejecuta los servidores por stdio. `requestTimeout` default 60000; `restartOnCrash` y `diagnostics`, true. El plugin configura gopls, **no lo instala**. [LSP](https://code.claude.com/docs/en/plugins/manifest-reference#lspservers), [componentes LSP](https://code.claude.com/docs/en/plugins/components#lsp-servers).

### 3.5 Channels

Cada entrada admite `server` obligatorio, `displayName` opcional y `userConfig` opcional con el mismo esquema que §9. `server` debe coincidir con una clave del mapa MCP. Ejemplo de fragmento:

```json
{
  "mcpServers": {
    "team-events": {
      "command": "node",
      "args": ["${CLAUDE_PLUGIN_ROOT}/channel-server.mjs"],
      "env": { "BOT_TOKEN": "${user_config.bot_token}" }
    }
  },
  "channels": [
    {
      "server": "team-events",
      "displayName": "Eventos del equipo",
      "userConfig": {
        "bot_token": {
          "type": "string",
          "title": "Token del bot",
          "description": "Credencial del canal",
          "sensitive": true
        }
      }
    }
  ]
}
```

Declarar el canal no implementa su protocolo ni habilita por sí solo todas las capacidades del servidor. [Esquema de channels](https://code.claude.com/docs/en/plugins/manifest-reference#channels).

## 4. Publicar desde GitHub: marketplace e instalación

### 4.1 Un repositorio con catálogo y uno o varios plugins

```text
mi-repo-plugins/
├── .claude-plugin/
│   └── marketplace.json
└── plugins/
    └── audit-kit/
        ├── .claude-plugin/plugin.json
        ├── skills/review/SKILL.md
        └── hooks/hooks.json
```

Contenido completo mínimo útil de `.claude-plugin/marketplace.json`:

```json
{
  "name": "equipo-plugins",
  "owner": { "name": "Equipo de desarrollo" },
  "description": "Plugins mantenidos por el equipo",
  "version": "1.0.0",
  "plugins": [
    {
      "name": "audit-kit",
      "source": "./plugins/audit-kit",
      "description": "Revisión y feedback de calidad",
      "category": "development",
      "tags": ["review", "quality"]
    }
  ]
}
```

La ruta de `source` se resuelve desde la **raíz del marketplace**, no desde `.claude-plugin/`. Subir ese árbol a GitHub es suficiente para hospedar el catálogo; no requiere GitHub Pages. El repositorio de ejemplo `mi-org/mi-repo-plugins` es un placeholder, no un repositorio verificado. [Crear marketplace](https://code.claude.com/docs/en/plugins/create-marketplace), [hospedaje](https://code.claude.com/docs/en/plugins/host-marketplace).

En una sesión de Claude Code, el usuario ejecuta:

```text
/plugin marketplace add mi-org/mi-repo-plugins
/plugin install audit-kit@equipo-plugins
/audit-kit:review
```

Equivalentes en la terminal del sistema:

```bash
claude plugin marketplace add mi-org/mi-repo-plugins
claude plugin install audit-kit@equipo-plugins
claude plugin install audit-kit@equipo-plugins --scope project
claude plugin marketplace update equipo-plugins
claude plugin update audit-kit@equipo-plugins
```

Los scopes de instalación son `user` —default—, `project` y `local`. Las políticas administradas son otra fuente de configuración, no un scope de instalación ordinaria. Agregar un marketplace registra un catálogo: **no instala todos sus plugins**. El sufijo tras `@` es el `name` del marketplace JSON, no el nombre de GitHub. Una instalación en scope project no asegura que los demás clones ya tengan el paquete descargado: cada usuario debe instalarlo. [Instalación](https://code.claude.com/docs/en/plugins/install), [CLI](https://code.claude.com/docs/en/plugins/cli-reference#plugin-install).

Para desarrollo sin catálogo:

```bash
claude --plugin-dir ./plugins/audit-kit
```

Después de cambios, `/reload-plugins` o una sesión nueva, según el componente. Los monitores y algunos cambios requieren reiniciar; no asumir recarga universal. [Carga y recarga](https://code.claude.com/docs/en/plugins/loading), [reload](https://code.claude.com/docs/en/plugins/cli-reference#reload-plugins).

### 4.2 Catálogo que apunta a otro repositorio

Una entrada puede obtener un plugin situado en la raíz de otro repo con esta forma exacta. `mi-org/audit-kit` se sustituye por el repo real:

```json
{
  "name": "equipo-plugins",
  "owner": { "name": "Equipo de desarrollo" },
  "description": "Catálogo del equipo",
  "plugins": [
    {
      "name": "audit-kit",
      "source": {
        "source": "github",
        "repo": "mi-org/audit-kit",
        "ref": "v1.0.0"
      }
    }
  ]
}
```

Para un plugin en un subdirectorio, esta entrada usa un **repo real verificado** de Anthropic:

```json
{
  "name": "ralph-loop",
  "source": {
    "source": "git-subdir",
    "url": "https://github.com/anthropics/claude-plugins-official.git",
    "path": "plugins/ralph-loop",
    "ref": "main"
  }
}
```

No equivale a fijar una versión reproducible: `main` cambia. `ref` permite rama o tag; `sha` opcional fija un commit en los tipos compatibles. Fuentes de plugins documentadas: ruta relativa, `github`, `url` para Git, `git-subdir`, `npm`, `archive` y `command`. No confundir el `url` de una fuente Git de plugin con una fuente de marketplace `url`, que descarga solo el catálogo JSON. En este último caso no se pueden resolver plugins con `source: "./plugins/..."`. [Fuentes de plugins](https://code.claude.com/docs/en/plugins/marketplace-reference#plugin-sources).

### 4.3 Resto del esquema de marketplace y precedencia

Top-level requeridos: `name`, `owner` —con `name` interno— y `plugins`. Opcionales: `$schema`, `description`, `version`, `metadata.description`, `metadata.version`, `metadata.pluginRoot`, `forceRemoveDeletedPlugins`, `allowCrossMarketplaceDependenciesOn`, `renames`. `metadata.pluginRoot` sirve para fuentes con nombre simple, como `"audit-kit"`; no reubica un source que ya empieza con `./`.

Cada entrada requiere `name` y `source`. Acepta los campos de manifiesto excepto los de listado del directorio de Anthropic, y añade `category`, `tags`, `strict`, `relevance`, `headers`, `headersHelper`. No inventar nombres de marketplace que imiten a Anthropic; hay nombres reservados. Mantener iguales los nombres de entrada y manifiesto evita ambigüedades. [Esquema del catálogo](https://code.claude.com/docs/en/plugins/marketplace-reference).

**Semántica actual de `strict`, que no conviene deducir de guías viejas:**

| Situación | Resultado documentado |
|---|---|
| Sin `plugin.json` | La entrada actúa como manifiesto, sin importar `strict`. |
| Con manifiesto y `strict` omitido o `true` | Se carga el manifiesto y se agregan los componentes de entrada `commands`, `agents`, `skills`, `outputStyles`, `themes`. Para `hooks`, los matchers de entrada reemplazan los del mismo evento del manifiesto. |
| Con manifiesto y `strict: false` | Declarar en la entrada esos componentes, o `hooks`, produce conflicto de manifiestos. |

Si hay manifiesto propio, `mcpServers`, `lspServers`, `userConfig` y `channels` deben declararse allí: los equivalentes de la entrada no aplican. `version` del manifiesto prevalece sobre la entrada; `displayName` y `defaultEnabled` de entrada prevalecen sobre el manifiesto. Evitar duplicar fuentes de verdad. `hooks` de una entrada debe ser objeto inline: paths y arrays pueden validar y aun así no ejecutarse. [Combinación con manifiesto](https://code.claude.com/docs/en/plugins/manifest-reference#marketplace-entries-and-the-manifest), [entrada y strict](https://code.claude.com/docs/en/plugins/marketplace-reference#plugin-entries).

Cuando se publica una nueva release, aumentar `version` del plugin: nuevos commits con la misma versión pueden mantener al usuario en la copia cacheada. Si se omite la versión del manifiesto y de la entrada, algunas fuentes derivan su versión del commit. [Versionado y caché](https://code.claude.com/docs/en/plugins/loading#versions-and-updates).

Configuración compartida para recomendar el catálogo y habilitar un plugin:

```json
{
  "extraKnownMarketplaces": {
    "equipo-plugins": {
      "source": { "source": "github", "repo": "mi-org/mi-repo-plugins" }
    }
  },
  "enabledPlugins": { "audit-kit@equipo-plugins": true }
}
```

`extraKnownMarketplaces` no contiene directamente el contenido de `marketplace.json`: declara de dónde obtenerlo. [Settings de plugins](https://code.claude.com/docs/en/settings-reference), [fuentes de marketplaces](https://code.claude.com/docs/en/plugins/marketplace-reference#marketplace-sources).

## 5. Hooks: archivo, ejecución y protocolo de salida

### 5.1 `hooks/hooks.json` completo

Este ejemplo usa Node como **prerrequisito explícito** y módulos estándar, sin paquetes npm. `args` activa exec form, evitando la interpretación por shell y los problemas habituales de quoting:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "node",
            "args": ["${CLAUDE_PLUGIN_ROOT}/scripts/post-tool.mjs"],
            "timeout": 10
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node",
            "args": ["${CLAUDE_PLUGIN_ROOT}/scripts/stop.mjs"],
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

Los hooks del plugin se registran al cargarlo y pueden correr aunque no se invoque ninguna de sus skills. El wrapper `hooks` corresponde al archivo, no al mapa inline del manifiesto. [Hooks de plugin](https://code.claude.com/docs/en/plugins/components#hooks).

### 5.2 Campos de configuración y matchers

Forma general: `hooks.EVENTO` es un array de objetos `{ "matcher": "...", "hooks": [handler] }`. El matcher filtra el evento; no es una instrucción para el modelo. `"*"`, `""` u omitirlo seleccionan todo. Para herramientas usar `Write|Edit` o `Bash|PowerShell`; MCP usa nombres como `mcp__servidor__herramienta`. Un nombre de agente de plugin contiene `:` y conviene anclar su regex: `^audit-kit:reviewer$`. `Stop` no admite matcher: omitirlo. `FileChanged` usa nombres literales de archivos, no una regex genérica de paths. [Matchers](https://code.claude.com/docs/en/hooks#matcher-patterns).

| Handler | Campos específicos |
|---|---|
| `type: "command"` | `command` obligatorio; `args`, `async`, `asyncRewake`, `shell`, `onFailure` opcionales. |
| `type: "http"` | `url`; opcionales `headers`, `allowedEnvVars`, `onFailure`. Recibe POST con el mismo input JSON. |
| `type: "mcp_tool"` | `server`, `tool`; opcionales `input`, `onFailure`. En plugin, nombre scoped como `plugin:audit-kit:local-audit`. |
| `type: "prompt"` o `"agent"` | `prompt`; opcionales `model`, `continueOnBlock`. El input entra por `$ARGUMENTS` o se agrega si no hay placeholder. |

Comunes: `type`, `if`, `timeout`, `statusMessage`, `once`. `if` usa sintaxis de reglas de permisos y solo se evalúa en los eventos de herramienta y `PreSkillShellCommand` documentados; en otro evento, un handler con `if` no corre. `once` se respeta en hooks de frontmatter de skills, no en los de settings ni frontmatter de agentes. Timeouts en **segundos**: normalmente command/http/mcp_tool 600, prompt 30 y agent 60; hay excepciones por evento, como UserPromptSubmit y cambios de modelo —30—, MessageDisplay —10— y el presupuesto compartido de SessionEnd. [Configuración completa](https://code.claude.com/docs/en/hooks#hook-handler-fields).

`args` presente, incluso vacío, activa exec form: `command` debe ser un ejecutable, y cada elemento de `args` es un argumento sin comillas extra. Sin `args` se usa shell form. `shell` admite `bash` o `powershell` y se ignora en exec form. En Windows, `.cmd` y `.bat` no son ejecutables para exec form: invocar el script JavaScript con `node.exe` o usar shell form. [Exec y shell](https://code.claude.com/docs/en/hooks#exec-form-and-shell-form).

Un hook async devuelve su contexto después, y no puede actuar como puerta de bloqueo ni reescribir el resultado ya procesado. `asyncRewake` es una modalidad de background que despierta a Claude al salir 2; no confundirla con un hook síncrono. La salida de los hooks async tiene particularidades de entrega. [Hooks en background](https://code.claude.com/docs/en/hooks#run-hooks-in-the-background).

### 5.3 Input por stdin

Un command hook recibe **un objeto JSON por stdin**. No recibe todos los campos como argumentos ni como variables de entorno. Leer hasta EOF y parsear JSON, tolerando claves nuevas. Campos comunes:

| Campo | Tipo / condiciones |
|---|---|
| `session_id` | string, identificador de sesión. |
| `transcript_path` | string; JSONL de la conversación, cuya escritura puede ir atrasada. |
| `cwd` | string, directorio actual. |
| `hook_event_name` | string, nombre exacto del evento. |
| `prompt_id` | string opcional; ausente antes del primer input. |
| `scratchpad_dir` | string opcional; desde 2.1.257. |
| `permission_mode` | No está en todos los eventos; `default`, `plan`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`. Manual llega como `default`. |
| `effort` | Opcional, p. ej. `{"level":"high"}`, según modelo y contexto. |
| `agent_id`, `agent_type` | Según ejecución en subagente/teammate/agente de sesión; no asumir presencia. |

Solo `SessionStart` puede recibir el campo `model`, y puede omitirlo. Para cambios usar `from_model` y `to_model`. No existe una variable `$CLAUDE_MODEL` que refleje todos los cambios. Para leer el último mensaje de un Stop usar `last_assistant_message`; no inferirlo del último registro del transcript. [Input común](https://code.claude.com/docs/en/hooks#common-input-fields).

### 5.4 Exit codes y JSON de salida

| Salida recomendada | Efecto |
|---|---|
| Exit 0, stdout vacío | El hook no toma una decisión. Se mantiene el flujo normal de permisos. |
| Exit 0, un objeto JSON en stdout | Se aplican los campos válidos para ese evento. |
| Exit 2, motivo en stderr | Bloqueo o feedback según el evento; ver catálogo de §6. |
| Otro exit code, stdout vacío/texto | Error normalmente no bloqueante; `onFailure: "block"` y algunos eventos cambian esto. |

No imprimir logs en stdout junto al JSON. No agregar fences Markdown ni varios objetos NDJSON. Para diagnósticos, usar stderr. La referencia actual tiene reglas adicionales al combinar JSON válido con exit distinto de cero: por ejemplo, puede procesar ese JSON aunque el exit sea 1. Para un contrato inequívoco usar **exit 0 + JSON**, o exit 2 + stderr. `WorktreeCreate` y `WorktreeRemove` tienen contratos especiales de fallo. [Exit codes](https://code.claude.com/docs/en/hooks#exit-code-output).

Campos universales del objeto JSON:

| Campo | Semántica actual |
|---|---|
| `continue` | Default true. `false` detiene el procesamiento del agente. **No significa «seguir trabajando»**. En PreToolUse no impide por sí solo ejecutar la herramienta. Algunos eventos lo descartan. |
| `stopReason` | Mensaje para el usuario cuando `continue` es false. |
| `suppressOutput` | La referencia actual indica que no tiene efecto. |
| `systemMessage` | Mensaje para el usuario; no es el canal normal de feedback al modelo. Algunos eventos lo descartan o lo entregan de otra forma. |
| `terminalSequence` | Notificación terminal permitida —OSC/BEL restringidos—; no es contexto para el modelo. |
| `decision`, `reason` | Control top-level en los eventos que lo aceptan. La única decisión top-level actual es `"block"`; para permitir, omitirla. |
| `hookSpecificOutput` | Objeto de control específico con `hookEventName` obligatorio y campos del evento. |

Un `additionalContext` suelto en top-level no es la forma documentada. Colocarlo en `hookSpecificOutput`. Strings de contexto y mensajes tienen un tope de 10000 caracteres por campo: sobre el límite se entrega un archivo con preview, que Claude no necesariamente lee. En general stderr de un hook con exit 0 no llega al modelo. [JSON de salida](https://code.claude.com/docs/en/hooks#json-output).

### 5.5 `PostToolUse`: feedback a Claude sin bloquear

Salida exacta del hook, con exit 0:

```json
{
  "hookSpecificOutput": {
    "hookEventName": "PostToolUse",
    "additionalContext": "Se modificó un archivo TypeScript. El repositorio verifica estos cambios con npm test. La ejecución de esa verificación sigue pendiente."
  }
}
```

Claude recibe este contexto junto al resultado y lo lee en la siguiente llamada al modelo. No es necesario `decision`, `reason`, `continue` ni `systemMessage`. El texto debería informar un hecho comprobado y una acción relevante, sin fingir instrucciones del sistema. [Entrega de contexto](https://code.claude.com/docs/en/hooks#add-context-for-claude).

Ejemplo completo de `scripts/post-tool.mjs`, sin paquetes externos:

```javascript
import fs from 'node:fs';

const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const file = input.tool_input?.file_path;
if (input.hook_event_name === 'PostToolUse' &&
    typeof file === 'string' && /\.[cm]?[jt]sx?$/.test(file)) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PostToolUse',
      additionalContext: `La herramienta ${input.tool_name} terminó sobre ${file}. Revisar la verificación correspondiente antes de dar por finalizado el cambio.`
    }
  }));
}
```

`decision: "block"` en PostToolUse agrega el motivo a Claude, pero la herramienta **ya se ejecutó**. Exit 2 también permite mostrar stderr al modelo sin deshacer la acción. Para feedback normal conviene `additionalContext`. Para impedir escribir o ejecutar, corresponde `PreToolUse`. `updatedToolOutput` puede reemplazar lo que Claude ve, pero no revierte los efectos ni cambia la telemetría original. [PostToolUse](https://code.claude.com/docs/en/hooks#posttooluse).

### 5.6 `Stop`: impedir finalizar, y protección de loops

Salida exacta para pedir continuación, exit 0:

```json
{
  "decision": "block",
  "reason": "La verificación del cambio sigue pendiente. Ejecutá las comprobaciones aplicables y corregí los fallos antes de terminar."
}
```

Alternativa actual sin marcar un error de hook:

```json
{
  "hookSpecificOutput": {
    "hookEventName": "Stop",
    "additionalContext": "La comprobación del cambio sigue pendiente; completala antes de finalizar."
  }
}
```

Ambas continúan la conversación. Otra alternativa: texto equivalente en stderr y exit 2. **No agregar `continue: false`**: detiene el agente y puede prevalecer sobre el bloqueo de Stop. `continue: true` por sí solo tampoco solicita una nueva vuelta. [Control de Stop](https://code.claude.com/docs/en/hooks#stop-decision-control).

`stop_hook_active: true` indica que Claude ya está continuando por un hook de parada. Para un recordatorio acotado: si es true, salir 0 sin feedback. Si se necesita una puerta de calidad que haga varios intentos, usar un contador por sesión y condición verificable; no emitir siempre el mismo bloqueo. El runtime aplica un límite de **ocho continuaciones consecutivas** y reinicia ese contador cuando Claude llama a una herramienta. Por eso ese límite no reemplaza la protección propia: un loop con llamadas de herramientas puede persistir. El límite es ajustable con `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP`. [Input y loops](https://code.claude.com/docs/en/hooks#stop-input).

Implementación de ejemplo `scripts/stop.mjs`: el proyecto deja `.audit-kit/verification-required` mientras exista una verificación pendiente. Ese marcador es una **convención propia del ejemplo**, no un archivo especial de Claude Code.

```javascript
import fs from 'node:fs';
import path from 'node:path';

const input = JSON.parse(fs.readFileSync(0, 'utf8'));
if (input.hook_event_name !== 'Stop' && input.hook_event_name !== 'SubagentStop') {
  process.exit(0);
}
if (input.stop_hook_active === true) process.exit(0);
if (typeof input.cwd !== 'string') process.exit(0);

const marker = path.join(input.cwd, '.audit-kit', 'verification-required');
if (!fs.existsSync(marker)) process.exit(0);

process.stdout.write(JSON.stringify({
  decision: 'block',
  reason: 'Existe .audit-kit/verification-required: completá la verificación que representa y eliminá el marcador solamente cuando esté resuelta. Si no puede resolverse, explicá el impedimento.'
}));
```

Este ejemplo pide como máximo una continuación: deliberadamente permite la salida siguiente aunque la condición no se resuelva. Para una política más estricta hay que implementar intentos limitados y estado de validación real; borrar el marcador por sí solo no demuestra que hayan pasado tests. `SubagentStop` acepta el mismo control, pero el feedback va al **subagente**. Para feedback al padre tras delegación, usar PostToolUse sobre `Agent`. [SubagentStop](https://code.claude.com/docs/en/hooks#subagentstop).

`Stop` no se dispara por una interrupción del usuario; los errores de API disparan `StopFailure`. Ningún Stop hook garantiza progreso contra interrupciones, permisos, errores o condiciones imposibles.

### 5.7 Otros controles JSON exactos

Negar una herramienta antes de ejecutarla:

```json
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "Esta operación escribe fuera del directorio permitido."
  }
}
```

`PreToolUse` permite `allow`, `deny`, `ask`, `defer`; `defer` requiere el modo no interactivo aplicable. También `updatedInput` —reemplaza el objeto completo, incluir campos que se conservan— y `additionalContext`. Precedencia de decisiones concurrentes: deny > defer > ask > allow. Un allow no elimina las reglas deny/ask existentes. No copiar patrones antiguos con `decision: "approve"`/`"deny"` para implementaciones nuevas. [PreToolUse](https://code.claude.com/docs/en/hooks#pretooluse-decision-control).

Negar una solicitud de permiso tiene **otra estructura**:

```json
{
  "hookSpecificOutput": {
    "hookEventName": "PermissionRequest",
    "decision": {
      "behavior": "deny",
      "message": "La operación requiere una autorización que este hook no concede.",
      "interrupt": false
    }
  }
}
```

Con `behavior: "allow"` admite `updatedInput` y `updatedPermissions`. Las actualizaciones tienen `type` —`addRules`, `replaceRules`, `removeRules`, `setMode`, `addDirectories`, `removeDirectories`— y `destination` —`session`, `localSettings`, `projectSettings`, `userSettings`— junto a sus datos. **Exit 2 no es una denegación de PermissionRequest.** [PermissionRequest](https://code.claude.com/docs/en/hooks#permissionrequest).

Rechazar un prompt:

```json
{ "decision": "block", "reason": "Falta identificar el proyecto sobre el que se solicita trabajar." }
```

Detener el agente —operación distinta de bloquear que se detenga—:

```json
{ "continue": false, "stopReason": "La sesión necesita intervención del usuario." }
```

Los hooks HTTP devuelven 2xx más ese mismo objeto JSON; un HTTP 403 o 500 no constituye por sí solo una denegación del flujo. `onFailure: "block"` puede cerrar el paso ante error/timeout en los eventos admitidos. La referencia documenta una salvedad de Windows sin Git Bash: no confiar en `onFailure` para remediar automáticamente un comando que nunca arrancó; revisar su contrato y usar exec form con un ejecutable real. [HTTP y fallos](https://code.claude.com/docs/en/hooks#http-response-handling), [onFailure](https://code.claude.com/docs/en/hooks#block-the-action-when-a-hook-fails).

Los hooks `prompt`/`agent` tienen una respuesta del evaluador diferente, por ejemplo `{"ok":false,"reason":"Faltan tests"}`. Ese formato no reemplaza el JSON de un command hook. En eventos como PostToolUse, `continueOnBlock: true` cambia la conducta de `ok: false`; para feedback determinista usar el command hook anterior. `impossible: true` tiene un significado específico en prompt hooks de Stop/SubagentStop. [Respuesta de prompt hooks](https://code.claude.com/docs/en/hooks#response-schema).

## 6. Catálogo completo de eventos de hooks

La referencia consultada enumera **34 eventos**. La tabla indica el input específico además del sobre común de §5.3. «Exit 2» describe la salida simple con stderr, sin mezclar `continue: false` ni JSON contradictorio. Los ejemplos completos de stdin están en el apéndice A. [Lifecycle y eventos oficiales](https://code.claude.com/docs/en/hooks#hook-events).

| Evento | Momento / matcher | Input específico | Control y exit 2 |
|---|---|---|---|
| `SessionStart` | Inicia/reanuda; source `startup`, `resume`, `clear`, `compact`, `fork` | `source`; opcionales `model`, `agent_type`, `session_title`, métricas de reanudación | No bloquea. Contexto con additionalContext o stdout exit 0. Admite initialUserMessage, sessionTitle, watchPaths, reloadSkills. Exit 2 solo aviso al usuario. |
| `Setup` | CLI de init/maintenance; matcher `init`/`maintenance` | `trigger` | Solo command; efectos laterales, sin decisión. Exit code ignorado. |
| `InstructionsLoaded` | Se cargan instrucciones; matcher load_reason | `file_path`, `memory_type`, `load_reason`; opcionales `globs`, `trigger_file_path`, `parent_file_path` | Observación; sin bloqueo, exit ignorado. |
| `UserPromptSubmit` | Antes de procesar un prompt; sin matcher | `prompt`, `session_title` opcional | decision:block o exit 2 rechazan prompt; contexto con additionalContext/stdout 0. No reemplaza el prompt. |
| `UserPromptExpansion` | Se expande slash command; matcher command_name | `expansion_type`, `command_name`, `command_args`, `command_source`, `prompt` | decision:block o exit 2 impiden expansión; admite contexto. |
| `PreSkillShellCommand` | Antes de shell inyectado por skill; Bash/PowerShell | `tool_name`, `tool_input.command`, `tool_use_id`, `command_name`, `command_source`, `invoked_by` | Puede impedir el comando, no aprobarlo ni cambiarlo. Exit 2 o deny lo bloquean; la skill sigue sin esa salida. |
| `MessageDisplay` | Se muestra texto del asistente; sin matcher | `turn_id`, `message_id`, `index`, `final`, `delta` | hookSpecificOutput.displayContent cambia solo pantalla. Exit 2 conserva original. No cambia transcript/contexto. |
| `PreToolUse` | Antes de herramienta; matcher tool_name | `tool_name`, `tool_input`, `tool_use_id`; `mcp_server` si MCP | permissionDecision, updatedInput, additionalContext; exit 2 impide llamada. |
| `PermissionRequest` | Se necesita decisión de permiso; matcher tool_name | `tool_name`, `tool_input`, `permission_suggestions` opcional | decision.behavior allow/deny. Exit 2 no se interpreta como decisión. |
| `PermissionDenied` | Denegación de auto mode; matcher tool_name | `tool_name`, `tool_input`, `tool_use_id`, `reason`; MCP cuando aplica | Solo retry:true propone reintento; no revierte denegación. Exit/stderr ignorados. Retry se ignora si no hubo verdict del clasificador. |
| `PostToolUse` | Tras llamada; matcher tool_name | `tool_name`, `tool_input`, `tool_response`, `tool_use_id`, `duration_ms` opcional; MCP cuando aplica | additionalContext, updatedToolOutput, classifierContext; decision:block/exit 2 aportan feedback, no deshacen herramienta. |
| `PostToolUseFailure` | Tras fallo; matcher tool_name | `tool_name`, `tool_input`, `tool_use_id`, `error`, `is_interrupt` y `duration_ms` opcionales | additionalContext; exit 2 muestra stderr al modelo, sin deshacer fallo. |
| `PostToolBatch` | Tras lote paralelo, antes de siguiente modelo; sin matcher | `tool_calls` array | additionalContext una vez; decision:block/exit 2 detienen loop antes de siguiente request. |
| `Notification` | Notificación; matcher notification_type | `message`, `notification_type`; puede haber `title` y datos por tipo | Sin decisión; salida habitual descartada. terminalSequence para notificación. |
| `SubagentStart` | Nace subagente; matcher agent_type | `agent_id`, `agent_type` | additionalContext al subagente, sin bloqueo; exit 2 aviso al usuario en transcript del subagente. |
| `SubagentStop` | Finaliza subagente; matcher agent_type | `stop_hook_active`, `agent_id`, `agent_type`, `agent_transcript_path`, `last_assistant_message`, arrays de tareas/crons | Igual a Stop, feedback al subagente. Exit 2/decision:block impiden finalizarlo. |
| `TaskCreated` | Se crea tarea; sin matcher | `task_id`, `task_subject`, `task_description`, `teammate_name`, `team_name` según contexto | Exit 2/decision:block revierten creación y devuelven mensaje a Claude. continue:false ignorado. |
| `TaskCompleted` | Se marca tarea terminada; sin matcher | Campos de tarea, teammate y agent_id cuando aplican | Exit 2/decision:block mantienen tarea abierta. En TaskUpdate, continue:false se ignora. |
| `Stop` | Termina respuesta principal; sin matcher | `stop_hook_active`, `last_assistant_message`, `background_tasks`, `session_crons` | decision:block/exit 2 o additionalContext solicitan continuación. |
| `StopFailure` | Termina por error API; matcher error | `error`, `error_details`, `last_assistant_message` | Sin recuperación por decisión; output/exit ignorados salvo terminalSequence. |
| `TeammateIdle` | Teammate va a quedar inactivo; sin matcher | `teammate_name`, `team_name`, `agent_id` cuando aplica | Exit 2/decision:block lo mantienen trabajando; continue:false lo deja inactivo. |
| `ConfigChange` | Cambia config; matcher source | `source`, `file_path` | Exit 2/decision:block evitan aplicar cambio, excepto policy_settings. reason no se muestra; systemMessage/continue descartados. |
| `CwdChanged` | Cambia cwd; sin matcher | `old_cwd`, `new_cwd` | No puede bloquear; watchPaths actualiza vigilancia, systemMessage con entrega limitada. |
| `DirectoryAdded` | Se agrega directorio; matcher source | `directory`, `source` | Efectos laterales; no bloquea directorio ya agregado. |
| `FileChanged` | Archivo vigilado cambia; matcher de nombres | `file_path`, `event`: change/add/unlink | No bloquea cambio; watchPaths, systemMessage limitado. |
| `WorktreeCreate` | Crea worktree; sin matcher | `name` | Reemplaza creación Git normal. Command imprime path absoluto; fallo o falta de path impide crear. |
| `WorktreeRemove` | Limpia worktree creado con hook; sin matcher | `worktree_path` | Cualquier exit no cero falla si la carpeta sigue existiendo; JSON descartado. |
| `PreCompact` | Antes de compactar; matcher trigger manual/auto | `trigger`, `custom_instructions` —string o null— | Exit 2/decision:block pueden bloquear compactación. Stdout 0 sin bloqueo aporta instrucciones al resumen. |
| `PostCompact` | Compactación lista; matcher trigger | `trigger`, `compact_summary` | Efectos laterales; no bloquea compactación que ya ocurrió. |
| `PreModelSwitch` | Antes de cambio solicitado; matcher modelo destino | `from_model`, `to_model`, `requested_model`, `source`, métricas | permissionDecision allow/deny/ask o decision:block; exit 2 y timeout cancelan cambio. |
| `PostModelSwitch` | Cambió modelo; matcher destino | Mismos campos, source añade auto/resume | additionalContext/stdout 0 para siguiente request; no bloquea cambio. |
| `Elicitation` | MCP solicita respuesta; matcher mcp_server_name | `mcp_server_name`, `message`, `mode`; requested_schema en form, url/elicitation_id en url según petición | action accept/decline/cancel, content; exit 2 declina sin diálogo. |
| `ElicitationResult` | Antes de enviar respuesta a MCP; matcher servidor | `mcp_server_name`, `action`, `content`, `mode`; elicitation_id si aplica | Puede cambiar action/content; exit 2 convierte a decline. |
| `SessionEnd` | Fin de sesión; matcher reason | `reason` | Cleanup; no puede impedir fin. Exit 2 aviso al usuario. |

### 6.1 Valores adicionales y límites por evento

`InstructionsLoaded.memory_type`: `User`, `Project`, `Local`, `Managed`; `load_reason`: `session_start`, `nested_traversal`, `path_glob_match`, `include`, `compact`. `ConfigChange.source`: `user_settings`, `project_settings`, `local_settings`, `policy_settings`, `skills`. Cambios de managed settings entregados por servidor no disparan ConfigChange. [InstructionsLoaded](https://code.claude.com/docs/en/hooks#instructionsloaded), [ConfigChange](https://code.claude.com/docs/en/hooks#configchange).

`SessionEnd.reason`: `clear`, `resume`, `logout`, `prompt_input_exit`, `other`. `StopFailure.error`: `rate_limit`, `authentication_failed`, `oauth_org_not_allowed`, `account_on_hold`, `billing_error`, `invalid_request`, `model_not_found`, `server_error`, `max_output_tokens`, `cloud_credential_error`, `unknown`. Un 529 se informa como server_error. [SessionEnd](https://code.claude.com/docs/en/hooks#sessionend), [StopFailure](https://code.claude.com/docs/en/hooks#stopfailure).

`Notification.notification_type` documentados: `permission_prompt`, `idle_prompt`, `auth_success`, `auth_storage_failure`, `elicitation_dialog`, `elicitation_url_dialog`, `elicitation_complete`, `elicitation_response`, `agent_needs_input`, `agent_completed`, `quota_auto_resume_fired`, `quota_auto_resume_stale`, `quota_auto_resume_disabled`, `plugin_notification`. Son categorías de notificación, no eventos de hooks adicionales. [Notification](https://code.claude.com/docs/en/hooks#notification).

`PreModelSwitch.source`: `command`, `picker`, `sdk`; PostModelSwitch agrega `auto`, `resume`. Los modelos tienen identificadores variables; no hardcodear un inventario de modelos en el plugin. El hook previo no admite defer, updatedInput ni additionalContext. [Cambios de modelo](https://code.claude.com/docs/en/hooks#premodelswitch).

`PreSkillShellCommand.invoked_by`: `user`, `claude`, `other`; `command_source` puede ser `userSettings`, `projectSettings`, `policySettings`, `plugin`, `builtin`. Se dispara después de que pase el chequeo de permisos de los comandos inyectados. Para una política de comandos completa, cubrir además PreToolUse. [PreSkillShellCommand](https://code.claude.com/docs/en/hooks#preskillshellcommand).

`background_tasks` y `session_crons` de Stop/SubagentStop pueden estar vacíos o no estar disponibles. Tareas: `id`, `type`, `status`, `description` y opcionales `command`, `agent_type`, `server`, `tool`, `name` según tipo. Crons: `id`, `schedule`, `recurring`, `prompt`. Los arrays de SubagentStop corresponden a la sesión padre. `team_name` está deprecado en los eventos de tareas/teammates. [Stop input](https://code.claude.com/docs/en/hooks#stop-input), [SubagentStop input](https://code.claude.com/docs/en/hooks#subagentstop-input).

No todos los eventos admiten todos los handlers: Setup solo command; SessionStart command y mcp_tool, con el servidor aún indisponible al arranque inicial. Los prompt/agent hooks se limitan a eventos que la referencia enumera. No asumir que un hook HTTP o un evaluador LLM puede sustituir cualquiera de los ejemplos anteriores. [MCP hooks](https://code.claude.com/docs/en/hooks#mcp-tool-hook-fields), [prompt hooks](https://code.claude.com/docs/en/hooks#prompt-based-hooks).

## 7. Skills y comandos de plugin

### 7.1 `SKILL.md` y todos sus campos documentados

La primera línea debe ser `---`; luego YAML y otro `---`; el cuerpo es Markdown. En Claude Code todos los campos son opcionales; se recomienda description. Un YAML mal formado puede dejar la skill cargada sin sus campos. Los nombres desconocidos se ignoran: **escribir exactamente los guiones y underscores documentados**. [Frontmatter de skills](https://code.claude.com/docs/en/skills#frontmatter-reference).

| Campo | Uso |
|---|---|
| `name` | Nombre de comando; en plugin sustituye el segmento final, conservando namespace. Default nombre de carpeta. |
| `description` | Qué hace y cuándo usarla. Es el mecanismo principal para selección del modelo. |
| `when_to_use` | Contexto adicional para activación; se agrega a description. La lista de skills recorta el conjunto a 1536 caracteres. |
| `argument-hint` | Ayuda de argumentos en autocompletado. |
| `arguments` | Nombres de argumentos posicionales, string separado por espacios o lista YAML. |
| `disable-model-invocation` | Boolean, default false. True deja la activación manual y evita invocación autónoma y precarga en subagentes; también afecta tareas programadas que invocan skills. |
| `user-invocable` | Boolean, default true. False oculta y deshabilita invocación directa del usuario; Claude puede invocarla. |
| `allowed-tools` | Herramientas preaprobadas durante el turno de invocación; string con espacios/comas o lista YAML. No es una allowlist que elimine todas las otras herramientas. |
| `disallowed-tools` | Herramientas que se retiran mientras está activa; mismo formato. |
| `model` | Modelo del turno al invocar directamente, o del subagente con context:fork; alias/ID/inherit. Las restricciones de sesión pueden prevalecer. |
| `effort` | low/medium/high/xhigh/max, según modelo; para turno o fork. |
| `context` | `fork` para ejecutar en contexto de subagente. |
| `agent` | Tipo de subagente cuando context es fork. |
| `background` | Solo context:fork; default true. False espera su resultado en el turno. |
| `hooks` | Mapa de hooks registrado al invocar la skill y mantenido por el resto de la sesión; revisar límites del frontmatter. |
| `paths` | Globs que activan la skill por archivos; string con comas o lista. |
| `shell` | bash/powershell para comandos de contexto dinámico. |
| `metadata` | Mapa YAML propio sin efectos de runtime. |
| `license` | Aceptado; metadato del estándar Agent Skills. |
| `compatibility` | Requisitos de entorno como texto de hasta 500 caracteres; no instala dependencias ni impone restricciones. |

Ejemplo `skills/review/SKILL.md`:

```markdown
---
name: review
description: Revisa cambios de código y señala errores concretos. Usar cuando se pide revisar un diff.
argument-hint: "[ruta]"
arguments: [target]
disable-model-invocation: false
user-invocable: true
allowed-tools: [Read, Glob, Grep, "Bash(git diff *)"]
disallowed-tools: [Write, Edit]
model: inherit
---

Revisá $target. Si no se proporciona una ruta, revisá el diff actual.
Identificá problemas con archivo, línea, impacto y evidencia.
No modifiques archivos. Consultá la guía de ${CLAUDE_PLUGIN_ROOT}/references/review.md si hace falta.
```

Otra skill para delegar revisión en un subagente:

```markdown
---
name: deep-review
description: Ejecuta una revisión profunda y devuelve hallazgos.
disable-model-invocation: true
context: fork
agent: Explore
background: false
---

Investigá $ARGUMENTS y devolvé hallazgos concretos con evidencia.
```

`allowed-tools` concede permisos acotados; no amplía lo prohibido por reglas o políticas administradas. Para restringir la disponibilidad usar `disallowed-tools` o un agente con `tools` limitado. [Preaprobar herramientas](https://code.claude.com/docs/en/skills#pre-approve-tools-for-a-skill).

Una skill de plugin normalmente se invoca como `/audit-kit:review`. Puede tener alias corto si no hay colisión, pero documentar el namespace es más estable. En la referencia actual, `name: fancy` en `skills/review/SKILL.md` produce `/audit-kit:fancy`. Las skills se seleccionan por descripción; poner toda la documentación larga en description desperdicia contexto. [Nombre de skills](https://code.claude.com/docs/en/skills#how-a-skill-gets-its-command-name).

### 7.2 Sustituciones y contexto dinámico

`$ARGUMENTS`: argumentos completos; `$ARGUMENTS[0]` o `$0`: primero; `$1`: segundo —**índice desde cero**, no la semántica de shell—. `arguments: [target, format]` habilita `$target` y `$format`. Otras sustituciones documentadas incluyen `${CLAUDE_SESSION_ID}`, `${CLAUDE_EFFORT}`, `${CLAUDE_SKILL_DIR}`, `${CLAUDE_PROJECT_DIR}` y los placeholders de plugin de §10. [Sustituciones](https://code.claude.com/docs/en/skills#available-string-substitutions).

La sintaxis de comando inyectado es, por ejemplo, `` !`git diff --stat` ``. Se ejecuta al cargar la skill y su salida se incorpora al cuerpo: no es una tool call decidida posteriormente por Claude. Por eso existe `PreSkillShellCommand`. Los comandos requieren permisos y pueden deshabilitarse por settings. Evitar interpolar input del usuario sin tratarlo como dato. [Contexto dinámico](https://code.claude.com/docs/en/skills#inject-dynamic-context).

No asumir portabilidad de todo este frontmatter fuera de Claude Code: otros productos o la Skills API pueden aceptar solo el subconjunto estándar `name`, `description`, `allowed-tools`, `license`, `compatibility`, `metadata`. [Uso fuera de Claude Code](https://code.claude.com/docs/en/skills#using-skill-frontmatter-outside-claude-code).

### 7.3 `commands/*.md`

Comando legado válido, `commands/about.md`:

```markdown
---
description: Describe las herramientas de revisión del equipo
argument-hint: "[tema]"
allowed-tools: [Read, Grep]
disable-model-invocation: true
---

Explicá el tema $ARGUMENTS usando la documentación de este plugin.
```

Se invoca como `/audit-kit:about`. Los comandos Markdown usan los campos de skills; en el manifiesto su mapa inline usa camelCase (`allowedTools`, `argumentHint`). No existe que declarar cada comando si se usa la carpeta estándar y no se sobrescribe su scan. `slash-commands` redirige actualmente a skills. [Componentes de comandos](https://code.claude.com/docs/en/plugins/components), [skills, antes slash commands](https://code.claude.com/docs/en/slash-commands).

## 8. Agentes y output styles

### 8.1 Frontmatter de agentes

`agents/reviewer.md`:

```markdown
---
name: reviewer
description: Revisa cambios y encuentra fallos verificables. Usar después de modificar lógica o contratos.
tools: [Read, Glob, Grep, Bash]
disallowedTools: [Write, Edit]
model: sonnet
effort: high
maxTurns: 20
color: cyan
---

Sos un revisor de código. Inspeccioná el cambio y verificá los supuestos relevantes.
Informá solamente hallazgos accionables con evidencia. No modifiques archivos.
```

Campos documentados generales: `name`, `description`, `tools`, `disallowedTools`, `model`, `permissionMode`, `maxTurns`, `autoCompactWindow`, `skills`, `mcpServers`, `hooks`, `memory`, `background`, `omitClaudeMd`, `effort`, `isolation`, `color`, `initialPrompt`, `experimental.cacheTtl`. En las definiciones generales name y description se exigen; en agentes de plugin un name ausente puede tomar el filename. Los nombres multivocabulario usan **camelCase**, salvo el mapa experimental. [Frontmatter de subagentes](https://code.claude.com/docs/en/sub-agents#frontmatter-reference).

| Campo | Valores / efecto |
|---|---|
| `tools`, `disallowedTools` | String con comas o lista. tools omiso hereda herramientas disponibles para subagentes. Un specifier en disallowedTools quita la herramienta completa. |
| `model` | Alias como sonnet/opus/haiku, ID de modelo o inherit. Resolver en la versión actual, sin fijar una lista eterna de modelos. |
| `maxTurns` | Limita turnos; salida puede marcarse parcial y luego reanudarse. |
| `autoCompactWindow` | Entero de al menos 100000 tokens; desde 2.1.296. |
| `skills` | Lista de skills cuyo contenido se precarga. |
| `memory` | user/project/local para persistencia. |
| `background` | true fuerza background. |
| `omitClaudeMd` | Omite instrucciones de usuario/proyecto/local al iniciar el subagente, con excepciones administradas. |
| `isolation` | Único valor: worktree. |
| `color` | red/blue/green/yellow/purple/orange/pink/cyan. |
| `experimental.cacheTtl` | 5m/1h, con restricciones del proveedor y cuenta. |

**En agentes distribuidos por plugins se ignoran `permissionMode`, `hooks`, `mcpServers` e `initialPrompt`.** Para agregar hooks o MCP, usar los componentes del plugin. Copiar un ejemplo de agente local con esos campos puede producir un plugin que carga y no hace lo esperado. [Reglas de agentes de plugin](https://code.claude.com/docs/en/plugins/components#frontmatter-fields-in-plugin-agents).

Namespace: `audit-kit:reviewer`; la invocación explícita documentada es `@agent-audit-kit:reviewer`. Subcarpetas añaden segmentos: `agents/review/security.md` → `audit-kit:review:security`; una ruta explícita en `agents` elimina esos segmentos de carpeta. [Agentes de plugin](https://code.claude.com/docs/en/plugins/components#agents).

### 8.2 Output styles

Archivo `output-styles/concise.md`:

```markdown
---
name: concise
description: Respuestas breves con resultados y evidencia
keep-coding-instructions: true
force-for-plugin: false
---

Respondé en español. Presentá primero el resultado y después la evidencia necesaria.
Usá párrafos breves y evitá preámbulos.
```

Todos los campos son opcionales. `name` default filename; description se muestra al elegir; `keep-coding-instructions` default false conserva, al poner true, las instrucciones de ingeniería que de otro modo se reemplazan. `force-for-plugin: true` aplica automáticamente y prevalece sobre outputStyle del usuario; si varios plugins lo fuerzan, gana el primero cargado. Evitar forzarlo sin una necesidad clara. Se elige con `/output-style audit-kit:concise` o `/config`; los cambios de archivos de estilos pueden requerir reinicio. [Output styles](https://code.claude.com/docs/en/output-styles).

## 9. Opciones configurables por el usuario

### 9.1 Esquema completo de `userConfig`

Es **camelCase en el manifiesto**. Cada clave identifica una opción con letras, dígitos y underscores, sin empezar por dígito. No confundir con `user_config` de un bundle MCP ni con el placeholder `${user_config.KEY}`. [Configuración de usuario](https://code.claude.com/docs/en/plugins/manifest-reference#user-configuration).

| Propiedad de opción | Tipo / regla |
|---|---|
| `type` | Obligatorio: string/number/boolean/directory/file. |
| `title` | String obligatorio, etiqueta visible. |
| `description` | String obligatorio, ayuda. |
| `required` | Boolean opcional. |
| `default` | String, number, boolean o array de strings apropiado al tipo. |
| `options` | Lista de strings para picker; solo type:string no multiple ni sensitive. Desde 2.1.271. |
| `multiple` | Boolean; permite lista de strings en type:string. |
| `sensitive` | Boolean; enmascara y usa almacenamiento de credenciales. |
| `min`, `max` | Límites numéricos para number. |

Con options, usar default entre las opciones o required:true. Las etiquetas son de 1 a 64 caracteres. Una versión anterior a 2.1.271 no puede cargar esas opciones. Los objetos son estrictos; inventar propiedades como `enum`, `label` o `secret` no es equivalente. [Opciones fijas](https://code.claude.com/docs/en/plugins/manifest-reference#limit-a-field-to-fixed-options).

Fragmento de manifiesto completo para configuración:

```json
{
  "userConfig": {
    "mode": {
      "type": "string",
      "title": "Modo de revisión",
      "description": "Profundidad elegida por el usuario",
      "options": ["quick", "full"],
      "default": "quick"
    },
    "max_findings": {
      "type": "number",
      "title": "Máximo de hallazgos",
      "description": "Cantidad máxima de resultados",
      "min": 1,
      "max": 50,
      "default": 10
    },
    "enabled": {
      "type": "boolean",
      "title": "Habilitar feedback",
      "description": "Activa las recomendaciones del plugin",
      "default": true
    },
    "project_directory": {
      "type": "directory",
      "title": "Directorio de trabajo",
      "description": "Directorio elegido por el usuario"
    },
    "policy_file": {
      "type": "file",
      "title": "Política de revisión",
      "description": "Archivo con criterios del equipo"
    },
    "ignored_patterns": {
      "type": "string",
      "title": "Patrones ignorados",
      "description": "Lista de patrones que el plugin interpreta",
      "multiple": true,
      "default": ["generated/**"]
    },
    "api_token": {
      "type": "string",
      "title": "Token de API",
      "description": "Credencial para el servicio de revisión",
      "required": true,
      "sensitive": true
    }
  }
}
```

`directory` o `file` no conceden por sí mismos permisos para leer/escribir fuera del workspace. La semántica de `ignored_patterns` es propia del plugin: Claude Code solo almacena la lista.

### 9.2 Cómo configura el usuario

La UI solicita valores al habilitar/configurar; se puede entrar por `/plugin` → Installed → plugin → Configure. Las opciones no sensibles y no múltiples también aparecen en `/config` en versiones compatibles. CLI actual:

```bash
claude plugin install audit-kit@equipo-plugins --config mode=full
claude plugin configure audit-kit@equipo-plugins
claude plugin configure audit-kit@equipo-plugins --json
claude plugin configure audit-kit@equipo-plugins --values-stdin < values.json
```

`configure` requiere el ID completo y existe desde 2.1.285. El archivo `values.json` usa **strings de una línea**, incluso para valores convertidos luego por el tipo:

```json
{ "mode": "full", "max_findings": "12", "enabled": "true" }
```

Los valores omitidos se conservan; si una clave o valor es inválido, el comando rechaza el conjunto sin guardar nada. Reiniciar según lo que indique el CLI. Para secretos conviene stdin y evitar argumentos que queden en shell history. [plugin configure](https://code.claude.com/docs/en/plugins/cli-reference#plugin-configure).

### 9.3 Persistencia y uso

Forma de settings para valores no sensibles —la escribe Claude Code—:

```json
{
  "pluginConfigs": {
    "audit-kit@equipo-plugins": {
      "options": {
        "mode": "full",
        "max_findings": 12,
        "enabled": true
      }
    }
  }
}
```

`pluginConfigs` se lee de scope **user o managed**; las entradas de proyecto y local se ignoran para impedir que un repo clonado suministre opciones que se interpolan en ejecutables. Puede incluir un mapa `mcpServers` con valores propios de servidores bundle. Los secretos no van a options: en macOS usa Keychain, con fallback a `~/.claude/.credentials.json`; en plataformas sin keychain compatible usa ese archivo de credenciales. Por eso no hay garantía universal de «todos los secretos en un llavero cifrado del sistema». [pluginConfigs y almacenamiento](https://code.claude.com/docs/en/settings-reference#pluginconfigs).

Consumo de una opción:

- `${user_config.mode}` se sustituye en configuración MCP/LSP, exec-form hooks y contenido de skills/agentes. En texto de skills/agentes los valores sensibles se reemplazan por un placeholder.
- Los procesos de hooks reciben `CLAUDE_PLUGIN_OPTION_MODE`, `CLAUDE_PLUGIN_OPTION_API_TOKEN`, etc.; la clave se transforma a uppercase. En Node se lee `process.env.CLAUDE_PLUGIN_OPTION_MODE`.
- Un hook shell-form **rechaza** `${user_config.*}` en command; leer la variable de entorno o usar exec form. También lo rechazan los comandos de monitores y MCP headersHelper. Los monitores no reciben `CLAUDE_PLUGIN_OPTION_*`.

Ejemplo de handler exec form:

```json
{
  "type": "command",
  "command": "node",
  "args": ["${CLAUDE_PLUGIN_ROOT}/scripts/check.mjs", "${user_config.mode}"]
}
```

No hacer `eval`, `exec` ni construir shell con el valor recibido. Recibirlo como argumento solo evita el reparseo inicial; el script aún debe tratarlo como dato. [Interpolación y shell](https://code.claude.com/docs/en/plugins/manifest-reference#reference-a-saved-value).

Los archivos `.claude/<plugin>.local.md` usados por algunos plugins son **configuraciones propias de esos plugins**, no el esquema nativo actual de opciones. Pueden servir para convenciones adicionales, pero requieren parser y documentación propios y no reemplazan userConfig.

### 9.4 Settings de Claude Code y precedencia

No confundir el manifiesto del plugin, sus opciones userConfig y los settings generales del cliente. Para los settings, el orden general de mayor a menor prioridad es managed, JSON de `--settings`, `.claude/settings.local.json`, `.claude/settings.json`, `~/.claude/settings.json`. Hay excepciones y restricciones por clave: pluginConfigs no se toma de archivos de repositorio. `~/.claude.json` contiene estado/configuración global propia y no es el manifiesto de plugins. [Archivos y precedencia](https://code.claude.com/docs/en/settings).

Claves relacionadas que pueden afectar si funciona un plugin: `enabledPlugins`, `extraKnownMarketplaces`, `pluginConfigs`, `strictKnownMarketplaces`, `blockedMarketplaces`, `strictPluginOnlyCustomization`, `allowManagedHooksOnly`, `disableAllHooks`, `allowedHttpHookUrls`, `disableSkillShellExecution`, `permissions`, `outputStyle`, `agent`. Cada una tiene scopes y semántica propios; el manifiesto de un plugin no puede apropiarse de toda esa configuración. [Referencia de settings](https://code.claude.com/docs/en/settings-reference).

Ejemplo de settings de usuario/proyecto para arrancar con un agente de un plugin ya instalado y habilitado:

```json
{ "agent": "audit-kit:reviewer" }
```

Esto selecciona el agente de la sesión; no es lo mismo que `agents` del manifiesto, que declara archivos de subagentes. [Setting agent](https://code.claude.com/docs/en/settings-reference#agent).

**Sobre `settings.json` en la raíz del plugin:** el changelog oficial documentó defaults distribuidos por plugins en 2.1.49. La referencia actual de componentes/manifiesto que se pudo leer no ofrece un esquema vigente de ese archivo como mecanismo general para enviar cualquier setting. La continuidad exacta de defaults vía ese archivo en 2.1.333 queda **[no verificada]**; no se usó como fundamento de los ejemplos actuales. Hay un cambio sí confirmado: **`subagentStatusLine` se eliminó en 2.1.323**. No recomendarlo a partir de ejemplos o issues de meses anteriores. Esto no implica que `statusLine`, otra opción distinta, haya sido eliminada. [Changelog oficial, leído en raw](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md).

### 9.5 Comandos de administración disponibles

Además de los comandos de contenido `/audit-kit:review`, la CLI 2.1.333 inspeccionada expone estos subcomandos de `claude plugin`:

| Comando | Para qué sirve |
|---|---|
| `init` / `new` | Scaffolding de plugin. |
| `install` / `i`, `uninstall` / `remove` | Instalar o quitar. Uninstall puede eliminar DATA y opciones según su alcance y flags. |
| `enable`, `disable` | Cambiar habilitación. |
| `update` | Obtener una versión nueva. |
| `list` | Inventario instalado; `--json` para herramientas. |
| `details` | Componentes y costo de contexto proyectado. |
| `configure` | Ver/guardar opciones de usuario. |
| `validate` | Validación estructural y de contenido admitida por esa versión. |
| `eval`, `eval init` | Ejecutar o crear casos de evaluación. |
| `tag` | Crear tag de release validando coherencia. |
| `prune` / `autoremove` | Quitar dependencias auto-instaladas que dejaron de ser necesarias. |
| `restore-set-aside` | Recuperar o descartar opciones apartadas por sustitución de origen administrado. |
| `test` | Tests de un mod; no sustituye evals del plugin. |
| `marketplace add/list/remove/update` | Gestionar catálogos. |

En sesión, `/plugin` abre la administración y `/reload-plugins` recarga los componentes admitidos. No asumir que todos los subcomandos CLI tienen un slash command idéntico. Confirmar flags con `claude plugin <comando> --help`. [Referencia de comandos](https://code.claude.com/docs/en/plugins/cli-reference).

## 10. `${CLAUDE_PLUGIN_ROOT}` y `${CLAUDE_PLUGIN_DATA}`

| Variable | Contenido y ciclo de vida |
|---|---|
| `CLAUDE_PLUGIN_ROOT` | Ruta absoluta a la versión instalada. Puede cambiar al actualizar. Para scripts y recursos distribuidos. No persistir estado ahí. |
| `CLAUDE_PLUGIN_DATA` | Directorio persistente bajo `~/.claude/plugins/data/<id>/`, creado al primer uso y conservado entre actualizaciones. Se sanitiza el ID reemplazando cada carácter que no sea letra/dígito/underscore/guion por guion. Se elimina normalmente al desinstalar la última instalación salvo las excepciones como `--keep-data`. |
| `CLAUDE_PROJECT_DIR` | Raíz del proyecto. Distinta de la raíz del plugin y del cwd actual. |

Ejemplo de ID: `audit-kit@equipo-plugins` → directorio `audit-kit-equipo-plugins`. Si se usa un directorio de configuración alternativo, respetar el root de plugins que calcula Claude Code; preferir el placeholder a reconstruir `~/.claude` manualmente. [Variables](https://code.claude.com/docs/en/plugins/manifest-reference#environment-variables), [ubicaciones de carga](https://code.claude.com/docs/en/plugins/loading#find-plugins-on-disk).

| Componente | Sustitución en campos | Entorno de proceso |
|---|---|---|
| Hooks command | command y args | ROOT, DATA, PROJECT_DIR y opciones de usuario. |
| Monitores | command | No exporta automáticamente las variables de plugin. |
| MCP stdio | command, args, env | ROOT, DATA, PROJECT_DIR. |
| MCP HTTP/SSE/WS | url, headers, headersHelper | No aplica un proceso stdio propio. |
| LSP | command, args, env, workspaceFolder | ROOT, DATA, PROJECT_DIR. |
| Skills/comandos/agentes | Cuerpo Markdown | Sustitución textual, no exporta entorno al Bash tool. |

Las variables del plugin **no están automáticamente en el entorno de una llamada Bash que Claude decida ejecutar**, ni en el subagente. Para esas instrucciones escribir `${CLAUDE_PLUGIN_ROOT}` en el cuerpo Markdown y dejar que Claude Code lo sustituya al cargarlo. [Dónde resuelve cada variable](https://code.claude.com/docs/en/plugins/manifest-reference#where-each-variable-resolves).

En exec form, cada path ocupa un elemento de args sin comillas extra. En shell form y monitores, envolver el placeholder en dobles comillas. En Windows se suelen sustituir rutas con `/`, pero exec form y PowerShell conservan separadores nativos. No usar comparaciones de paths sensibles a `/` frente a `\` sin normalización. [Quoting](https://code.claude.com/docs/en/plugins/manifest-reference#quoting-and-path-separators).

`CLAUDE_ENV_FILE` es una variable diferente para SessionStart: permite persistir entorno para shells posteriores escribiendo al archivo indicado. Un `export` normal dentro del proceso hijo del hook no modifica el entorno padre. [Entorno de SessionStart](https://code.claude.com/docs/en/hooks#persist-environment-variables).

## 11. Monitores: existen y son experimentales en el manifiesto

Default `monitors/monitors.json`, **un array**, sin wrapper `monitors`:

```json
[
  {
    "name": "test-watch",
    "command": "node \"${CLAUDE_PLUGIN_ROOT}/scripts/watch-tests.mjs\"",
    "description": "Cambios de estado de la verificación",
    "when": "on-skill-invoke:review"
  }
]
```

El archivo `watch-tests.mjs` debe existir y hacer el trabajo real de vigilancia. Otra configuración en el manifiesto:

```json
{
  "experimental": {
    "monitors": [
      {
        "name": "test-watch",
        "command": "node \"${CLAUDE_PLUGIN_ROOT}/scripts/watch-tests.mjs\"",
        "description": "Estado de tests",
        "when": "always"
      }
    ]
  }
}
```

Esquema de entrada completo: `name`, `command`, `description` obligatorios; `when` opcional, default always, o `on-skill-invoke:<skill>`. No agregar `interval`, `timeout`, `args`, `env` o `matcher` como si fueran campos documentados de un monitor: el objeto es estricto. Un intervalo se implementa dentro del programa. [Esquema de monitores](https://code.claude.com/docs/en/plugins/manifest-reference#monitors).

El proceso corre en background desde el cwd de la sesión; su salida genera notificaciones a Claude. Es persistente, no un hook repetido. No se inicia con `claude -p`. Opera con los permisos del usuario y fuera del sandbox. `experimental.monitors` reemplaza el archivo default. Al deshabilitar el plugin a mitad de sesión no se detienen automáticamente los monitores existentes; terminan al finalizar la sesión. La referencia impone versión mínima 2.1.310 en los entornos que no consultan feature flags indicados en su página. En Windows nativo, la infraestructura Monitor requiere Git Bash según setup; no prometer soporte universal sin probarlo. [Monitores en componentes](https://code.claude.com/docs/en/plugins/components#monitors), [setup Windows](https://code.claude.com/docs/en/setup#install-on-native-windows).

`https://code.claude.com/docs/en/monitors.md` dio **404 [no verificada como página de documentación]**. La evidencia de monitores procede de las dos páginas verificadas anteriores; no se dedujo una página oficial por su nombre.

## 12. Compatibilidad Windows/macOS/Linux y dependencias

Estas recomendaciones son criterio de implementación apoyado en los contratos oficiales, no una afirmación de que Anthropic garantice ejecutar cualquier plugin en toda plataforma.

| Tema | Recomendación concreta |
|---|---|
| Máxima compatibilidad sin runtime extra | Skills, agentes y estilos en Markdown; hooks sin procesos locales solo si su modalidad cubre el evento. Un hook HTTP depende de un servicio, aunque no de Node local. |
| Node | Claude Code actual es binario nativo; no garantiza `node`, npm, Bun ni un runtime JavaScript público para scripts del plugin. Declarar Node como prerrequisito si se usa. No intentar ejecutar `.js` con `claude` como runtime. |
| Sin dependencias npm | Un `.mjs` con `node:fs`, `node:path`, `node:child_process` puede evitar paquetes externos, pero sigue necesitando Node. El ejemplo del informe tiene ese alcance. |
| Windows | Puede funcionar sin Git Bash usando PowerShell; un matcher solo Bash no cubre ese entorno. Para shell commands, considerar Bash|PowerShell. |
| Exec form | Preferir ejecutable real y args. En Windows evitar lanzar npm.cmd/npx.cmd como binarios directos; invocar Node con el path al script o usar shell form. |
| Shell portátil | No asumir jq, python3, curl, sed, timeout, bash, GNU find o chmod disponibles. Si se usan, declarar y comprobar. |
| Paths | Usar placeholders, args y librerías de paths; probar espacios, Unicode, separadores y CRLF. Evitar rutas absolutas de la máquina del autor. |
| Estado | DATA para estado por plugin; incluir session_id y agent_id cuando se necesite aislamiento por ejecución. Controlar concurrencia y escrituras atómicas. |
| Hooks rápidos | No instalar herramientas ni ejecutar una suite completa después de cada Read/Write. Matchers acotados y estado de verificación deduplicado. |
| Privilegios | allowed-tools y userConfig no eliminan políticas del usuario; evitar pedir privilegios amplios para resolver problemas de rutas. |
| Distribución | Mantener todos los recursos bajo la raíz; referencias a ../shared pueden funcionar en desarrollo y faltar en la caché instalada. |
| Tests reales de plataforma | Validar e integrar por OS; una validación de manifiesto en Linux no demuestra que el shell de Windows funcione. |

[Contrato de instalación y binario nativo](https://code.claude.com/docs/en/setup), [exec form y Windows](https://code.claude.com/docs/en/hooks#exec-form-and-shell-form), [caché de plugin](https://code.claude.com/docs/en/plugins/loading#in-place-and-copied-plugins).

La instalación vía npm hoy requiere Node **22+ para el paquete npm**, pero ese paquete descarga el mismo binario nativo y el binario instalado no invoca Node. No trasladar ese prerrequisito a todos los usuarios que instalaron por el instalador nativo. [Instalación npm](https://code.claude.com/docs/en/setup).

### 12.1 Instalación automática actual de dependencias npm/Bun

Hay una capacidad documentada que guías viejas pueden omitir: al copiar un plugin de marketplace a caché, Claude Code puede instalar dependencias si hay package.json y lockfile compatible. No significa que instale Node ni cualquier dependencia arbitraria. [Dependencias de paquetes](https://code.claude.com/docs/en/plugins/loading#node-js-package-dependencies).

- Lockfile: `bun.lock` → Bun; `npm-shrinkwrap.json` o `package-lock.json` → npm. Ese es también el orden de prioridad. Usa el package manager del PATH; no prueba el otro si falta.
- No admite automáticamente yarn.lock, pnpm-lock.yaml ni bun.lockb. npm lockfileVersion 2/3; Bun hasta la versión documentada 2.
- Solo paquetes de registry, fijados a versión exacta; coherencia con package.json y resolución congelada.
- No ejecuta lifecycle scripts, overrides ni patches; las dependencias nativas pueden necesitar un paso aparte.
- Hay timeout de 60 segundos. Un fallo no impide necesariamente cargar el plugin: puede dejar componentes sin funcionar.
- Los plugins locales cargados en su lugar no reciben esa instalación en el directorio fuente. Los recursos que deban instalarse manualmente y sobrevivir a updates van en DATA.

### 12.2 Compatibilidad entre versiones de Claude Code

| Capacidad | Piso explícito encontrado en la documentación |
|---|---|
| Plugin eval | 2.1.269. |
| Opciones de plugin visibles en /config | 2.1.269, salvo sensitive/multiple. |
| userConfig.options | 2.1.271; versiones anteriores no cargan la opción. |
| Procedencia mcp_server en hook input | 2.1.274. |
| Validación ampliada de MCP | 2.1.281. |
| Validación de paths de outputStyles/LSP/monitors/themes | 2.1.283. |
| plugin configure y config de bundles MCP al instalar | 2.1.285. |
| onFailure command/http | 2.1.295. |
| Monitores con feature flags deshabilitados en entornos documentados | 2.1.310. |
| engines | 2.1.323. |
| network y onFailure de mcp_tool | 2.1.328. |

Los pisos anteriores no constituyen una cronología exhaustiva: los demás campos pueden tener mínimos distintos. En particular, agregar engines rompe manifiestos en versiones 2.0.15–2.1.75, que rechazaban esa clave. Si se requiere compatibilidad amplia, omitir características nuevas y probar con el CLI mínimo real; no inventar un campo `minVersion`. [Versiones en manifiesto](https://code.claude.com/docs/en/plugins/manifest-reference), [hooks](https://code.claude.com/docs/en/hooks), [evals](https://code.claude.com/docs/en/plugin-evals).

## 13. Validación y evaluaciones

### 13.1 Validar formato

```bash
claude --version
claude plugin validate ./audit-kit
claude plugin validate ./audit-kit --strict --json
claude plugin validate ./.claude-plugin/marketplace.json
claude plugin validate ./audit-kit --profile directory --strict
```

`validate` sale 0 si aprueba, 1 por errores o warnings con strict, y 2 si falla el propio validador de manera inesperada. `--strict` convierte warnings en fallo para CI. `--json` devuelve el informe estructurado. `--profile directory` añade checks de admisión del catálogo, pero no sustituye su revisión completa. También se puede validar un directorio de skills/agentes/comandos; no implica recorrer todas las configuraciones del usuario. [plugin validate](https://code.claude.com/docs/en/plugins/cli-reference#plugin-validate).

Validación aprobada no prueba que el ejecutable exista en el usuario, el shell sea portátil, el servidor hable MCP, los hooks devuelvan feedback útil o los tests de proyecto pasen. La página de componentes advierte específicamente que un `.lsp.json` inválido puede pasar validate; cargarlo y revisar `/plugin` → Errors. [Componentes LSP](https://code.claude.com/docs/en/plugins/components#lsp-servers).

Comprobar integración en una sesión con `--plugin-dir`, mirar `/plugin`, `/hooks`, `/skills`, `/agents`, `/mcp`, y usar `claude --debug` cuando no coincida el comportamiento. Los hooks de la carpeta estándar no requieren que también se declaren en el manifiesto. [Diagnóstico de plugins](https://code.claude.com/docs/en/plugins/loading), [CLI de plugins](https://code.claude.com/docs/en/plugins/cli-reference).

### 13.2 `claude plugin eval` existe

Requisitos documentados: Claude Code 2.1.269+, autenticación/proveedor habitual, plugin reconocible y casos de eval. Si Git está instalado, debe ser 2.31+; sin Git puede funcionar. Cada caso inicia sesiones y puede consumir cuota/crédito. No ejecutar suites costosas para validar solamente JSON. [Requisitos de eval](https://code.claude.com/docs/en/plugin-evals#requirements).

```bash
claude plugin eval init --bare first-case
claude plugin eval .
claude plugin eval . --case first-case --runs 1 --ablation none --no-publish
claude plugin eval . --threshold 1 --trust-plugin --no-publish
claude plugin eval audit-kit@equipo-plugins --runs 1 --no-publish
```

El último comando resuelve una instalación. `--trust-plugin` expresa confianza del operador para CI, no sustituye `--allow-tools`, mocks ni scaffold. `--no-publish` conserva el informe local; la referencia actual describe publicación de reportes por defecto cuando la cuenta lo permite. [Ejecutar evals](https://code.claude.com/docs/en/plugin-evals#run-evals).

Ejemplo de `evals/review-request/prompt.md`:

```markdown
---
runs: 1
max_turns: 5
timeout_seconds: 120
allowed_tools: [Read, Glob, Grep, Skill]
---

Revisá este cambio conceptual: se eliminó la validación de que el usuario autenticado sea dueño del recurso antes de devolver sus datos. Indicá el riesgo concreto y cómo comprobarlo.
```

Ejemplo de `evals/review-request/graders/criteria.md`:

```markdown
---
type: llm
---

PASS si identifica el acceso no autorizado a recursos de otros usuarios y propone verificarlo con identidades distintas.
FAIL si omite el problema de autorización o inventa evidencia de ejecución.
```

Se puede añadir un grader `tool_used` para comprobar que se invocó Skill; un resultado correcto por sí solo no demuestra contribución del plugin. Los casos pueden escribirse alternativamente en `case.yaml` con `schema_version: "1.1"`, `name`, `execution.prompt`, `execution.allowed_tools`, `graders`, etc. En `prompt.md` esos límites van en frontmatter plano. No mezclar esquemas. [Formato de casos](https://code.claude.com/docs/en/plugin-evals#eval-suite-reference).

Por defecto hay tres runs por caso y comparación con un brazo sin plugin; la nota mide el promedio de graders y runs. `--ablation none` omite comparación. `experimental.evals` o `--eval-dir` cambian la ubicación; results contiene JSON e informe HTML. MCP usa mocks por defecto; `--mocks off`, `--allow-real-servers` y `--scaffold` habilitan capacidades concretas que no hay que asumir activadas. Códigos de eval: 0 suite aprobada; 1 caso fallido, error de carga, falta de confianza, error API u otro fallo documentado; 2 ejecución parcial —por ejemplo, límite de costo—; 130 interrupción; 143 terminación. Consultar el reporte para distinguir los motivos. [Opciones y ejecución](https://code.claude.com/docs/en/plugin-evals).

Para un plugin de hooks, complementar evals con tests directos del ejecutable: stdin de cada evento, stdout JSON, stderr y exit code; comprobar además guardia de stop_hook_active, ausencia de marcador, error de parser, paths con espacios y estado concurrente. Los tests de unidades del hook comprueban su protocolo; la integración real demuestra que Claude Code lo carga y procesa.

## 14. Repositorios oficiales inspeccionados y discrepancias

### 14.1 `anthropics/claude-plugins-official`

Se consultó el árbol GitHub en `main`, commit observado **`d9e78ca5fbf5333a08959c6a0f0ae8cdda83c938`**. Es el repositorio actual de desarrollo y catálogo. [Repositorio](https://github.com/anthropics/claude-plugins-official), [marketplace real](https://github.com/anthropics/claude-plugins-official/blob/main/.claude-plugin/marketplace.json).

Archivos leídos directamente:

- [Manifiesto example-plugin](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/example-plugin/.claude-plugin/plugin.json): ejemplo pequeño con name, description y author; demuestra descubrimiento estándar sin enumerar cada carpeta.
- [README example-plugin](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/example-plugin/README.md): organización de ejemplo.
- [hooks de ralph-loop](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/ralph-loop/hooks/hooks.json) y [stop-hook.sh](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/ralph-loop/hooks/stop-hook.sh): wrapper hooks, uso de ROOT y ejemplo real de continuation. Su implementación tiene dependencias y estado propios; no copiarla como solución sin dependencias.
- [hooks de security-guidance](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/security-guidance/hooks/hooks.json): ejemplo de integración de hooks más complejo; no usarlo como enumeración exhaustiva de eventos.
- [Referencia incluida en plugin-dev](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/plugin-dev/skills/plugin-structure/references/manifest-reference.md): útil como material de ejemplo, pero contiene afirmaciones que difieren de la referencia web actual, por ejemplo manifiesto siempre obligatorio, custom paths siempre aditivos y agentes definidos por directorios.

**Criterio de resolución:** para el contrato vigente se priorizó la referencia web actual y se contrastó el formato con el validador local. La procedencia oficial de un ejemplo no garantiza que su texto auxiliar esté actualizado a la misma versión. No se trataron issues de usuarios como especificación de producto.

### 14.2 `anthropics/claude-code/plugins`

Árbol observado: commit **`73c7bd6fae369805f1298a1c590d9ce16a330850`**. En ese árbol `plugins/` contiene el README, que dice que el desarrollo se trasladó al repositorio anterior. El catálogo `.claude-plugin/marketplace.json` de claude-code mantiene entradas que apuntan a subdirectorios del repositorio oficial mediante `git-subdir`. [README actual](https://github.com/anthropics/claude-code/blob/main/plugins/README.md), [catálogo actual](https://github.com/anthropics/claude-code/blob/main/.claude-plugin/marketplace.json).

Los enlaces main anteriores son navegables y pueden cambiar; los hashes anotados permiten identificar el corte. El informe no presupone que sigan existiendo carpetas históricas de plugins dentro de `claude-code/plugins`.

## 15. Fuentes, alcance de verificación y pruebas del informe

Se usó búsqueda web para localizar y verificar documentación oficial y ejemplos; además se descargaron las versiones `.md` desde el dominio oficial con HTTP 200 para inspeccionar tablas y protocolos completos. La variante HTML de settings-reference dio timeout en una apertura web, pero su `.md` sí se abrió y descargó: por ello el contenido de esa fuente se verificó. Una primera descarga sin User-Agent dio 403; se resolvió con User-Agent de navegador. No se presentan los errores transitorios como prueba de ausencia de funciones.

Redirecciones verificadas:

| URL antigua solicitada | Destino actual observado |
|---|---|
| `https://code.claude.com/docs/en/plugins` | `https://code.claude.com/docs/en/plugins/overview` |
| `https://code.claude.com/docs/en/plugins-reference` | `https://code.claude.com/docs/en/plugins/manifest-reference` |
| `https://code.claude.com/docs/en/plugin-marketplaces` | `https://code.claude.com/docs/en/plugins/create-marketplace` |
| `https://code.claude.com/docs/en/slash-commands` | `https://code.claude.com/docs/en/skills` |
| `https://docs.claude.com/en/docs/claude-code/plugins` | `https://code.claude.com/docs/en/plugins/overview` |

Las referencias anteriores están enlazadas cerca de las afirmaciones. Índice oficial consultado para descubrir las rutas reales: [llms.txt](https://code.claude.com/docs/llms.txt). Además se leyeron [publicación](https://code.claude.com/docs/en/plugins/publish), [instalación](https://code.claude.com/docs/en/plugins/install), [dependencias](https://code.claude.com/docs/en/plugins/dependencies), [settings y precedencia](https://code.claude.com/docs/en/settings) y [marketplaces de Anthropic](https://code.claude.com/docs/en/plugins/anthropic-marketplaces).

Se intentó la delegación solicitada mediante agy, pero la consulta de conexión devolvió `RESOURCE_EXHAUSTED` HTTP 429 por cuota individual. Agy no produjo hallazgos usados en este informe. La recopilación y revisión se hicieron directamente.

Las verificaciones efectivamente ejecutadas, con sus límites, se registran al final del apéndice. No se afirma haber publicado ni instalado un plugin en la configuración del usuario, ni haber ejecutado una evaluación facturable de modelos.

## Apéndice A. Ejemplos JSON completos de stdin para los 34 eventos

Los siguientes objetos son ejemplos propios, sintácticamente JSON, basados en los campos documentados. Las rutas son ilustrativas y no archivos que deban existir en esta máquina. Los opcionales se incluyen solo donde ayudan: un hook debe tolerar su ausencia y campos futuros. No son JSON Schemas ni se deben usar como lista rígida de campos obligatorios. Fuente de todo el catálogo: [input y eventos oficiales](https://code.claude.com/docs/en/hooks#hook-events).


### A.1 SessionStart

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "SessionStart",
  "source": "startup",
  "model": "claude-sonnet-5"
}
```

### A.2 Setup

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "Setup",
  "trigger": "init"
}
```

### A.3 InstructionsLoaded

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "InstructionsLoaded",
  "file_path": "/home/dev/project/CLAUDE.md",
  "memory_type": "Project",
  "load_reason": "session_start"
}
```

### A.4 UserPromptSubmit

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "UserPromptSubmit",
  "permission_mode": "default",
  "prompt": "Revisá los cambios del proyecto."
}
```

### A.5 UserPromptExpansion

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "UserPromptExpansion",
  "permission_mode": "default",
  "expansion_type": "slash_command",
  "command_name": "audit-kit:review",
  "command_args": "src/auth.ts",
  "command_source": "plugin",
  "prompt": "/audit-kit:review src/auth.ts"
}
```

### A.6 PreSkillShellCommand

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "PreSkillShellCommand",
  "permission_mode": "default",
  "tool_name": "Bash",
  "tool_input": {
    "command": "git diff --stat"
  },
  "tool_use_id": "skill-command-01",
  "command_name": "audit-kit:review",
  "command_source": "plugin",
  "invoked_by": "user"
}
```

### A.7 MessageDisplay

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "MessageDisplay",
  "turn_id": "turn-demo",
  "message_id": "message-demo",
  "index": 0,
  "final": true,
  "delta": "La revisión está terminada.\n"
}
```

### A.8 PreToolUse

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "PreToolUse",
  "permission_mode": "default",
  "tool_name": "Bash",
  "tool_input": {
    "command": "npm test",
    "description": "Ejecutar la verificación"
  },
  "tool_use_id": "toolu_demo"
}
```

### A.9 PermissionRequest

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "PermissionRequest",
  "permission_mode": "default",
  "tool_name": "Bash",
  "tool_input": {
    "command": "npm test",
    "description": "Ejecutar la verificación"
  },
  "permission_suggestions": [
    {
      "type": "addRules",
      "rules": [
        {
          "toolName": "Bash",
          "ruleContent": "npm test"
        }
      ],
      "behavior": "allow",
      "destination": "session"
    }
  ]
}
```

### A.10 PermissionDenied

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "PermissionDenied",
  "permission_mode": "auto",
  "tool_name": "Bash",
  "tool_input": {
    "command": "npm test",
    "description": "Ejecutar la verificación"
  },
  "tool_use_id": "toolu_demo",
  "reason": "[Denial reason supplied by classifier]"
}
```

### A.11 PostToolUse

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "PostToolUse",
  "permission_mode": "default",
  "tool_name": "Bash",
  "tool_input": {
    "command": "npm test",
    "description": "Ejecutar la verificación"
  },
  "tool_use_id": "toolu_demo",
  "tool_response": {
    "stdout": "Verificación completada",
    "stderr": "",
    "interrupted": false,
    "isImage": false
  },
  "duration_ms": 700
}
```

### A.12 PostToolUseFailure

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "PostToolUseFailure",
  "permission_mode": "default",
  "tool_name": "Bash",
  "tool_input": {
    "command": "npm test",
    "description": "Ejecutar la verificación"
  },
  "tool_use_id": "toolu_demo",
  "error": "Exit code 1\nFalló la comprobación de autorización",
  "is_interrupt": false,
  "duration_ms": 650
}
```

### A.13 PostToolBatch

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "PostToolBatch",
  "permission_mode": "default",
  "tool_calls": [
    {
      "tool_name": "Read",
      "tool_input": {
        "file_path": "/home/dev/project/src/auth.ts"
      },
      "tool_use_id": "toolu_read",
      "tool_response": "1\texport function authorize() {}"
    }
  ]
}
```

### A.14 Notification

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "Notification",
  "message": "Se necesita una decisión de permiso",
  "notification_type": "permission_prompt"
}
```

### A.15 SubagentStart

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "SubagentStart",
  "agent_id": "agent-review",
  "agent_type": "audit-kit:reviewer"
}
```

### A.16 SubagentStop

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "SubagentStop",
  "permission_mode": "default",
  "stop_hook_active": false,
  "agent_id": "agent-review",
  "agent_type": "audit-kit:reviewer",
  "agent_transcript_path": "/home/dev/.claude/projects/demo/session-demo/subagents/agent-review.jsonl",
  "last_assistant_message": "Se identificó un fallo de autorización.",
  "background_tasks": [],
  "session_crons": []
}
```

### A.17 TaskCreated

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "TaskCreated",
  "task_id": "task-01",
  "task_subject": "Verificar autorización",
  "task_description": "Probar identidades distintas",
  "teammate_name": "reviewer",
  "team_name": "session-demo"
}
```

### A.18 TaskCompleted

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "TaskCompleted",
  "permission_mode": "default",
  "task_id": "task-01",
  "task_subject": "Verificar autorización",
  "task_description": "Probar identidades distintas",
  "teammate_name": "reviewer",
  "team_name": "session-demo"
}
```

### A.19 Stop

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "Stop",
  "permission_mode": "default",
  "stop_hook_active": false,
  "last_assistant_message": "Terminé de revisar los cambios.",
  "background_tasks": [],
  "session_crons": []
}
```

### A.20 StopFailure

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "StopFailure",
  "error": "rate_limit",
  "error_details": "429 Too Many Requests",
  "last_assistant_message": "API Error: Rate limit reached"
}
```

### A.21 TeammateIdle

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "TeammateIdle",
  "permission_mode": "default",
  "teammate_name": "reviewer",
  "team_name": "session-demo"
}
```

### A.22 ConfigChange

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "ConfigChange",
  "source": "project_settings",
  "file_path": "/home/dev/project/.claude/settings.json"
}
```

### A.23 CwdChanged

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project/src",
  "hook_event_name": "CwdChanged",
  "old_cwd": "/home/dev/project",
  "new_cwd": "/home/dev/project/src"
}
```

### A.24 DirectoryAdded

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "DirectoryAdded",
  "directory": "/home/dev/other-project",
  "source": "slash_command"
}
```

### A.25 FileChanged

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "FileChanged",
  "file_path": "/home/dev/project/.env",
  "event": "change"
}
```

### A.26 WorktreeCreate

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "WorktreeCreate",
  "name": "review-auth"
}
```

### A.27 WorktreeRemove

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "WorktreeRemove",
  "worktree_path": "/home/dev/project/.claude/worktrees/review-auth"
}
```

### A.28 PreCompact

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "PreCompact",
  "trigger": "manual",
  "custom_instructions": "Conservar los hallazgos pendientes."
}
```

### A.29 PostCompact

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "PostCompact",
  "trigger": "manual",
  "compact_summary": "Se revisó autorización; queda pendiente reproducir un hallazgo."
}
```

### A.30 PreModelSwitch

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "PreModelSwitch",
  "from_model": "claude-sonnet-5",
  "to_model": "claude-opus-5",
  "requested_model": "opus",
  "source": "command",
  "context_tokens": 24000,
  "prompt_cache_warm": true,
  "cache_ttl": "5m",
  "estimated_cache_write_usd": 0.15,
  "pricing": "catalog"
}
```

### A.31 PostModelSwitch

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "PostModelSwitch",
  "from_model": "claude-sonnet-5",
  "to_model": "claude-opus-5",
  "requested_model": null,
  "source": "auto",
  "context_tokens": 24000,
  "prompt_cache_warm": true,
  "cache_ttl": "5m",
  "estimated_cache_write_usd": 0.15,
  "pricing": "catalog"
}
```

### A.32 Elicitation

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "Elicitation",
  "mcp_server_name": "audit-api",
  "message": "Indicá el identificador del proyecto",
  "mode": "form",
  "requested_schema": {
    "type": "object",
    "properties": {
      "project_id": {
        "type": "string",
        "title": "Proyecto"
      }
    },
    "required": [
      "project_id"
    ]
  }
}
```

### A.33 ElicitationResult

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "ElicitationResult",
  "mcp_server_name": "audit-api",
  "mode": "form",
  "action": "accept",
  "content": {
    "project_id": "demo"
  }
}
```

### A.34 SessionEnd

```json
{
  "session_id": "session-demo",
  "transcript_path": "/home/dev/.claude/projects/demo/session-demo.jsonl",
  "cwd": "/home/dev/project",
  "hook_event_name": "SessionEnd",
  "reason": "prompt_input_exit"
}
```

### A.35 Variaciones opcionales del input

SessionStart en reanudación puede incluir `seconds_since_last_response`, `context_tokens`, `prompt_cache_likely_expired`, `estimated_cache_write_usd`, además de `session_title`. InstructionsLoaded de un include puede traer `parent_file_path`; una carga por globs, `globs` y `trigger_file_path`. Estas claves no tienen que aparecer en todos los inputs.

Para herramientas MCP, los eventos de herramienta documentados pueden añadir un objeto como este, junto a `tool_name`, `tool_input` y el resto de los campos aplicables:

```json
{
  "mcp_server": {
    "name": "plugin:audit-kit:audit-api",
    "source": "plugin"
  }
}
```

Un `tool_response` no tiene un esquema universal: depende de la herramienta. El ejemplo Bash anterior no se debe usar como estructura de Write, Read o de todas las herramientas MCP. El input de PostToolBatch usa el contenido serializado que se entrega al modelo. En el caso de Write se observa por ejemplo:

```json
{
  "tool_name": "Write",
  "tool_input": { "file_path": "/home/dev/project/result.txt", "content": "resultado" },
  "tool_response": { "filePath": "/home/dev/project/result.txt", "type": "create" }
}
```

Esos dos bloques son **fragmentos**, no eventos completos. Las categorías de error y notification_type son datos del producto; no asumir que textos de errores humanos sean una API estable. [Input de herramientas](https://code.claude.com/docs/en/hooks#pretooluse-input), [PostToolUse input](https://code.claude.com/docs/en/hooks#posttooluse-input).

## Apéndice B. Salidas de control adicionales

Contexto al iniciar, con opciones específicas dentro de hookSpecificOutput:

```json
{
  "hookSpecificOutput": {
    "hookEventName": "SessionStart",
    "additionalContext": "Este proyecto usa verificaciones de autorización por identidad.",
    "sessionTitle": "Revisión de autorización",
    "watchPaths": ["/home/dev/project/.env"],
    "reloadSkills": false
  }
}
```

Feedback tras fallo de herramienta:

```json
{
  "hookSpecificOutput": {
    "hookEventName": "PostToolUseFailure",
    "additionalContext": "La comprobación falló antes de completarse; revisar el diagnóstico y repetirla después de corregir el problema."
  }
}
```

Permitir que el modelo reintente una denegación de auto mode donde retry sea aplicable:

```json
{ "hookSpecificOutput": { "hookEventName": "PermissionDenied", "retry": true } }
```

Cambiar solo el texto de pantalla:

```json
{ "hookSpecificOutput": { "hookEventName": "MessageDisplay", "displayContent": "Revisión terminada.\n" } }
```

Respuesta de Elicitation, exit 0. Cambiar hookEventName a ElicitationResult para modificar la respuesta antes de entregarla al servidor:

```json
{
  "hookSpecificOutput": {
    "hookEventName": "Elicitation",
    "action": "accept",
    "content": { "project_id": "demo" }
  }
}
```

Creación de worktree por hook **HTTP**, respuesta 2xx:

```json
{
  "hookSpecificOutput": {
    "hookEventName": "WorktreeCreate",
    "worktreePath": "/home/dev/project/.claude/worktrees/review-auth"
  }
}
```

En un command hook de WorktreeCreate se imprime el path como última línea no vacía y se sale 0; no se imprime el JSON HTTP anterior. La carpeta debe haber sido creada y ser accesible. WorktreeRemove tiene que realizar la limpieza real: no basta devolver un JSON. [Worktrees en hooks](https://code.claude.com/docs/en/hooks#worktreecreate-output).

Los eventos observacionales de §6 no tienen una respuesta de decisión escondida: normalmente se sale 0 sin JSON. No es necesario inventar `decision: "allow"` para Setup, SessionEnd, Notification, etc.

## Apéndice C. Verificación ejecutada en esta investigación

Entorno de comprobación: Linux, `claude --version` → **2.1.333 (Claude Code)**, Node presente en esta máquina. Esto no demuestra que Node exista en otras instalaciones de Claude Code.

| Comprobación real | Resultado |
|---|---|
| Parseo de todos los bloques marcados json del informe | Correcto; ningún bloque usa comentarios ni elipsis inválidas. |
| Inventario del apéndice A | 34 nombres de eventos completos y distintos. |
| `node --check` sobre los dos scripts publicados | Ambos correctos. |
| Pruebas directas de los scripts con stdin JSON | Aprobadas: feedback exit 0, filtro de evento/archivo, opcionales ausentes, marcador ausente/presente, Stop y SubagentStop, guardia stop_hook_active y paths con espacios/Unicode. |
| Input malformado de los scripts | Ambos salen 1, escriben diagnóstico en stderr y no imprimen JSON parcial en stdout. Son errores normalmente no bloqueantes según la configuración; no se presentan como gates que cierren ante todo fallo. |
| `claude plugin validate <fixture> --strict --json` | Exit 0, success true, manifiesto sin errors ni warnings. El fixture reprodujo el manifiesto amplio, los recursos referenciados y los hooks. |
| Marketplace del ejemplo con el plugin en ruta relativa | Validación estricta exit 0. |
| Variante con todos los tipos de userConfig y monitor | Validación estricta exit 0. |
| Variante de hooks que registra los 34 eventos | Validación estricta exit 0; confirma reconocimiento de nombres, no que se haya disparado cada evento real. |
| `claude plugin eval init --bare report-smoke` | Exit 0; creó prompt.md y graders/criteria.md, sin invocar evaluación de modelos. |
| Enlaces de fuentes | Las 32 URL distintas citadas antes de agregar el changelog devolvieron HTTP 200; el changelog adicional se descargó también con HTTP 200. La ruta candidata monitors.md devolvió 404 y está marcada por separado. |

El validador detectó los componentes esperados: audit-kit:review, audit-kit:reviewer, comandos about/status, output style concise, tema, hooks PostToolUse/Stop y las configuraciones MCP/LSP. Los archivos de servidor y vigilancia usados solo para validar existencia fueron fixtures; **no se afirma que se haya implementado o arrancado un servidor MCP/LSP o un monitor real**. El perfil de admisión del directorio no se ejecutó como criterio de aprobación de esos fixtures.

No se ejecutó una suite `claude plugin eval` con modelos ni una instalación/publicación en marketplaces del usuario. Tampoco se ejecutó una sesión de integración de Claude para comprobar la reacción semántica del modelo al feedback. Los contratos de esa reacción se apoyan en la documentación citada; las pruebas directas verifican los scripts y su JSON. No hay un proyecto de aplicación ni build que compilar para producir este informe.
