# 🛠️ eecheverria-skills

Skills y agentes de [**eecheverria**](mailto:eecheverria@paloblanco.com) para **Claude Code**, empaquetados como
**plugin** y distribuidas por el marketplace `paloblanco`.

Este repositorio es la **fuente de verdad**. Se instala una vez por máquina y Claude Code lo mantiene al
día: ya no hace falta clonarlo en `~/.claude/skills` ni hacer `git pull` en cada sesión.

```bash
claude plugin marketplace add ErickEcheverria/eecheverria-skills
claude plugin install pb-skills@paloblanco
```

---

## 🧭 Cómo se organizan

`eecheverria-senior-dev` es la **skill principal (capa base)**: define *cómo* trabajo durante toda la
sesión y **delega el detalle** a las demás según la tarea. No repite lo que hacen las otras — las llama.
Varias pueden aplicar **en cadena** (p. ej. un feature React cierra con `clean-code` + `git-workflow`).

```mermaid
flowchart TD
    SD["🧠 <b>senior-dev</b><br/><i>capa base · cómo trabajo</i>"]:::base

    subgraph T["🧩 Transversales · calidad · disciplina · proceso"]
        CC["🧹 clean-code"]
        GW["🌿 git-workflow"]
        AD["📐 api-design"]
        SR["📚 source-driven"]
        DD["🕵️ doubt-driven"]
        SEC["🔒 security"]
        PERF["⚡ performance"]
        OBS["📈 observability"]
        UXL["🧭 ux-laws"]
        UIC["✨ ui-craft"]
    end

    subgraph S["🎯 Stack"]
        RE["⚛️ frontend-react"]
        UUI["🎨 untitled-ui"]
        DPB["🏠 dpb-design-system"]
        HN["⚙️ backend-hono-drizzle"]
        RE --> UUI
        UUI --> DPB
    end

    subgraph U["📝 Producto y utilidad"]
        IR["💡 idea-refine"]
        US["write-user-story"]
        CD["🚀 changelog-deploy"]
        LV["🎬 launch-video"]
        MU["📘 manual-usuario"]
        IR --> US
        US --> CD
    end

    subgraph A["🤖 Agentes · revisores de contexto fresco"]
        RA["🔎 revisor-adversarial"]
        RS["🛡️ revisor-seguridad"]
    end

    SD --> T
    SD --> S
    SD --> U
    UXL --> RE
    UIC --> RE
    DD -. lanza .-> RA
    SEC -. lanza .-> RS

    classDef base fill:#0f172a,stroke:#38bdf8,stroke-width:3px,color:#fff;
```

---

## 📚 Skills

### 🧠 Capa base — el modo de operar

| Skill | Qué hace |
|---|---|
| **`eecheverria-senior-dev`** | Modo de operar como desarrollador senior toda la sesión: ritual de inicio (mapea los proyectos del directorio raíz y lee sus `CLAUDE.md`), subagentes para cuidar el contexto, comportamientos no negociables (declarar supuestos, push back, disciplina de alcance, verificar), rebanadas verticales y **delegación** al resto de skills. |

### 🧩 Transversales — calidad, disciplina y proceso (agnósticas de stack)

