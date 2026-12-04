/** Cuánto ocupa la ventana de contexto según la última respuesta: lo mismo que la status line. */
export type Fill = {
  /** Tokens con que se respondió la última petición; ausente antes de la primera respuesta. */
  tokens?: number
  /** El tamaño de la ventana del modelo, en tokens. */
  window: number
  /** `tokens` sobre `window`, de 0 a 100; ausente antes de la primera respuesta. */
  percent?: number
}

/** Una fila del desglose, como la lista /context. */
export type Row = { name: string; tokens: number; color: string }

/** Un desglose puesto en el chat: una foto del contexto en el momento del clic. */
export type Message = {
  model: string
  /** Tokens en uso y la ventana contra la que se miden (la de compactación si es menor). */
  total: number
  max: number
  percent: number
  /** En cuántos tokens se compacta solo; ausente si la compactación automática está apagada. */
  autoCompactAt?: number
  rows: Row[]
  /** Por qué no hubo desglose, si no lo hubo. */
  error?: string
}

declare module 'claude-code' {
  interface PluginState {
    'context-meter': { fill: Shaped<Fill>; messages: Shaped<Record<string, Message>> }
  }
}
