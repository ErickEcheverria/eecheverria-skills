import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, RenderNode, RenderViewport, SessionContextUsage } from 'claude-code'

import type { Fill, Message, Row } from '../types'

// Cuánto ocupa el contexto ahora. Cambia la etiqueta si cambian los campos de Fill.
const fill = atom({ plugin: 'context-meter', key: 'fill' } as const, { window: 0 }, { shape: 'fill-2' })
// Cada desglose puesto en el chat, por su id. Cambia la etiqueta si cambian los campos de Message.
const messages = atom({ plugin: 'context-meter', key: 'messages' } as const, {}, { shape: 'messages-1' })

const SEPARATOR = ' · '
const CELLS = 10
// Desde qué porcentaje el medidor se pone amarillo y rojo.
const WARNING_AT = 60
const ERROR_AT = 80
const MESSAGES_KEPT = 20
const INDENT = 2
// La fila del pie en la terminal: dos columnas de margen a cada lado, la etiqueta del modo a la izquierda
// (`⏵⏵ accept edits on ·`, la más larga) y la pista después, con dos columnas al menos entre eso y lo de aquí.
const FOOTER_PADDING = 4
const FOOTER_GAP = 2
const MODE_LABEL = 20
// Lo que se deja libre, si abajo no hay otro plugin, para uno que envuelva al medidor y se dibuje después.
const AROUND = 1 + SEPARATOR.length

// Distingue dos desgloses puestos en el mismo milisegundo.
let placed = 0
// La pista del pie tal como se dibujó la última vez en la terminal, en columnas.
let hintWidth = 0

/** 950 → "950", 176_800 → "176.8k", 400_000 → "400k", 1_000_000 → "1M". */
function tokensOf (n: number) {
  const short = (value: number, unit: string) => `${value.toFixed(1).replace(/\.0$/, '')}${unit}`
  if (n < 1000) return String(Math.round(n))
  return n < 1_000_000 ? short(n / 1000, 'k') : short(n / 1_000_000, 'M')
}

/**
 * Contra qué se mide: la ventana de compactación, como /context, que es donde Claude Code compacta solo.
 * La del modelo (la de la status line) puede ser mucho mayor: 88k sobre 1M es 9%, pero sobre 400k es 22%.
 */
const baseOf = (now: Fill) => now.limit ?? now.window

/** El porcentaje lleno contra la ventana de compactación; ausente antes de la primera respuesta. */
function percentOf (now: Fill): number | undefined {
  const base = baseOf(now)
  return now.tokens !== undefined && base > 0 ? Math.round((now.tokens / base) * 100) : undefined
}

/** ○ ◔ ◑ ◕ ●: el círculo se llena con el contexto. */
const glyphOf = (percent: number) => ['○', '◔', '◑', '◕', '●'][Math.min(4, Math.max(0, Math.round(percent / 25)))]!

const colorOf = (percent: number) => (percent >= ERROR_AT ? 'error' : percent >= WARNING_AT ? 'warning' : 'claude')

/** La ventana de compactación, del desglose estimado aquí mismo: no cuesta ninguna petición. */
async function limitOf ($: EngineInterface): Promise<number | undefined> {
  const usage = await $.session.usage({ breakdown: 'summary' }).catch(() => undefined)
  const limit = usage?.context.breakdown?.rawMaxTokens
  return limit !== undefined && limit > 0 ? limit : undefined
}

