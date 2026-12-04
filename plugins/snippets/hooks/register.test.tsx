import { expect, mock, test } from 'claude-code/testing'
import type { FsEntry, On } from 'claude-code'

const SESSION = { cwd: 'C:/proyectos/tratos', surface: 'terminal', isInteractive: true } as const
const run = (args: string) =>
  ({ command: 'snip', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 160 } } as const)
const FOOTER = { plugin: 'snippets', component: 'SessionMode', requestId: 'footer', props: { modes: [] } } as const
const menu = (id: string, surface: 'terminal' | 'desktop' = 'terminal') =>
  ({ plugin: 'snippets', component: 'Placed', requestId: id, surface, props: { id, plugin: 'snippets' } } as const)

/** Los archivos de la carpeta snippets/ del plugin, por nombre. */
function team (): Record<string, string> {
  return {
    '02-feature.md': '# Nueva feature\r\n\r\nA partir de main, crea la rama feat/[nombre-feature].\r\n',
    '01-arranque.md': '\uFEFF# Arranque de sesión\n\nCambia a la rama main y baja los cambios.\n',
    '03-pruebas.md': '# Pruebas con Chrome\n\nLevanta el proyecto en local.\n\nDéjalo abierto.\n',
    'notas.txt': 'no es un snippet',
    '04-vacio.md': '# Vacío\n\n'
  }
}

/** Lo que el mod escribió en el prompt, con el modo. */
type Fill = { text: string; mode: string }

/** El plugin, su carpeta y el prompt que hay debajo del mod. */
function engine (
  on: On,
  files: Record<string, string>,
  draft = { text: '' },
  fills: Fill[] = [],
  placed: string[] = [],
  refusal?: 'dialog' | 'no_composer'
) {
  // La raíz del plugin depende de dónde corre: se reconoce la carpeta por su final, con cualquier barra.
  const inSnippets = (path: string) => /[\\/]snippets[\\/]([^\\/]+)$/.exec(path)?.[1]
  on('fs.list', (_, e) => ({
    value: /[\\/]snippets$/.test(e.path)
      ? Object.keys(files).map((name): FsEntry => ({ name, kind: 'file', size: 0, mtimeMs: 0, isLink: false }))
      : []
  }))
  on('fs.read', (_, e) => {
    const name = inSnippets(e.path)
    return name !== undefined && files[name] !== undefined ? { value: files[name] } : { deny: `ENOENT: ${e.path}` }
  })
  on('prompt.read', () => ({ value: { text: draft.text, cursor: draft.text.length } }))
  on('prompt.fill', (_, e) => {
    // Un diálogo abierto tiene las teclas: el prompt no acepta nada.
    if (refusal) return { isFilled: false, refusal }
    fills.push({ text: e.text, mode: e.mode })
    draft.text = e.mode === 'replace' ? e.text : draft.text + e.text
    return { isFilled: true }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  mock.clock(on, { now: Date.parse('2026-12-04T12:00:00Z') })
  on('command.register', () => ({ value: { command: 'snip' } }))
  on('ui.place', (_, e) => {
    placed.push(e.id)
    return { value: { isPlaced: true, requestId: e.id } }
  })
  // El pie propio del motor: la etiqueta del modo de permisos.
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>auto mode on</Text>
  })
}

test('el botón del pie muestra el menú con los snippets en orden, sin los que no son .md ni los vacíos', async ($, on) => {
  const placed: string[] = []
  engine(on, team(), { text: '' }, [], placed)
  await $.session.start(SESSION)
  const footer = await $.ui.mount({ ...FOOTER, surface: 'terminal' })
  expect((await footer.find({ key: 'snippets' }))?.text).toBe('✎ snippets')
  expect(await footer.find({ type: 'Text', text: /auto mode on/ })).toBeDefined()
  await footer.press({ key: 'snippets' })
  await footer.unmount()
  expect(placed.length).toBe(1)

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount(menu(placed[0]!, surface))
    expect((await ui.find({ key: 's:arranque' }))?.text).toMatch(/1\s+Arranque de sesión\s+\/snip arranque/)
    expect((await ui.find({ key: 's:feature' }))?.text).toMatch(/2\s+Nueva feature/)
    expect((await ui.find({ key: 's:pruebas' }))?.text).toMatch(/3\s+Pruebas con Chrome/)
    expect(await ui.find({ key: 's:vacio' })).toBeUndefined()
    expect(await ui.find({ type: 'Text', text: /notas/ })).toBeUndefined()
    await ui.unmount()
  }
})

test('en una terminal angosta el botón es solo el glifo', async ($, on) => {
  engine(on, team())
  await $.session.start(SESSION)
  const footer = await $.ui.mount({ ...FOOTER, surface: 'terminal', viewport: { columns: 80, rows: 30 } })
  expect((await footer.find({ key: 'snippets' }))?.text).toBe('✎')
  await footer.unmount()
})

test('sin snippets no hay botón y el pie queda como estaba', async ($, on) => {
  engine(on, { 'notas.txt': 'nada' })
  await $.session.start(SESSION)
  const footer = await $.ui.mount({ ...FOOTER, surface: 'terminal' })
  expect(await footer.find({ key: 'snippets' })).toBeUndefined()
  expect(await footer.find({ type: 'Text', text: /auto mode on/ })).toBeDefined()
  await footer.unmount()
})

