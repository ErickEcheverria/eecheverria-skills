import { expect, mock, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'
import type { On, SessionContextUsage, SessionMeasureInput, UsageUnit } from 'claude-code'

const SESSION = { cwd: 'C:/proyectos/tratos', surface: 'terminal', isInteractive: true } as const
const FOOTER = { plugin: 'context-meter', component: 'SessionMode', requestId: 'footer', props: { modes: [] } } as const
const message = (id: string, surface: 'terminal' | 'desktop' = 'terminal') =>
  ({ plugin: 'context-meter', component: 'Placed', requestId: id, surface, props: { id, plugin: 'context-meter' } } as const)
const terminal = (columns: number) => ({ ...FOOTER, surface: 'terminal', viewport: { columns, rows: 30 } } as const)

// La ventana del modelo (la de la status line) y la de compactación (la de /context): no son la misma.
const MODEL_WINDOW = 1_000_000
const LIMIT = 400_000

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
  maxTokens: LIMIT,
  rawMaxTokens: LIMIT,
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
  // El pie propio del motor: la etiqueta del modo de permisos (12 columnas), y la pista tal cual.
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>auto mode on</Text>
  })
}

/** Lo que el motor avisa tras una respuesta: el porcentaje que trae es el de la ventana del modelo. */
const measured = (tokens: number, changed: UsageUnit[] = ['context']): SessionMeasureInput =>
  ({ context: { tokens, window: MODEL_WINDOW, percent: Math.round((tokens / MODEL_WINDOW) * 100) }, rateLimits: [], changed })

const meterAt = async ($: Parameters<TestBody>[0], columns: number) => {
  const footer = await $.ui.mount(terminal(columns))
  const text = (await footer.find({ key: 'context' }))?.text
  await footer.unmount()
  return text
}

test('antes de la primera respuesta el medidor dice la ventana de compactación, no la del modelo', async ($, on) => {
  engine(on, { context: { window: MODEL_WINDOW } })
  await $.session.start(SESSION)
  const footer = await $.ui.mount(terminal(160))
  expect((await footer.find({ key: 'context' }))?.text).toBe('○ ctx 400k')
  expect(await footer.find({ type: 'Text', text: /auto mode on/ })).toBeDefined()
  await footer.unmount()
})

test('mide contra la ventana de compactación, como /context: 88.4k es 22% de 400k, no 9% de 1M', async ($, on) => {
  engine(on, { context: { window: MODEL_WINDOW } })
  await $.session.start(SESSION)
  await $.session.measure(measured(88_400))
  expect(await meterAt($, 160)).toBe('◔ 22% ━━──────── 88.4k/400k')
  const desktop = await $.ui.mount({ ...FOOTER, surface: 'desktop' })
  expect((await desktop.find({ key: 'context' }))?.text).toBe('◔ 22% ━━──────── 88.4k/400k')
  await desktop.unmount()
})

test('sin ventana de compactación conocida mide contra la del modelo', async ($, on) => {
  engine(on, { context: { window: MODEL_WINDOW } }, null)
  await $.session.start(SESSION)
  await $.session.measure(measured(88_400))
  expect(await meterAt($, 160)).toBe('○ 9% ━───────── 88.4k/1M')
})

test('se ajusta al espacio que deja el pie: suelta primero los tokens, luego la barra', async ($, on) => {
  engine(on, { context: { window: MODEL_WINDOW } })
  await $.session.start(SESSION)
  await $.session.measure(measured(88_400))
  expect(await meterAt($, 80)).toBe('◔ 22% ━━──────── 88.4k/400k')
  expect(await meterAt($, 64)).toBe('◔ 22% ━━────────')
  expect(await meterAt($, 50)).toBe('◔ 22%')
})

test('una pista larga después del modo le quita espacio al medidor', async ($, on) => {
  engine(on, { context: { window: MODEL_WINDOW } })
  await $.session.start(SESSION)
  await $.session.measure(measured(88_400))
  expect(await meterAt($, 100)).toBe('◔ 22% ━━──────── 88.4k/400k')
  const hint = await $.ui.mount({
    plugin: 'context-meter', component: 'PromptHint', requestId: 'hint', surface: 'terminal',
    props: { hint: '(shift+tab to cycle) · esc to interrupt!' }
  } as never)
  await hint.unmount()
  expect(await meterAt($, 100)).toBe('◔ 22% ━━────────')
})

test('el círculo se llena con el contexto y la barra no pasa de diez celdas', async ($, on) => {
  engine(on, { context: { window: MODEL_WINDOW } })
  await $.session.start(SESSION)
  await $.session.measure(measured(396_000))
  expect(await meterAt($, 160)).toBe('● 99% ━━━━━━━━━━ 396k/400k')
})

test('una medida que no cambia el contexto no mueve el medidor', async ($, on) => {
  engine(on, { context: { window: MODEL_WINDOW } })
  await $.session.start(SESSION)
  await $.session.measure(measured(40_000))
  await $.session.measure(measured(300_000, ['cost']))
  expect(await meterAt($, 50)).toBe('○ 10%')
})

test('un clic pone el desglose en el chat, sin las filas diferidas ni las vacías', async ($, on) => {
  const placed: string[] = []
  engine(on, { context: { tokens: 176_800, window: MODEL_WINDOW, percent: 18 } }, BREAKDOWN, placed)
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
  engine(on, { context: { window: MODEL_WINDOW } }, null, placed)
  await $.session.start(SESSION)
  const footer = await $.ui.mount(terminal(160))
  await footer.press({ key: 'context' })
  await footer.unmount()
  const ui = await $.ui.mount(message(placed[0]!))
  expect(await ui.find({ type: 'Text', text: /✕ Esta sesión no da el desglose del contexto/ })).toBeDefined()
  await ui.unmount()
})
