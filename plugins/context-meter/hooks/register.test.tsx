import { expect, mock, test } from 'claude-code/testing'
import type { On, SessionContextUsage, SessionMeasureInput, UsageUnit } from 'claude-code'

const SESSION = { cwd: 'C:/proyectos/tratos', surface: 'terminal', isInteractive: true } as const
const FOOTER = { plugin: 'context-meter', component: 'SessionMode', requestId: 'footer', props: { modes: [] } } as const
const message = (id: string, surface: 'terminal' | 'desktop' = 'terminal') =>
  ({ plugin: 'context-meter', component: 'Placed', requestId: id, surface, props: { id, plugin: 'context-meter' } } as const)
const terminal = (columns: number) => ({ ...FOOTER, surface: 'terminal', viewport: { columns, rows: 30 } } as const)

const WINDOW = 400_000

/** El desglose que daría /context: con una fila diferida y una vacía, que no se listan. */
const BREAKDOWN = {
  categories: [
    { name: 'System prompt', tokens: 4_300, color: 'promptBorder', isDeferred: false, kind: 'system' },
    { name: 'MCP tools (deferred)', tokens: 174_700, color: 'inactive', isDeferred: true, kind: 'deferred' },
    { name: 'Messages', tokens: 129_800, color: 'permission', isDeferred: false, kind: 'messages' },
    { name: 'Custom agents', tokens: 0, color: 'warning', isDeferred: false, kind: 'agents' },
    { name: 'Free space', tokens: 190_200, color: 'inactive', isDeferred: false, kind: 'free' }
  ],
  totalTokens: 176_800,
  maxTokens: WINDOW,
  rawMaxTokens: WINDOW,
  percentage: 44,
  model: 'claude-opus-5-5',
  isAutoCompactEnabled: true,
  autoCompactThreshold: 367_000
}

/** Lo que el motor dice del contexto: `live` es la medida de ahora; `breakdown`, el desglose o nada. */
function engine (on: On, live: { context: SessionContextUsage }, breakdown: unknown = BREAKDOWN, placed: string[] = []) {
  on('session.usage', (_, e) => {
    const asked = (e as { breakdown?: string } | undefined)?.breakdown !== undefined
    return { value: { startedAt: 0, rateLimits: [], context: { ...live.context, ...(asked && breakdown ? { breakdown } : {}) } } as never }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.measure', (_, e) => ({ changed: e.changed }))
  mock.clock(on, { now: Date.parse('2026-12-04T12:00:00Z') })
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

/** Lo que el motor avisa tras una respuesta. */
const measured = (context: SessionContextUsage, changed: UsageUnit[] = ['context']): SessionMeasureInput =>
  ({ context, rateLimits: [], changed })

test('antes de la primera respuesta el medidor solo dice el tamaño de la ventana', async ($, on) => {
  engine(on, { context: { window: WINDOW } })
  await $.session.start(SESSION)
  const footer = await $.ui.mount(terminal(160))
  expect((await footer.find({ key: 'context' }))?.text).toBe('○ ctx 400k')
  expect(await footer.find({ type: 'Text', text: /auto mode on/ })).toBeDefined()
  await footer.unmount()
})

test('tras una respuesta muestra glifo, porcentaje, barra y tokens, y se encoge en terminales angostas', async ($, on) => {
  engine(on, { context: { window: WINDOW } })
  await $.session.start(SESSION)
  await $.session.measure(measured({ tokens: 176_800, window: WINDOW, percent: 44 }))

  const wide = await $.ui.mount(terminal(160))
  expect((await wide.find({ key: 'context' }))?.text).toBe('◑ 44% ━━━━────── 176.8k/400k')
  await wide.unmount()
  const medium = await $.ui.mount(terminal(120))
  expect((await medium.find({ key: 'context' }))?.text).toBe('◑ 44% ━━━━──────')
  await medium.unmount()
  const narrow = await $.ui.mount(terminal(80))
  expect((await narrow.find({ key: 'context' }))?.text).toBe('◑ 44%')
  await narrow.unmount()
  const desktop = await $.ui.mount({ ...FOOTER, surface: 'desktop' })
  expect((await desktop.find({ key: 'context' }))?.text).toBe('◑ 44% ━━━━────── 176.8k/400k')
  await desktop.unmount()
})

test('el círculo se llena con el contexto y la barra no pasa de diez celdas', async ($, on) => {
  engine(on, { context: { window: WINDOW } })
  await $.session.start(SESSION)
  await $.session.measure(measured({ tokens: 396_000, window: WINDOW, percent: 99 }))
  const footer = await $.ui.mount(terminal(160))
  expect((await footer.find({ key: 'context' }))?.text).toBe('● 99% ━━━━━━━━━━ 396k/400k')
  await footer.unmount()
})

test('una medida que no cambia el contexto no mueve el medidor', async ($, on) => {
  engine(on, { context: { window: WINDOW } })
  await $.session.start(SESSION)
  await $.session.measure(measured({ tokens: 40_000, window: WINDOW, percent: 10 }))
  await $.session.measure(measured({ tokens: 300_000, window: WINDOW, percent: 75 }, ['cost']))
  const footer = await $.ui.mount(terminal(80))
  expect((await footer.find({ key: 'context' }))?.text).toBe('○ 10%')
  await footer.unmount()
})

test('un clic pone el desglose en el chat, sin las filas diferidas ni las vacías', async ($, on) => {
  const placed: string[] = []
  engine(on, { context: { tokens: 176_800, window: WINDOW, percent: 44 } }, BREAKDOWN, placed)
  await $.session.start(SESSION)
  const footer = await $.ui.mount(terminal(160))
  await footer.press({ key: 'context' })
  await footer.unmount()
  expect(placed.length).toBe(1)

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount(message(placed[0]!, surface))
    expect(await ui.find({ type: 'Text', text: /176\.8k \/ 400k/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /claude-opus-5-5/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /^Messages\s*$/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /129\.8k\s+32\.5%/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Free space/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /deferred|Custom agents/ })).toBeUndefined()
    expect(await ui.find({ type: 'Text', text: /Se compacta solo al llegar a 367k/ })).toBeDefined()
    await ui.unmount()
  }
})

test('si la sesión no da desglose, el mensaje lo dice', async ($, on) => {
  const placed: string[] = []
  engine(on, { context: { window: WINDOW } }, null, placed)
  await $.session.start(SESSION)
  const footer = await $.ui.mount(terminal(160))
  await footer.press({ key: 'context' })
  await footer.unmount()
  const ui = await $.ui.mount(message(placed[0]!))
  expect(await ui.find({ type: 'Text', text: /✕ Esta sesión no da el desglose del contexto/ })).toBeDefined()
  await ui.unmount()
})
