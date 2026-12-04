import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, RenderNode, SessionContextUsage } from 'claude-code'

import type { Fill, Message, Row } from '../types'

// Cuánto ocupa el contexto ahora. Cambia la etiqueta si cambian los campos de Fill.
const fill = atom({ plugin: 'context-meter', key: 'fill' } as const, { window: 0 }, { shape: 'fill-1' })
// Cada desglose puesto en el chat, por su id. Cambia la etiqueta si cambian los campos de Message.
const messages = atom({ plugin: 'context-meter', key: 'messages' } as const, {}, { shape: 'messages-1' })

const SEPARATOR = ' · '
// En una terminal angosta el medidor es solo el glifo y el porcentaje; en una mediana, con la barra.
const NARROW_COLUMNS = 100
const WIDE_COLUMNS = 140
const CELLS = 10
// Desde qué porcentaje el medidor se pone amarillo y rojo.
const WARNING_AT = 60
const ERROR_AT = 80
const MESSAGES_KEPT = 20
const INDENT = 2

// Distingue dos desgloses puestos en el mismo milisegundo.
let placed = 0

/** 950 → "950", 176_800 → "176.8k", 400_000 → "400k", 1_000_000 → "1M". */
function tokensOf (n: number) {
  const short = (value: number, unit: string) => `${value.toFixed(1).replace(/\.0$/, '')}${unit}`
  if (n < 1000) return String(Math.round(n))
  return n < 1_000_000 ? short(n / 1000, 'k') : short(n / 1_000_000, 'M')
}

/** El porcentaje lleno: el que da el motor o, si no lo da, el que sale de los tokens. */
function percentOf (now: Fill): number | undefined {
  if (now.percent !== undefined) return now.percent
  return now.tokens !== undefined && now.window > 0 ? Math.round((now.tokens / now.window) * 100) : undefined
}

/** ○ ◔ ◑ ◕ ●: el círculo se llena con el contexto. */
const glyphOf = (percent: number) => ['○', '◔', '◑', '◕', '●'][Math.min(4, Math.max(0, Math.round(percent / 25)))]!

const colorOf = (percent: number) => (percent >= ERROR_AT ? 'error' : percent >= WARNING_AT ? 'warning' : 'claude')

async function remember ($: EngineInterface, context: SessionContextUsage) {
  await update($, fill, () => ({ tokens: context.tokens, window: context.window, percent: context.percent }))
}

/** El desglose de ahora, como /context, estimado aquí mismo: no cuesta ninguna petición. */
async function breakdownOf ($: EngineInterface): Promise<Message> {
  const empty: Message = { model: '', total: 0, max: 0, percent: 0, rows: [] }
  try {
    const breakdown = (await $.session.usage({ breakdown: 'summary' })).context.breakdown
    if (!breakdown) return { ...empty, error: 'Esta sesión no da el desglose del contexto.' }
    const rows: Row[] = breakdown.categories
      .filter(category => !category.isDeferred && category.tokens > 0)
      .map(({ name, tokens, color }) => ({ name, tokens, color }))
    return {
      model: breakdown.model,
      total: breakdown.totalTokens,
      max: breakdown.rawMaxTokens,
      percent: breakdown.percentage,
      autoCompactAt: breakdown.isAutoCompactEnabled ? breakdown.autoCompactThreshold : undefined,
      rows
    }
  } catch (error) {
    return { ...empty, error: error instanceof Error ? error.message : String(error) }
  }
}

