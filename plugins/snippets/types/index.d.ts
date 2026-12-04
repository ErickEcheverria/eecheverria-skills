/** Un texto frecuente, leído de un .md de la carpeta snippets/ del plugin. */
export type Snippet = {
  /** Con lo que se pide en `/snip [clave]`: el nombre del archivo sin número de orden ni extensión. */
  key: string
  /** Lo que muestra el menú: la primera línea `# …` del archivo, o la clave si no tiene. */
  title: string
  /** Lo que se pone en el prompt: el archivo sin su título. */
  text: string
}

/** El resultado de la última elección de un mensaje. */
export type Notice = { text: string; isError: boolean }

/** Un menú puesto en el chat: solo el aviso de lo último que se eligió. */
export type Message = { notice: Notice | null }

declare module 'claude-code' {
  interface PluginState {
    snippets: { snippets: Shaped<Snippet[]>; messages: Shaped<Record<string, Message>> }
  }
}
