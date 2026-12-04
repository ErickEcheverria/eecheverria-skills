# Context Meter

Un mod de Claude Code: un medidor **◔** en el pie que muestra en vivo cuánto ocupa la ventana de contexto, sin tener que escribir `/context`.

```text
⏵⏵ auto mode on · ⎇ branches · ✎ snippets · ◑ 44% ━━━━────── 176.8k/400k
```

- **El medidor**: el círculo se llena con el contexto (`○ ◔ ◑ ◕ ●`), luego el porcentaje, una barra de 10 celdas y los tokens usados sobre el tamaño de la ventana. Es del color de Claude hasta 59%, **amarillo desde 60%** y **rojo desde 80%**.
- **En vivo**: se actualiza cada vez que Claude Code mide el contexto, después de cada respuesta. Antes de la primera respuesta no hay medida y dice `○ ctx 400k` (el tamaño de la ventana).
- **Se encoge**: por debajo de 140 columnas quita los tokens, y por debajo de 100 queda solo `◑ 44%`.
- **Un clic** pone en el chat el desglose por categoría, como `/context`: una foto del momento, estimada localmente, sin gastar ninguna petición.

```text
◑ Contexto · 176.8k / 400k · 44% · claude-opus-5-5
  ■ System prompt    4.3k    1.1%
  ■ Messages       129.8k   32.5%
  ■ Free space     190.2k   47.6%
  Se compacta solo al llegar a 367k.
```

Los números son los mismos de la status line de Claude Code. El desglose se mide contra la ventana de compactación, que puede ser menor que la del modelo; por eso su total no siempre coincide con el del medidor.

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
