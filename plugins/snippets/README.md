# Snippets

Un mod de Claude Code: un botón **✎ snippets** en el pie que pone en el prompt, **sin enviarlos**, los textos que se escriben al empezar cada sesión o cada tarea. Quedan en la caja del prompt para retocar lo que cambia (el nombre de la rama, el alcance) y enviarlos.

```text
✎ Snippets · elige uno y queda en el prompt, sin enviarse
  1  Arranque de sesión  /snip arranque
  2  Feature o bug       /snip feature-or-bug
  3  Cierre              /snip cierre
  4  Historias a Jira    /snip jira
  5  Despliegue a PROD   /snip despliegue
  6  Revisión de UI      /snip revision-ui
  ✓ «Feature o bug» quedó en el prompt: edítalo y envíalo.
```

- **El botón** abre el menú; un clic en un texto lo pone en el prompt. Por debajo de 100 columnas el botón es solo `✎`. Solo aparece si hay textos.
- **`/snip`** abre el mismo menú. **`/snip feature-or-bug`** pone ese texto directo, y **`/snip arranque feature-or-bug`** pone varios seguidos, en ese orden.
- **No borra lo que escribiste**: si el prompt ya tiene algo, el texto se agrega al final, separado por una línea en blanco. Así, desde el menú, se pueden sumar varios.
- **Son mensajes por defecto**: cada texto empieza avisando que las observaciones del final mandan sobre él, y todos terminan en `Observaciones:`, donde queda el cursor. Ahí va lo que cambia el texto por defecto para esta vez; si no hay nada, se envía vacío.
- **Lo que cambia cada vez va al final**, justo antes de `Observaciones:` (`Descripción:`, `Semana:`). Lo que casi nunca cambia va ya llenado con su valor de siempre (`Rama de partida: main`), para tocarlo solo cuando haga falta. Si algo tiene que ir en medio, márcalo con corchetes (`[qué probar]`) para encontrarlo al editar.

## Los textos

Cada texto es un `.md` en [`snippets/`](snippets/):

```markdown
# Feature o bug

Mensaje por defecto: si las observaciones del final cambian algo de este texto, mandan las observaciones.

Vamos a trabajar en el cambio descrito al final de este mensaje. …

Rama de partida: main
Descripción:
Observaciones:
```

- **El nombre del archivo** da el orden y la clave: `02-feature-or-bug.md` sale segundo y se pide con `/snip feature-or-bug`.
- **La primera línea `# …`** es el título del menú y no se copia al prompt; el resto sí.
- **Para agregar o cambiar uno**, edita el `.md` y **sube la versión del plugin** (su `plugin.json` y su entrada en el `marketplace.json` de la raíz): sin eso, quien ya lo tiene instalado no recibe el cambio.
- **Son para el equipo**: escríbelos sin datos de una persona ni de una máquina.
- **Uno nuevo sigue la misma forma**: el aviso de mensaje por defecto como primer párrafo y `Observaciones:` como última línea.
- **La IA decide el caso**: feature-or-bug distingue feature de bug y aplica las skills de pantalla solo si el cambio toca pantallas; cierre revisa si el PR ya se mergeó y, según eso, hace el push o la limpieza.
- **Varios usan skills del plugin `pb-skills`**: arranque (`eecheverria-senior-dev`), historias a Jira (`eecheverria-write-user-story`), despliegue (`changelog-deploy`), feature-or-bug cuando toca pantallas y revisión de UI (`eecheverria-ux-laws`, `eecheverria-frontend-react`, `eecheverria-ui-craft` y las de design system). Instálalo también (`claude plugin install pb-skills@paloblanco`).

## Instalar

```bash
claude plugin marketplace add ErickEcheverria/eecheverria-skills
claude plugin install snippets@paloblanco
```

Lo mismo desde una sesión: `/plugin marketplace add …` y `/plugin install …`. Se activa en las sesiones que se abran después.

## Desarrollo

Desde la raíz del repo:

```bash
claude plugin validate ./plugins/snippets
claude plugin test ./plugins/snippets       # corre hooks/register.test.tsx contra el motor
claude --plugin-dir ./plugins/snippets       # una sesión con esta copia local cargada
```

El mod está en `hooks/register.tsx`; `types/index.d.ts` declara lo que guarda en `$.state`.
