# Snippets

Un mod de Claude Code: un botón **✎ snippets** en el pie que pone en el prompt, **sin enviarlos**, los textos que se escriben al empezar cada sesión o cada tarea. Quedan en la caja del prompt para retocar lo que cambia (el nombre de la rama, el alcance) y enviarlos.

```text
✎ Snippets · elige uno y queda en el prompt, sin enviarse
  1  Arranque de sesión  /snip arranque
  2  Nueva feature       /snip feature
  3  Bug                 /snip bug
  4  Cierre y push       /snip cierre
  5  Después del merge   /snip merge
  6  Despliegue          /snip despliegue
  ✓ «Nueva feature» quedó en el prompt: edítalo y envíalo.
```

- **El botón** abre el menú; un clic en un texto lo pone en el prompt. Por debajo de 100 columnas el botón es solo `✎`. Solo aparece si hay textos.
- **`/snip`** abre el mismo menú. **`/snip feature`** pone ese texto directo, y **`/snip arranque feature`** pone varios seguidos, en ese orden.
- **No borra lo que escribiste**: si el prompt ya tiene algo, el texto se agrega al final, separado por una línea en blanco. Así, desde el menú, se pueden sumar varios.
- **Lo que cambia cada vez va al final** (`Descripción de la feature:`): el cursor queda justo ahí y solo hay que escribir. Si algo tiene que ir en medio, márcalo con corchetes (`[qué probar]`) para encontrarlo al editar.

## Los textos

Cada texto es un `.md` en [`snippets/`](snippets/):

```markdown
# Nueva feature

Vamos a trabajar en una nueva feature, descrita al final de este mensaje. …

Descripción de la feature:
```

- **El nombre del archivo** da el orden y la clave: `02-feature.md` sale segundo y se pide con `/snip feature`.
- **La primera línea `# …`** es el título del menú y no se copia al prompt; el resto sí.
- **Para agregar o cambiar uno**, edita el `.md` y **sube la versión del plugin** (su `plugin.json` y su entrada en el `marketplace.json` de la raíz): sin eso, quien ya lo tiene instalado no recibe el cambio.
- **Son para el equipo**: escríbelos sin datos de una persona ni de una máquina.
- **El de arranque y el de despliegue usan skills del plugin `pb-skills`** (`eecheverria-senior-dev` y `changelog-deploy`): instálalo también (`claude plugin install pb-skills@paloblanco`).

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