| Skill | Qué hace |
|---|---|
| **`eecheverria-clean-code`** | Código limpio y simplificación: reducir complejidad sin cambiar el comportamiento, mejorar legibilidad, eliminar redundancia (Cerca de Chesterton, DRY con criterio). |
| **`eecheverria-git-workflow`** | Disciplina de git diaria: commits atómicos, *conventional commits*, ramas de vida corta (trunk-based), separar refactor de feature, worktrees e higiene pre-commit. |
| **`eecheverria-api-design`** | Diseño de contratos e interfaces antes de implementar: Ley de Hyrum, versionado, semántica de errores, validar en fronteras, patrones REST y TypeScript. |
| **`eecheverria-source-driven`** | Fundamentar el código específico de un framework/versión en su documentación oficial (DETECT → FETCH → IMPLEMENT → CITE). Clave con stacks recientes. |
| **`eecheverria-doubt-driven`** | Revisión adversarial de contexto fresco para decisiones no triviales o de alto riesgo (CLAIM → EXTRACT → DOUBT → RECONCILE → STOP). |
| **`eecheverria-security`** | Seguridad security-first: threat modeling (STRIDE), OWASP Top 10, SSRF, validación en fronteras, secretos, rate limiting y seguridad de features con LLM. Adaptada a Hono/Joi/JWT. |
| **`eecheverria-performance`** | Optimización con disciplina de medición (MEASURE → IDENTIFY → FIX → VERIFY → GUARD): N+1, paginación, re-renders, bundle. Rechaza la optimización prematura. |
| **`eecheverria-observability`** | Instrumentar para producción: logging estructurado (pino + correlation IDs), métricas RED, tracing (OpenTelemetry), alertas sobre síntomas y health checks. Adaptada a Hono/Drizzle. |
| **`eecheverria-ux-laws`** | Criterio de UX al diseñar interfaces: convierte cada ley de [Laws of UX](https://lawsofux.com/es/) en una consecuencia concreta de la UI (Hick, Fitts, Jakob, Gestalt, Umbral de Doherty, Von Restorff, Tesler/Occam/Pareto). Incluye el catálogo de las 30 leyes y cómo resolver los conflictos entre ellas. |
| **`eecheverria-ui-craft`** | Oficio de interfaz: layout que no se desborda (`min-w-0`, `minmax`, `dvh`, `@container`, truncado con salida), tipografía (interlineado, cifras tabulares, inputs de 16 px), textos de interfaz en español (botones, errores, vacíos, confirmaciones), movimiento y pulido de superficies e iconos, con un modo revisión por severidad. Subordinada a `ux-laws`, `frontend-react`, `untitled-ui` y `dpb-design-system`. Adaptada de [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) (MIT). |

### 🎯 Stack — específicas por tecnología

| Skill | Qué hace |
|---|---|
| **`eecheverria-frontend-react`** | UI de calidad de producción en React + Tailwind: arquitectura de componentes, estado, design system minimalista, accesibilidad WCAG y estados de carga/vacío/error. |
| **`eecheverria-untitled-ui`** | El design system **Untitled UI React** (React 19 + Tailwind v4 + React Aria): busca en el catálogo antes de escribir, trae con el CLI (`add`/`search`), estiliza solo con tokens semánticos y respeta la frontera free (MIT) vs PRO. Incluye el catálogo completo y los patrones de uso por componente. |
| **`dpb-design-system`** | La cara de las apps internas de DPB sacada de app-presupuestos, **encima del paquete `@desarrollospaloblanco/ui`** (el catálogo de Untitled UI con el tema DPB: azul #2C589A, rojo #CC1F37 e Inter, del equipo del design system en GitHub Packages): isotipo, shell (lienzo con tarjetas flotantes + sidebar colapsable), pantalla de acceso, 404 y piezas comunes (diálogo, confirmación, error con remedio, vacío, paginación en español, notificaciones, KPI, montos). Trae las plantillas listas para copiar, un script que las copia sin pisar nada, otro que lee el catálogo de la versión instalada del paquete y avisa si hay una nueva, la receta para migrar apps con el catálogo copiado y las trampas del catálogo que ya mordieron. |
| **`eecheverria-backend-hono-drizzle`** | Backend senior con Node + Hono + Drizzle (MySQL/PlanetScale) + Joi + JWT + Swagger, arquitectura modular. |

### 📝 Producto y utilidad

| Skill | Qué hace |
|---|---|
| **`eecheverria-idea-refine`** | Afina una idea cruda o a medio cocinar antes de escribir HU o código: la reformula, saca supuestos, define alcance y el "qué NO hacer". Ajusta su profundidad a la madurez de la idea. Entrega a `write-user-story`. |
| **`eecheverria-write-user-story`** | Historias de usuario (HU) del proyecto DPB con el formato "COMO Usuario QUIERO … PARA …", listas para Jira, con ponderación Scrum Poker. |
| **`changelog-deploy`** | El mensaje pegable de solicitud de despliegue: changelog funcional para quien no toca el código, bloque de commits por repo (SHA completo, capa, ambiente) y el script SQL consolidado e idempotente para el DBA. |
| **`manual-usuario`** | Manual de usuario en PDF (carta, vertical) a partir de capturas reales de la app: círculos numerados sobre cada control y los pasos con el mismo número, portada e índice. Mapea pantallas con subagentes, captura por CDP con la sesión del usuario (solo mirar), compone cada página con HyperFrames y junta el PDF con Chrome headless. |
| **`eecheverria-launch-video`** | Video de lanzamiento de 15–25 s a partir de un proyecto o una URL: storyboard, motion con la UI y el copy reales del proyecto, audio sintetizado, póster y copy para redes, renderizado con `ffmpeg`. Adaptada de [`brag-slim`](https://github.com/latent-spaces/brag) (MIT), con prerrequisitos en Windows y cuidado de datos confidenciales en proyectos de trabajo. |

---

## 🤖 Agentes

Una skill le dice a Claude *cómo* trabajar dentro de tu conversación. Un agente (subagente) es un
trabajador aparte: arranca con contexto limpio, tiene herramientas acotadas y solo devuelve su informe.
Por eso aquí solo hay revisores, donde una mirada independiente vale más que el contexto de la sesión.

| Agente | Qué hace | Quién lo lanza |
|---|---|---|
| **`revisor-adversarial`** | Recibe ARTEFACTO + CONTRATO y busca qué está mal, sin validar ni resumir. Ignora la conclusión del autor si se la pasan y marca las ambigüedades del contrato. Solo `Read`/`Grep`/`Glob`. | `doubt-driven`, en el paso DOUBT |
| **`revisor-seguridad`** | Revisa un diff con `eecheverria-security` precargada: threat model, checklist y hallazgos por severidad con su escenario de explotación. Sin `Edit`/`Write`; Bash solo para leer. | `security` y `senior-dev`, al cerrar cambios sensibles |

Para lanzarlos a mano: `@agent-pb-skills:revisor-seguridad revisa el diff de esta rama`.

---

## 🧩 Plugins aparte

Además de `pb-skills`, el marketplace `paloblanco` lista plugins que se instalan por separado, cada uno en
`plugins/<nombre>/`. No llegan con `pb-skills`: se elige cuáles instalar.

| Plugin | Qué hace |
|---|---|
| **`git-branches`** | Botón **⎇ branches** en el pie de Claude Code: muestra en el chat la rama actual de cada proyecto git de la carpeta (ella y sus subcarpetas directas), despliega todas sus ramas y permite cambiar de rama o hacer pull a un clic, solo con el proyecto limpio. [Más detalle](plugins/git-branches/README.md). |
| **`snippets`** | Botón **✎ snippets** en el pie de Claude Code y `/snip`: pone en el prompt, sin enviarlos, los textos que se escriben en cada sesión (arranque, nueva feature, bug, cierre y push, después del merge, despliegue, pantalla, revisión de UI) para editarlos antes de mandarlos. Los textos son `.md` en `plugins/snippets/snippets/`. [Más detalle](plugins/snippets/README.md). |
| **`context-meter`** | Medidor **◔** en el pie de Claude Code: muestra en vivo cuánto ocupa la ventana de contexto (porcentaje, barra de color y tokens). Un clic pone en el chat el desglose por categoría, como `/context`. [Más detalle](plugins/context-meter/README.md). |

```bash
claude plugin install git-branches@paloblanco
claude plugin install snippets@paloblanco
claude plugin install context-meter@paloblanco
```

---

## 💻 Uso en una computadora nueva

```bash
claude plugin marketplace add ErickEcheverria/eecheverria-skills
claude plugin install pb-skills@paloblanco
```

Lo mismo desde una sesión de Claude Code: `/plugin marketplace add …` y `/plugin install …`.

Para traer la última versión:

```bash
claude plugin marketplace update paloblanco
```

Para dejar una máquina igual a la principal (todos los plugins, los marketplaces y los settings), sigue
[`docs/configuracion-maquina.md`](docs/configuracion-maquina.md).

Ventaja sobre clonar directo en `~/.claude/skills`: ese directorio queda libre para las skills
personales de cada quien, y las de este repo llegan namespaceadas bajo el plugin, sin chocar.

---

## 🏢 Uso por repositorio (equipo)

Para que un repositorio entregue estas skills automáticamente a quien lo clone, se commitea
`.claude/settings.json` (versionado — **no** `settings.local.json`):

```json
{
  "extraKnownMarketplaces": {
    "paloblanco": {
      "source": { "source": "github", "repo": "ErickEcheverria/eecheverria-skills" }
    }
  },
  "enabledPlugins": { "pb-skills@paloblanco": true }
}
```

Quien clone ese repo abre Claude Code y ya tiene las skills, sin instalar nada a mano.

---

## 🧱 Estructura del repo

```
.claude-plugin/
├── marketplace.json   catálogo (marketplace `paloblanco`)
└── plugin.json        manifiesto del plugin `pb-skills`
agents/
└── revisor-*.md       un archivo por agente
skills/
└── <skill>/           una carpeta por skill: SKILL.md (+ references/, scripts/, assets/ si los usa)
plugins/
└── <plugin>/          un plugin aparte por carpeta, con su propio .claude-plugin/plugin.json
```

Claude Code descubre las skills en `<raíz-del-plugin>/skills/` y los agentes en
`<raíz-del-plugin>/agents/`, por eso viven ahí.

Para **agregar** una skill: carpeta nueva bajo `skills/` con su `SKILL.md`, y push. Para **quitarla**:
se borra.

Para **agregar** un agente: un `.md` en `agents/` con `name`, `description` y solo las `tools` que
necesita. En un plugin se ignoran `hooks`, `mcpServers` y `permissionMode`, así que la lista de `tools`
es el único candado real. Para precargar una skill del plugin, nómbrala con su namespace
(`skills: [pb-skills:eecheverria-security]`); con un nombre equivocado se omite sin avisar.

Para probar cambios antes del push: `claude --plugin-dir .` desde la raíz del repo carga esta copia
local del plugin.

> ⚠️ **Sube `version` en los DOS manifiestos en cada cambio** — `.claude-plugin/plugin.json` y la entrada
> del plugin en `.claude-plugin/marketplace.json`. No es cosmético: si la versión no cambia, quien ya
> tiene el plugin instalado **no recibe la actualización** aunque corra `claude plugin marketplace
> update paloblanco`. El catálogo se refresca, pero su copia local del plugin se queda como estaba y la
> única salida es desinstalar y reinstalar. Ya pasó al mergear los PRs #2 y #3.

Un plugin aparte bajo `plugins/` sigue la misma regla con su propia versión: su `plugin.json` y su entrada
en `marketplace.json`. Cambiarlo no obliga a subir la de `pb-skills`.

Un mismo marketplace admite varios plugins, así que más adelante esto se puede partir
(`pb-core` / `pb-frontend` / `pb-backend`) sin que nadie cambie su comando de instalación.
