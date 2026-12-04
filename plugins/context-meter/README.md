# Context Meter

Un mod de Claude Code: un medidor **◔** en el pie que muestra en vivo cuánto ocupa la ventana de contexto, sin tener que escribir `/context`.

```text
⏵⏵ auto mode on · ⎇ branches · ✎ snippets · ◔ 22% ━━──────── 88.4k/400k
```

- **El medidor**: el círculo se llena con el contexto (`○ ◔ ◑ ◕ ●`), luego el porcentaje, una barra de 10 celdas y los tokens usados sobre el tamaño de la ventana. Es del color de Claude hasta 59%, **amarillo desde 60%** y **rojo desde 80%**.
- **En vivo**: se actualiza cada vez que Claude Code mide el contexto, después de cada respuesta. Antes de la primera respuesta no hay medida y dice `○ ctx 400k` (el tamaño de la ventana de compactación).
- **Cabe en el pie**: mide el espacio que dejan la etiqueta del modo, la pista y los demás plugins del pie (`sub-meter`, ⎇ branches…), y si no alcanza suelta primero los tokens y luego la barra. El porcentaje queda siempre.
- **Un clic** pone en el chat el desglose por categoría, como `/context`: una foto del momento, estimada localmente, sin gastar ninguna petición.

```text
◑ Contexto · 176.8k / 400k · 44% · claude-opus-5-5
  ■ System prompt    4.3k    1.1%
  ■ Messages       129.8k   32.5%
  ■ Free space     190.2k   47.6%
  Se compacta solo al llegar a 367k.
```

**Contra qué mide**: contra la ventana de compactación, igual que `/context`, porque es donde Claude Code compacta solo. La status line mide contra la ventana completa del modelo, que puede ser mucho mayor: 88.4k son 9% de 1M, pero 22% de 400k. Los tokens son los de la última respuesta; el desglose los estima por categoría, así que su total puede variar un poco.

## Instalar

```bash
claude plugin marketplace add ErickEcheverria/eecheverria-skills
claude plugin install context-meter@paloblanco
```

Lo mismo desde una sesión: `/plugin marketplace add …` y `/plugin install …`. Se activa en las sesiones que se abran después.

## Desarrollo

Desde la raíz del repo:

```bash
claude plugin validate ./plugins/context-meter
claude plugin test ./plugins/context-meter       # corre hooks/register.test.tsx contra el motor
claude --plugin-dir ./plugins/context-meter       # una sesión con esta copia local cargada
```

El mod está en `hooks/register.tsx`; `types/index.d.ts` declara lo que guarda en `$.state`.
