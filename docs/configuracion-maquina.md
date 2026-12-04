# Configuración de Claude Code: plugins y settings

Cómo está armada la máquina principal, para dejar otra igual. Última revisión: 4 de diciembre de 2026.

Si cambias algo de esto en una máquina (instalas o quitas un plugin, cambias un setting), actualiza este
archivo en el mismo PR: es la referencia para las demás.

## 1. Marketplaces

| Marketplace | Repo | Para qué |
|---|---|---|
| `paloblanco` | `ErickEcheverria/eecheverria-skills` | Este repo: skills y plugins propios |
| `better-claude` | `midudev/better-claude` | `sub-meter`, `commit` e `image-preview` |

Los marketplaces que trae Claude Code (`claude-plugins-official` y el directorio de Anthropic) no se agregan a mano.

## 2. Plugins

| Plugin | Marketplace | Qué hace |
|---|---|---|
| `pb-skills` | paloblanco | Las skills (`eecheverria-senior-dev`, `idea-refine`, `write-user-story`…) y los agentes revisores |
| `git-branches` | paloblanco | ⎇ branches en el pie: ramas de cada proyecto, cambiar y hacer pull |
| `snippets` | paloblanco | ✎ snippets y `/snip`: textos frecuentes al prompt sin enviarlos |
| `context-meter` | paloblanco | ◔ cuánto contexto va usado, en el pie; un clic da el desglose |
| `sub-meter` | better-claude | Uso de la suscripción (5h y semanal) en el pie |
| `commit` | better-claude | `/commit:commit`: commits semánticos |
| `image-preview` | better-claude | Vista previa de imágenes |

**Llegan solos, sin instalar nada:**

- `linkedin-skills`: se sincroniza desde la cuenta de claude.ai.
- Los `cc-plugin-*`: vienen con Claude Code.

**No se usan** (si una máquina los tiene, quítalos):

```bash
claude plugin uninstall dev-servers@paloblanco
claude plugin uninstall narrator@better-claude
```

## 3. Instalar en una máquina nueva

```bash
claude plugin marketplace add ErickEcheverria/eecheverria-skills
claude plugin marketplace add midudev/better-claude

claude plugin install pb-skills@paloblanco
claude plugin install git-branches@paloblanco
claude plugin install snippets@paloblanco
claude plugin install context-meter@paloblanco

claude plugin install sub-meter@better-claude
claude plugin install commit@better-claude
claude plugin install image-preview@better-claude
```

Sirve igual en PowerShell que en bash. Al terminar, abre una sesión nueva: los plugins cargan al iniciar.

El marketplace `paloblanco` se clona por SSH (`git@github.com`). Si `marketplace add` falla por acceso, la
máquina necesita la llave SSH de la cuenta **personal** de GitHub, no la de trabajo.

## 4. Settings (`~/.claude/settings.json`)

Estos son los settings que se comparten entre máquinas. Mézclalos con el `settings.json` que ya tenga la
otra máquina en vez de reemplazarlo entero:

```json
{
  "model": "opus",
  "effortLevel": "high",
  "modelSettings": {
    "claude-opus-5": { "effortLevel": "high" },
    "claude-opus-5-5": { "effortLevel": "high", "autoCompactWindow": 400000 },
    "claude-fable-5-2": { "effortLevel": "high" }
  },
  "advisorModel": "fable",
  "autoUpdatesChannel": "latest",
  "tui": "fullscreen",
  "theme": "dark",
  "verbose": false,
  "agentPushNotifEnabled": true,
  "enabledPlugins": {
    "pb-skills@paloblanco": true,
    "git-branches@paloblanco": true,
    "snippets@paloblanco": true,
    "context-meter@paloblanco": true,
    "sub-meter@better-claude": true,
    "commit@better-claude": true,
    "image-preview@better-claude": true
  },
  "extraKnownMarketplaces": {
    "paloblanco": { "source": { "source": "github", "repo": "ErickEcheverria/eecheverria-skills" } },
    "better-claude": { "source": { "source": "github", "repo": "midudev/better-claude" } }
  }
}
```

Qué hace cada uno:

| Setting | Valor | Por qué |
|---|---|---|
| `model` | `opus` | Modelo por defecto de la sesión |
| `effortLevel` y `modelSettings.*.effortLevel` | `high` | Razonamiento alto por defecto, también por modelo |
| `modelSettings.claude-opus-5-5.autoCompactWindow` | `400000` | Ventana de compactación: Claude Code compacta solo al acercarse a 400k, aunque el modelo admite 1M. Es la ventana contra la que mide `context-meter` |
| `advisorModel` | `fable` | El modelo del revisor (`advisor`) |
| `autoUpdatesChannel` | `latest` | Actualizaciones de Claude Code al día |
| `tui` / `theme` | `fullscreen` / `dark` | Interfaz a pantalla completa, tema oscuro |
| `agentPushNotifEnabled` | `true` | Notificaciones cuando un agente termina |

**Lo que no se copia entre máquinas:**

- **`statusLine`**: no se usa. El contexto lo muestra `context-meter` y el uso de la suscripción, `sub-meter`. Si otra máquina tiene uno, quítalo.
- **`permissions.allow`**: son permisos que se fueron aprobando en cada máquina; que cada una junte los suyos.
- **`autoMode`**: describe los proyectos y rutas de cada máquina (repos de confianza, scripts sensibles). Se arma solo en cada una a medida que se usa el modo automático.
- **`claude-code-warp`** en `extraKnownMarketplaces`: está agregado, pero no se instala nada de él.

## 5. Mantenerlas al día

Los plugins se actualizan solos al abrir sesión. Para traer un cambio en el momento:

```bash
claude plugin marketplace update paloblanco
claude plugin update [plugin]@paloblanco
```

El cambio se ve en la siguiente sesión que se abra.