test('elegir un snippet lo pone en el prompt vacío sin su título, y lo dice', async ($, on) => {
  const placed: string[] = []
  const fills: Fill[] = []
  engine(on, team(), { text: '' }, fills, placed)
  await $.command.run(run(''))
  const ui = await $.ui.mount(menu(placed[0]!))
  await ui.press({ key: 's:arranque' })
  expect(fills).toEqual([{ text: 'Cambia a la rama main y baja los cambios.', mode: 'append' }])
  expect(await ui.find({ type: 'Text', text: /✓ «Arranque de sesión» quedó en el prompt/ })).toBeDefined()
  await ui.unmount()
})

test('con algo ya escrito, el snippet se agrega al final separado por una línea en blanco', async ($, on) => {
  const placed: string[] = []
  const fills: Fill[] = []
  const draft = { text: 'Hola' }
  engine(on, team(), draft, fills, placed)
  await $.command.run(run(''))
  const ui = await $.ui.mount(menu(placed[0]!))
  await ui.press({ key: 's:arranque' })
  await ui.press({ key: 's:pruebas' })
  expect(fills.map(fill => fill.mode)).toEqual(['append', 'append'])
  expect(draft.text).toBe(
    'Hola\n\nCambia a la rama main y baja los cambios.\n\nLevanta el proyecto en local.\n\nDéjalo abierto.'
  )
  await ui.unmount()
})

test('/snip con claves pone esos textos seguidos, sin pasar por el menú, y quita los \\r', async ($, on) => {
  const placed: string[] = []
  const fills: Fill[] = []
  engine(on, team(), { text: '' }, fills, placed)
  const result = await $.command.run(run('Feature pruebas'))
  expect(placed.length).toBe(0)
  expect(fills).toEqual([{
    text: 'A partir de main, crea la rama feat/[nombre-feature].\n\nLevanta el proyecto en local.\n\nDéjalo abierto.',
    mode: 'append'
  }])
  expect(result.isTextDisplayOnly).toBe(true)
  expect(result.text).toMatch(/^✎ «Nueva feature» \+ «Pruebas con Chrome» quedaron en el prompt/)
})

test('/snip con una clave que no existe no escribe nada y dice cuáles hay', async ($, on) => {
  const fills: Fill[] = []
  engine(on, team(), { text: '' }, fills)
  const result = await $.command.run(run('feature fix'))
  expect(fills.length).toBe(0)
  expect(result.text).toBe('No hay snippet "fix". Hay: arranque, feature, pruebas.')
})

test('si el prompt no acepta el texto, el menú lo dice como error', async ($, on) => {
  const placed: string[] = []
  engine(on, team(), { text: '' }, [], placed, 'dialog')
  await $.command.run(run(''))
  const ui = await $.ui.mount(menu(placed[0]!))
  await ui.press({ key: 's:feature' })
  // La razón (`refusal`) solo llega cuando la da el motor; la de un hook se pierde en el camino.
  expect(await ui.find({ type: 'Text', text: /✕ No se pudo escribir en el prompt/ })).toBeDefined()
  await ui.unmount()
})

test('/snip respeta el orden de las claves y se agrega a lo ya escrito', async ($, on) => {
  const draft = { text: 'Contexto:\n' }
  engine(on, team(), draft)
  await $.command.run(run('pruebas arranque'))
  expect(draft.text).toBe(
    'Contexto:\n\nLevanta el proyecto en local.\n\nDéjalo abierto.\n\nCambia a la rama main y baja los cambios.'
  )
})

test('/snip dice el error si el prompt no acepta el texto', async ($, on) => {
  engine(on, team(), { text: '' }, [], [], 'no_composer')
  const result = await $.command.run(run('feature'))
  expect(result.text).toMatch(/^✕ No se pudo escribir en el prompt/)
  expect(result.isTextDisplayOnly).toBe(true)
})

test('las claves no tienen espacios, una clave repetida se queda con el primer archivo y sin título vale la clave', async ($, on) => {
  const placed: string[] = []
  const fills: Fill[] = []
  engine(on, {
    '01-feature.md': '# Feature A\n\nuno',
    '05-Feature.md': '# Feature B\n\ndos',
    '04-nueva feature.md': 'Sin título.\nSegunda línea.',
    '2024.md': '# Solo número\n\nno tiene clave',
    '06-blanco.md': '#   \nEl título está en blanco.'
  }, { text: '' }, fills, placed)
  await $.command.run(run(''))
  const ui = await $.ui.mount(menu(placed[0]!))
  expect((await ui.find({ key: 's:feature' }))?.text).toMatch(/Feature A/)
  expect(await ui.find({ type: 'Text', text: /Feature B|Solo número/ })).toBeUndefined()
  expect((await ui.find({ key: 's:nueva-feature' }))?.text).toMatch(/nueva-feature\s+\/snip nueva-feature/)
  expect((await ui.find({ key: 's:blanco' }))?.text).toMatch(/blanco\s+\/snip blanco/)
  await ui.unmount()

  await $.command.run(run('nueva-feature'))
  expect(fills.at(-1)?.text).toBe('Sin título.\nSegunda línea.')
})
