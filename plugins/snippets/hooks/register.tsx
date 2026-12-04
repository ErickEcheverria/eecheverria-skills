import { atom, read, update } from 'claude-code'
import type { EngineInterface, FsEntry, Register, RenderNode } from 'claude-code'

import type { Message, Notice, Snippet } from '../types'

// Los textos de la carpeta snippets/, en el orden de sus archivos. Cambia la etiqueta si cambian los campos de Snippet.
const snippets = atom({ plugin: 'snippets', key: 'snippets' } as const, [], { shape: 'snippets-1' })
// Lo que muestra cada menú puesto en el chat, por su id. Cambia la etiqueta si cambian los campos de Message.
const messages = atom({ plugin: 'snippets', key: 'messages' } as const, {}, { shape: 'messages-1' })

const SEPARATOR = ' · '
// Por debajo de estas columnas el botón del pie es solo el glifo.
const NARROW_COLUMNS = 100
const MESSAGES_KEPT = 20
const INDENT = 2
const BOM = 0xfeff

// Distingue dos menús puestos en el mismo milisegundo.
let placed = 0

/**
 * `01-arranque.md` → `arranque`: sin el número de orden ni la extensión, en minúsculas y sin espacios, que
 * `/snip` separa las claves por espacios (`04-nueva feature.md` → `nueva-feature`).
 */
const keyOf = (file: string) =>
  file.replace(/\.md$/i, '').replace(/^\d+[-_ ]*/, '').trim().toLowerCase().replace(/\s+/g, '-')

/** El título sale de la primera línea `# …`; el resto es el texto. Un archivo sin texto no es snippet. */
function parse (key: string, source: string): Snippet | undefined {
  // Sin BOM y con cualquier fin de línea: con autocrlf, en Windows llegan con \r\n.
  const lines = (source.charCodeAt(0) === BOM ? source.slice(1) : source).split(/\r?\n/)
  const first = lines.findIndex(line => line.trim() !== '')
  const heading = first >= 0 ? /^#\s+(\S.*?)\s*$/.exec(lines[first] ?? '') : null
  const text = (heading ? lines.slice(first + 1) : lines).join('\n').trim()
  return text === '' ? undefined : { key, title: heading?.[1] ?? key, text }
}

/**
 * Lee los .md de la carpeta snippets/ del plugin y los deja en el estado. Un nombre que no deja clave
 * (`01.md`) no entra, y si dos archivos dan la misma clave gana el primero: cada clave pide un solo texto.
 */
async function load ($: EngineInterface): Promise<Snippet[]> {
  const folder = `${$.plugin.root.replace(/\\/g, '/')}/snippets`
  const entries = await $.fs.list(folder).catch((): FsEntry[] => [])
  const files = entries
    .filter(entry => entry.kind === 'file' && /\.md$/i.test(entry.name) && keyOf(entry.name) !== '')
    .sort((a, b) => a.name.localeCompare(b.name))
  const found = await Promise.all(files.map(async ({ name }) => {
    const source = await $.fs.read(`${folder}/${name}`).catch(() => undefined)
    return typeof source === 'string' ? parse(keyOf(name), source) : undefined
  }))
  const list = found.filter((snippet, i): snippet is Snippet =>
    snippet !== undefined && found.findIndex(other => other?.key === snippet.key) === i)
  await update($, snippets, () => list)
  return list
}

/** Lo que va entre lo ya escrito y el snippet para que quede una línea en blanco: cuenta los saltos del final. */
function gapAfter (draft: string) {
  if (draft.trim() === '') return ''
  const newlines = (/\s*$/.exec(draft)?.[0].match(/\n/g) ?? []).length
  return '\n'.repeat(Math.max(0, 2 - newlines))
}

/**
 * Pone los textos al final de lo que ya hay en el prompt, sin enviarlos: quien los usa los edita y envía.
 * Siempre agrega y nunca reemplaza: si la lectura del prompt llega vacía sin estarlo (otro plugin la niega, o
 * dos clics seguidos), reemplazar borraría lo escrito.
 */
async function fill ($: EngineInterface, chosen: Snippet[]): Promise<Notice> {
  const draft = (await $.prompt.read()).text
  const body = chosen.map(snippet => snippet.text).join('\n\n')
  const filled = await $.prompt.fill({ text: gapAfter(draft) + body, mode: 'append' })
  const names = chosen.map(snippet => `«${snippet.title}»`).join(' + ')
  if (filled.isFilled) {
    return { text: `${names} ${chosen.length === 1 ? 'quedó' : 'quedaron'} en el prompt: edítalo y envíalo.`, isError: false }
  }
  // Nadie contestó: el texto pudo haber entrado. Volver a pulsar lo duplicaría.
  if (filled.refusal === 'unanswered') return { text: `No se confirmó si ${names} entró: revisa el prompt antes de volver a pulsar.`, isError: true }
  const why = filled.refusal === 'dialog' ? ': hay un diálogo abierto' : filled.refusal === 'no_composer' ? ': esta sesión no tiene prompt' : ''
  return { text: `No se pudo escribir en el prompt${why}.`, isError: true }
}

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))