/** Guarda la medida nueva. La ventana de compactación solo se vuelve a pedir si cambió la del modelo. */
async function remember ($: EngineInterface, context: SessionContextUsage) {
  const before = await read($, fill)
  const limit = before.limit !== undefined && before.window === context.window ? before.limit : await limitOf($)
  await update($, fill, () => ({ tokens: context.tokens, window: context.window, limit }))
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
  // El desglose trae la ventana de compactación de ahora: el medidor la toma, por si cambió.
  if (message.max > 0) await update($, fill, now => ({ ...now, limit: message.max }))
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

/** Columnas que ocupa un texto: una por carácter. */
const widthOf = (text: string) => [...text].length

/** Columnas que ocupa en una fila un dibujo de abajo; el nodo propio del motor dibuja `modes`, unidos por ` & `. */
function widthOfNode (node: RenderNode | undefined, modes: readonly string[]): number {
  if (node === undefined || node === null) return 0
  if (typeof node === 'string') return widthOf(node)
  if (node.type === 'engine') return widthOf(modes.join(' & '))
  return (node.children ?? []).reduce((sum, child) => sum + widthOfNode(child, modes), 0)
}

/** Si un dibujo de abajo trae el de otro plugin: el motor marca la raíz de cada hook con su plugin. */
function holdsPlugin (node: RenderNode | undefined): boolean {
  if (node === undefined || node === null || typeof node === 'string' || node.type === 'engine') return false
  return 'part' in node || (node.children ?? []).some(holdsPlugin)
}

/** Columnas que deja el pie a la derecha en la terminal, junto a la etiqueta del modo y la pista; fuera de ella, sin límite. */
function roomOf (e: { surface: string; viewport?: RenderViewport }) {
  if (e.surface !== 'terminal' || e.viewport === undefined) return Infinity
  return e.viewport.columns - FOOTER_PADDING - FOOTER_GAP - MODE_LABEL - (hintWidth > 0 ? 1 + hintWidth : 0)
}

export const register: Register = on => {
  placed = 0
  hintWidth = 0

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
  // Se ajusta al espacio que deja lo demás: primero suelta los tokens, luego la barra; el porcentaje queda siempre.
  on('ui.render', { component: 'SessionMode' }, async ($, e, next) => {
    const [now, beneath] = await Promise.all([read($, fill), next(e)])
    const { Box, Button, Text } = $.ui.resolve(e)
    const hasBeneath = e.props.modes.length > 0 || !isBlank(beneath)
    const room = roomOf(e)
      - (hasBeneath ? widthOfNode(beneath, e.props.modes) + SEPARATOR.length : 0)
      - (holdsPlugin(beneath) ? 0 : AROUND)
    const percent = percentOf(now)
    const base = baseOf(now)

    let meter: RenderNode[]
    if (percent === undefined) {
      // Antes de la primera respuesta no hay medida: solo el tamaño de la ventana, si se sabe y cabe.
      const label = base > 0 ? `○ ctx ${tokensOf(base)}` : '○ ctx'
      meter = [<Text dimColor>{widthOf(label) <= room ? label : '○ ctx'}</Text>]
    } else {
      const color = colorOf(percent)
      const filled = Math.round((Math.min(Math.max(percent, 0), 100) / 100) * CELLS)
      const head = `${glyphOf(percent)} ${percent}%`
      const tokens = now.tokens !== undefined ? ` ${tokensOf(now.tokens)}/${tokensOf(base)}` : ''
      const bar = 1 + CELLS
      const fit = [
        { hasBar: true, hasTokens: true },
        { hasBar: true, hasTokens: false },
        { hasBar: false, hasTokens: true },
        { hasBar: false, hasTokens: false }
      ].find(({ hasBar, hasTokens }) => widthOf(head) + (hasBar ? bar : 0) + (hasTokens ? widthOf(tokens) : 0) <= room)
        ?? { hasBar: false, hasTokens: false }
      meter = [<Text color={color}>{head}</Text>]
      if (fit.hasBar) meter.push(<Text color={color}>{' ' + '━'.repeat(filled)}</Text>, <Text dimColor>{'─'.repeat(CELLS - filled)}</Text>)
      if (fit.hasTokens && tokens) meter.push(<Text dimColor>{tokens}</Text>)
    }

    return (
      <Box flexDirection="row">
        {hasBeneath ? beneath : null}
        {hasBeneath ? <Text dimColor>{SEPARATOR}</Text> : null}
        <Button key="context" plain onPress={() => void post($).catch(() => {})}>{meter}</Button>
      </Box>
    )
  })

  // La pista que el motor pone después del modo ("(shift+tab to cycle)", "esc to interrupt"): su ancho dice
  // cuánto espacio queda en la fila. Solo se mide; no se cambia.
  on('ui.render', { component: 'PromptHint' }, ($, e, next) => {
    if (e.surface === 'terminal' && widthOf(e.props.hint) !== hintWidth) {
      hintWidth = widthOf(e.props.hint)
      $.ui.invalidate('ui.render')
    }
    return next(e)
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