async function post ($: EngineInterface) {
  const message = await breakdownOf($)
  const id = `ctx-${await $.clock.now()}-${placed++}`
  await update($, messages, all => Object.fromEntries([...Object.entries(all), [id, message]].slice(-MESSAGES_KEPT)))
  return $.ui.place({ id })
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
    await remember($, (await $.session.usage()).context)
    return started
  })

  // El motor avisa cada vez que algo de la status line cambia; aquí solo importa el contexto.
  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('context')) await remember($, e.context)
    return next(e)
  })

  // El pie, junto al modo de permisos: lo de abajo y luego el medidor. Un clic pone el desglose en el chat.
  on('ui.render', { component: 'SessionMode' }, async ($, e, next) => {
    const [now, beneath] = await Promise.all([read($, fill), next(e)])
    const { Box, Button, Text } = $.ui.resolve(e)
    const hasBeneath = e.props.modes.length > 0 || !isBlank(beneath)
    const columns = e.surface === 'terminal' ? (e.viewport?.columns ?? Infinity) : Infinity
    const percent = percentOf(now)

    let meter: RenderNode[]
    if (percent === undefined) {
      // Antes de la primera respuesta no hay medida: solo el tamaño de la ventana, si se sabe.
      meter = [<Text dimColor>{now.window > 0 && columns >= NARROW_COLUMNS ? `○ ctx ${tokensOf(now.window)}` : '○ ctx'}</Text>]
    } else {
      const color = colorOf(percent)
      const filled = Math.round((Math.min(Math.max(percent, 0), 100) / 100) * CELLS)
      meter = [<Text color={color}>{`${glyphOf(percent)} ${Math.round(percent)}%`}</Text>]
      if (columns >= NARROW_COLUMNS) {
        meter.push(<Text color={color}>{' ' + '━'.repeat(filled)}</Text>, <Text dimColor>{'─'.repeat(CELLS - filled)}</Text>)
      }
      if (columns >= WIDE_COLUMNS && now.tokens !== undefined) {
        meter.push(<Text dimColor>{` ${tokensOf(now.tokens)}/${tokensOf(now.window)}`}</Text>)
      }
    }

    return (
      <Box flexDirection="row">
        {hasBeneath ? beneath : null}
        {hasBeneath ? <Text dimColor>{SEPARATOR}</Text> : null}
        <Button key="context" plain onPress={() => void post($).catch(() => {})}>{meter}</Button>
      </Box>
    )
  })

  // Un desglose: la foto del contexto al hacer clic, una fila por categoría, como /context.
  on('ui.render', { component: 'Placed' }, async ($, e, next) => {
    if (e.props.plugin !== 'context-meter') return next(e)
    const message = (await read($, messages))[e.props.id]
    if (!message) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    const pad = ' '.repeat(INDENT)

    if (message.error) {
      return (
        <Box flexDirection="row">
          <Text color="claude">◔ </Text>
          <Text color="error">{`✕ ${message.error}`}</Text>
        </Box>
      )
    }

    const name = Math.max(...message.rows.map(row => row.name.length))
    const tokens = Math.max(...message.rows.map(row => tokensOf(row.tokens).length))
    const share = (n: number) => (message.max > 0 ? `${((n / message.max) * 100).toFixed(1)}%` : '')

    return (
      <Box flexDirection="column">
        <Box flexDirection="row">
          <Text color={colorOf(message.percent)}>{`${glyphOf(message.percent)} `}</Text>
          <Text bold>Contexto</Text>
          <Text dimColor>{`${SEPARATOR}${tokensOf(message.total)} / ${tokensOf(message.max)}${SEPARATOR}`}</Text>
          <Text color={colorOf(message.percent)}>{`${message.percent}%`}</Text>
          {message.model ? <Text dimColor>{SEPARATOR + message.model}</Text> : null}
        </Box>
        {message.rows.map(row => (
          <Box flexDirection="row">
            <Text color={row.color}>{`${pad}■ `}</Text>
            <Text>{row.name.padEnd(name)}</Text>
            <Text dimColor>{`  ${tokensOf(row.tokens).padStart(tokens)}  ${share(row.tokens).padStart(6)}`}</Text>
          </Box>
        ))}
        {message.autoCompactAt !== undefined && (
          <Text dimColor>{`${pad}Se compacta solo al llegar a ${tokensOf(message.autoCompactAt)}.`}</Text>
        )}
      </Box>
    )
  })
}