async function post ($: EngineInterface) {
  await load($)
  const id = `snip-${await $.clock.now()}-${placed++}`
  const message: Message = { notice: null }
  await update($, messages, all => Object.fromEntries([...Object.entries(all), [id, message]].slice(-MESSAGES_KEPT)))
  return $.ui.place({ id })
}

async function choose ($: EngineInterface, id: string, key: string) {
  const snippet = (await read($, snippets)).find(s => s.key === key)
  let notice: Notice
  try {
    notice = snippet ? await fill($, [snippet]) : { text: 'Ese snippet ya no está.', isError: true }
  } catch (error) {
    notice = { text: messageOf(error), isError: true }
  }
  await update($, messages, all => (all[id] ? { ...all, [id]: { notice } } : all))
}

/** Si un dibujo de abajo no muestra nada: ni texto ni controles. */
function isBlank (node: RenderNode | undefined): boolean {
  if (node === undefined || node === null) return true
  if (typeof node === 'string') return node.trim() === ''
  if (node.type === 'engine') return true
  return (node.type === 'Box' || node.type === 'Text') && (node.children ?? []).every(isBlank)
}

export const register: Register = on => {
  placed = 0

  on('session.start', async ($, e, next) => {
    const started = await next(e)
    await $.command.register({
      name: 'snip',
      description: 'Pone en el prompt, sin enviarlo, un texto frecuente; sin clave muestra la lista',
      argumentHint: '[clave …]'
    })
    await load($)
    return started
  })

  // `/snip` muestra el menú; `/snip feature pruebas` pone esos textos seguidos, en ese orden.
  // Lo que responde es para quien lo escribió, no para el modelo: no va en ninguna petición.
  on('command.run', { command: 'snip' }, async ($, e) => {
    const say = (text: string) => ({ text, isTextDisplayOnly: true as const })
    const keys = e.args.trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (keys.length === 0) {
      const posted = await post($)
      return posted.isPlaced ? {} : say(`No se pudo mostrar la lista: ${posted.reason}`)
    }
    const all = await load($)
    if (all.length === 0) return say('No hay snippets en la carpeta snippets/ del plugin.')
    const missing = keys.filter(key => !all.some(snippet => snippet.key === key))
    if (missing.length > 0) {
      return say(`No hay snippet ${missing.map(key => `"${key}"`).join(', ')}. Hay: ${all.map(s => s.key).join(', ')}.`)
    }
    let notice: Notice
    try {
      notice = await fill($, keys.map(key => all.find(snippet => snippet.key === key)!))
    } catch (error) {
      notice = { text: messageOf(error), isError: true }
    }
    return say((notice.isError ? '✕ ' : '✎ ') + notice.text)
  })

  // El pie, junto al modo de permisos: lo de abajo y luego el botón. Nada si no hay snippets.
  on('ui.render', { component: 'SessionMode' }, async ($, e, next) => {
    const [list, beneath] = await Promise.all([read($, snippets), next(e)])
    if (list.length === 0) return beneath
    const { Box, Button, Text } = $.ui.resolve(e)
    const hasBeneath = e.props.modes.length > 0 || !isBlank(beneath)
    const isNarrow = e.surface === 'terminal' && (e.viewport?.columns ?? Infinity) < NARROW_COLUMNS

    return (
      <Box flexDirection="row">
        {hasBeneath ? beneath : null}
        {hasBeneath ? <Text dimColor>{SEPARATOR}</Text> : null}
        <Button key="snippets" plain onPress={() => void post($).catch(() => {})}>
          <Text color="claude">{isNarrow ? '✎' : '✎ snippets'}</Text>
        </Button>
      </Box>
    )
  })

  // Un menú: cada snippet es un botón que lo pone en el prompt. Se dibuja con los textos vivos.
  on('ui.render', { component: 'Placed' }, async ($, e, next) => {
    if (e.props.plugin !== 'snippets') return next(e)
    const id = e.props.id
    const [list, message] = await Promise.all([read($, snippets), read($, messages).then(m => m[id])])
    if (!message) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)
    const width = Math.max(0, ...list.map(snippet => snippet.title.length))
    const pad = ' '.repeat(INDENT)

    return (
      <Box flexDirection="column">
        <Box flexDirection="row">
          <Text color="claude">✎ </Text>
          <Text bold>Snippets</Text>
          <Text dimColor>{SEPARATOR}elige uno y queda en el prompt, sin enviarse</Text>
        </Box>
        {list.length === 0 && <Text dimColor>{pad}No hay snippets en la carpeta snippets/ del plugin.</Text>}
        {list.map((snippet, i) => (
          <Button key={`s:${snippet.key}`} plain onPress={() => void choose($, id, snippet.key).catch(() => {})}>
            <Text dimColor>{`${pad}${i + 1}  `}</Text>
            <Text color="claude">{snippet.title.padEnd(width)}</Text>
            <Text dimColor>{`  /snip ${snippet.key}`}</Text>
          </Button>
        ))}
        {message.notice && (
          <Box paddingLeft={INDENT}>
            <Text color={message.notice.isError ? 'error' : 'success'}>{(message.notice.isError ? '✕ ' : '✓ ') + message.notice.text}</Text>
          </Box>
        )}
      </Box>
    )
  })
}
