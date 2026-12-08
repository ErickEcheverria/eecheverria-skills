---
name: eecheverria-ui-craft
description: >-
  Oficio de interfaz: los detalles que hacen que una UI aguante contenido real. Layout que no se
  desborda (min-w-0, minmax, dvh, @container, truncado con salida), tipografía (interlineado, cifras
  tabulares, inputs de 16 px), textos de interfaz en español (botones, errores, vacíos,
  confirmaciones), movimiento y pulido de superficies e iconos, con un modo revisión. Actívate SIEMPRE
  que digan "púlelo", "esto se desborda", "el texto se corta", "redacta este mensaje de error", "anima
  esto" o "revisa el detalle visual", y al escribir UI en React. La complementan, y mandan sobre ella,
  eecheverria-ux-laws, eecheverria-frontend-react, eecheverria-untitled-ui y dpb-design-system.
---

# Oficio de interfaz — eecheverria

`eecheverria-ux-laws` decide **qué** va en pantalla y `eecheverria-frontend-react` **cómo** se construye.
Esta skill pone el **oficio**: los detalles que separan una pantalla que funciona en la demo de una que
aguanta un nombre de 80 caracteres, un monto de siete cifras, el zoom al 200 % y un usuario que hace
clic dos veces. Cada regla dice cuándo es un fallo demostrable y cuándo es solo un punto de partida.

Adaptada de las skills `better-*` e `interface-review` de
[jakubkrehel/skills](https://github.com/jakubkrehel/skills) (MIT; ver `LICENSE` en esta carpeta):
traducida, recortada a lo que no cubren las demás skills y ajustada a Untitled UI y a DPB.

## Skill viva — no te auto-edites

Esta skill es un documento vivo: el usuario Erick Echeverría y tú la irán refinando. Si detectas algo
que mejorar —un valor que en la práctica no funciona, un caso que falta, una regla que estorba—
**propónselo y pregúntale antes de editar** la skill (`SKILL.md` y `references/`). Usarla para construir
o revisar UI es tu trabajo normal y no requiere preguntar.

## Cuándo usarla

- Al **escribir** cualquier UI: recorre "Antes de terminar" antes de decir que está lista.
- Al **pulir** una pantalla que ya funciona: desbordes, cortes, alineación, textos, animaciones.
- Al **redactar** textos de interfaz: botones, etiquetas, errores, vacíos, confirmaciones, toasts.
- Al **revisar** una pantalla, un flujo o un cambio: sigue el "Modo revisión".

## Quién manda

Esta skill es la **última** en la cadena. Cuando choca con otra, gana la otra:

1. El `CLAUDE.md` y las convenciones consistentes del proyecto.
2. `dpb-design-system`, en proyectos de DPB (sombras, superficies, transición entre pantallas, idioma).
3. `eecheverria-untitled-ui`: tokens semánticos, escala, radios, modo oscuro con `.dark-mode` y nunca
   `dark:`. Los valores de esta skill se escriben **con esos tokens**, nunca con colores crudos.
4. Esta skill.

Y no repite lo que ya tiene dueño:

| Tema | Dueño |
|---|---|
| Agrupar con espacio, un primario por vista, orden por importancia, que lo no clicable no lo parezca, targets | `eecheverria-ux-laws` |
| Qué dice un error y un estado vacío (el principio), esperas y feedback | `eecheverria-ux-laws` |
| Teclado, foco, ARIA, contraste exigible, estados vacío/carga/error, breakpoints | `eecheverria-frontend-react` |
| Tokens, paleta, escala tipográfica, radios, sombras, fuente, modo oscuro | `eecheverria-untitled-ui` y `dpb-design-system` |
| **Robustez del layout, mecánica del texto, redacción, movimiento, pulido de superficies e iconos** | **esta skill** |

## Medido contra heurística

Hay dos clases de reglas y no pesan igual:

- **Medidas.** Se cumplen o no: `min-w-0` en el hijo que trunca, line-height sin unidades, inputs de
  16 px en móvil, `tabular-nums` en valores que cambian, `transition` sin `all`, nada de `100vw`. Si
  falta, es un hallazgo.
- **Heurísticas.** Duraciones, distancias, tracking, ritmo de escala. Son puntos de partida: solo son
  hallazgo si rompen la convención del propio proyecto o si producen un fallo que puedes mostrar.

Una convención **deliberada y consistente** del proyecto (sin sombras, presión a 0.95 en todos los
botones) es una preferencia, no un hallazgo. El mismo detalle resuelto de dos maneras dentro del
proyecto **sí** lo es.

## Principios por dominio

Cada dominio tiene su referencia con recetas y ejemplos. Léela cuando trabajes en él.

### Layout robusto — [`references/layout.md`](references/layout.md)

- **Di qué hijos se encogen.** `shrink-0` en iconos, avatares, checkboxes y botones de icono; `min-w-0`
  en el hijo que lleva texto; `minmax(0,1fr)` en la pista de grid que lleva texto largo o una tabla.
  Sin eso, una URL o un ID empujan el layout fuera de la pantalla y `truncate` no hace nada.
- **Contenedores que crecen.** Texto en `min-h`/`max-w`, nunca en alto o ancho fijo; filas de botones
  con `flex-wrap`. `100%` y no `100vw`; `dvh` y no `vh` en paneles de alto completo.
- **Componentes que se adaptan a su contenedor**, no al viewport: `@container`. El corte se pone donde
  el layout deja de caber, no en un preset.
- **Lo oculto se anuncia.** Lo que está fuera de la vista lleva una pista (el siguiente elemento asoma,
  un "Ver 12 más"); un valor truncado que el usuario necesita tiene cómo verse entero, también con
  teclado.
- **Nada crítico donde se recorta.** Encabezado fijo con `scroll-padding-top`; modal con
  `max-h-dvh`, cuerpo con scroll y acciones fuera del scroll.

### Tipografía — [`references/tipografia.md`](references/tipografia.md)

- **Line-height por rol y sin unidades:** títulos ~1.1–1.3, cuerpo ~1.5. Todo texto que pase de dos
  líneas, 1.4 o más, aunque esté en una fila apretada.
- **Ancho de línea:** 60–75 caracteres en texto largo (`max-w-prose` se pasa; `max-w-xl` casi).
- **`text-balance`** en títulos y descripciones cortas, **`text-pretty`** en párrafos, `break-words`
  donde pueda caer un ID o una URL.
- **`tabular-nums`** en montos, contadores, temporizadores y columnas numéricas.
- **Inputs a 16 px en móvil** (iOS hace zoom con menos): `text-base sm:text-sm`.
- **Pesos 100–300 nunca por debajo de 18 px.** Tamaños en `rem`. `antialiased` una sola vez, en la raíz.

### Textos de interfaz — [`references/textos.md`](references/textos.md)

- **Una voz y un vocabulario.** Antes de escribir, inventaría cómo llama el producto a cada cosa; si es
  «Archivar» en el menú, no es «Mover al archivo» en el toast.
- **Botones con verbo:** «Guardar cambios», «Eliminar proyecto». Nunca «OK», «Sí», «No», «Aceptar» suelto.
- **Errores que dicen cómo arreglarlo**, junto al campo, sin culpa ni «¡Ups!».
- **Deshacer antes que confirmar** en lo reversible y frecuente; la confirmación de lo irreversible
  nombra la acción y el objeto: «¿Eliminar "Informe Q3"?», nunca «¿Está seguro?».
- **Frases enteras con marcadores**, plurales con `Intl.PluralRules` y números, fechas y listas con
  `Intl` en el locale del producto.

### Color — tres reglas que no cubre el design system

La paleta y los tokens son de `eecheverria-untitled-ui` y `dpb-design-system`. Esta skill solo añade:

1. **Un token solo en su rol.** No uses un token de borde como color de texto porque hoy se ve bien:
   el día que los bordes se aclaren, el texto se va con ellos. Si el rol no tiene token, pídelo o
   créalo en el tema, no lo pidas prestado.
2. **Un color, un significado.** El rojo de error no se usa para destacar; el acento de marca no se
   usa para avisar (en DPB, regla 3: `accent` no es `error`).
3. **Mide el par que se pinta.** El contraste se mide contra el fondo real donde está el texto (la
   tarjeta, el badge, el overlay con opacidad), no contra el fondo de la página. Si falla, reporta el
   par, el valor y el umbral; no cambies colores del sistema sin que te lo pidan.

### Superficies e iconos — [`references/superficies-e-iconos.md`](references/superficies-e-iconos.md)

- **Radios concéntricos:** si una superficie contiene a otra con padding parejo, el radio de fuera es
  el de dentro más el padding. Se resuelve eligiendo pasos de la escala, no con valores arbitrarios.
- **Alineación óptica** donde el centro geométrico se ve mal: botón con icono al final, triángulo de
  play, iconos asimétricos.
- **Scroll contenido** en diálogos, drawers y menús: `overscroll-contain`.
- **Iconos con `currentColor`**, una sola librería por superficie, color por estado con tokens
  `fg-*`; contorno por defecto y relleno para el estado activo.

### Movimiento — [`references/movimiento.md`](references/movimiento.md)

- **La primera pregunta es si animar.** Lo que se ve muchas veces al día (teclear, hover de filas,
  cambiar de pestaña) cambia al instante o con ≤150 ms de opacidad o color.
- **Duración según tamaño y salida más corta que la entrada.** `ease-out` para entrar, salir y cambiar
  de estado; `linear` solo para lo que gira o avanza sin fin.
- **Transiciones, no keyframes, para estado interactivo**: se pueden revertir a medio camino.
- **Nunca `transition-all`;** anima `transform` y `opacity`. Todo lo que se mueve, bajo `motion-safe:`
  o `motion-reduce:`; la animación nunca es el único aviso de un cambio.
- **Los componentes del catálogo ya traen su animación:** esto rige para la UI propia.

## Antes de terminar

Busca estos patrones en lo que escribiste o tocaste:

| Si ves… | Arréglalo con… |
|---|---|
| `truncate`, `line-clamp-*` o `break-words` en un hijo de flex sin `min-w-0` | `min-w-0` en ese hijo |
| `grid-cols-[…1fr]` o `1fr` en una pista con texto largo o una tabla | `minmax(0,1fr)` |
| `rounded-full`, un `<svg>` o un avatar en un flex sin `shrink-0` | `shrink-0` en el elemento del flex |
| `w-screen` / `100vw` | `w-full` (`100vw` incluye la barra de scroll) |
| `h-screen` / `100vh` en un panel de alto completo en móvil | `h-dvh` |
| Alto fijo (`h-24`, `height: 96px`) en una caja con texto | `min-h-*`, o `max-h-*` con `overflow-y-auto` |
| Encabezado `sticky` sin `scroll-padding-top` | `scroll-pt-[alto del encabezado]` en el contenedor de scroll |
| Valor truncado sin forma de verlo entero (o solo con `title`) | Tooltip accesible por teclado, expandir o vista de detalle |
| `leading-none`/`leading-tight` en texto que pasa de dos líneas | `leading-normal` o más |
| `line-height` o `letter-spacing` en `px` | Sin unidades / en `em` |
| `font-thin`, `font-extralight`, `font-light` en texto de menos de 18 px | `font-normal` o más |
| `text-balance` en un párrafo | `text-pretty` |
| Monto, contador o columna numérica sin `tabular-nums` | `tabular-nums` |
| `<input>` con `text-sm` sin variante móvil | `text-base sm:text-sm` |
| `antialiased` dentro de un componente | Una sola vez, en la raíz |
| `...` o un guion en un rango, en texto visible | `…` y raya corta (`2020–2024`) |
| «Haz clic aquí», «aquí» como enlace, dos «Ver más» iguales | Nombra el destino |
| «¡Ups!», «Algo salió mal», «!» en un error | Qué falló y qué hacer |
| «exitosamente», «correctamente», «Por favor» en un aviso rutinario | Quítalo: «Cambios guardados» |
| «¿Está seguro?», botones «Sí»/«No»/«Aceptar» | Acción + objeto en título y botones |
| `"Tienes " + n + " mensajes"`, `n === 1 ? "" : "s"` | Un mensaje con plural (`Intl.PluralRules`) |
| `toLocaleDateString()` sin locale, fechas armadas con `getMonth()` | `Intl.DateTimeFormat` con el locale del producto |
| `aria-label="Basurero"`, `"X"`, `"Ícono de cerrar"` | La acción: «Eliminar proyecto», «Cerrar diálogo» |
| `transition-all` o `transition: all` | Las propiedades que cambian: `transition-[opacity,translate,scale]` (en Tailwind 4, `translate-*` y `scale-*` usan las propiedades `translate` y `scale`, no `transform`) |
| `animate-*` o keyframes en un hover o un estado abierto/cerrado | Una transición sobre las mismas propiedades |
| `translate`, `scale` o `blur` animados sin `motion-safe:`/`motion-reduce:` | `motion-safe:` en el movimiento; con movimiento reducido, solo opacidad |
| Popover o menú que escala desde el centro estando anclado a un botón | `transform-origin` hacia el disparador |
| Salida con la misma duración y distancia que la entrada | Más corta (~150 ms) y más corta en distancia |
| Superficie con padding y la interna con el mismo `rounded-*` | Radio externo = interno + padding (paso de la escala) |
| `fill="#…"` o `stroke="#…"` dentro de un SVG de icono | `currentColor` |
| Diálogo, drawer o menú con scroll sin `overscroll-contain` | `overscroll-contain` |
| Colores crudos (`zinc-*`, `gray-*`, `blue-*`, hex) o `dark:` en UI de un proyecto con tokens | El token semántico del sistema |

## Modo revisión

Cuando te pidan **revisar** una pantalla, un flujo o un cambio (no construirlo):

1. **Delimita el alcance y dilo.** Una pantalla, un flujo o un diff. Si es enorme, toma un flujo
   completo (el que pide el usuario o la entrada por la que pasa todo el mundo) y di qué quedó fuera.
   Nunca insinúes que revisaste lo que no viste. Incluye los estados vacío, carga, error y ancho mínimo.
2. **Reconoce el terreno:** stack, design system, tokens, `CLAUDE.md` y convenciones escritas. Una
   convención escrita resuelve cuestiones de gusto, pero nunca excusa un disparador de severidad alta.
3. **Revisa en orden**, para que el pulido no tape lo grave: accesibilidad (con el checklist de
   `eecheverria-frontend-react`) → layout → textos → tipografía → color → superficies → movimiento.
4. **Exige evidencia.** Cada hallazgo cita `archivo:línea` y muestra el código actual. Lo que depende
   del render (desbordes, contraste real) se comprueba en el navegador; si no pudiste, es
   **No verificado**, no un hallazgo.
5. **No edites.** Revisar es de solo lectura salvo que también te pidan aplicar los arreglos.

**Severidad por impacto en el usuario:**

- **ALTA:** bloquea una tarea, engaña, oculta contenido o controles, arriesga datos o es un fallo
  sistémico.
- **MEDIA:** daña de forma notable la comprensión, la eficiencia, la adaptabilidad o la consistencia.
- **BAJA:** pulido aislado con poco impacto.

Son **ALTA en cuanto se confirman**, sin promediar porque la superficie sea menor: cualquier fallo del
checklist de accesibilidad de `eecheverria-frontend-react` que bloquee el uso (control sin nombre, sin
foco visible, inalcanzable por teclado, contraste que no pasa), y además:

- Contenido o control recortado, encimado o inalcanzable a 320 px de ancho o con zoom al 200 %.
- Texto truncado sin forma de ver el valor completo.
- Contenido detrás de un scroll o un colapsable sin pista visible.
- Acción destructiva sin confirmación, sin deshacer y sin trato visual distinto.
- Un error que no dice cómo salir de él.
- Un color semántico usado contra su significado (el rojo de error en una acción que no destruye).
- Un cambio de estado comunicado solo con movimiento, o movimiento que ignora `prefers-reduced-motion`.

Dentro de una severidad, primero lo que más alcance tiene: un arreglo en un token o un componente
compartido le gana al mismo síntoma en una hoja.

**Propón el arreglo más barato que funcione**, en este orden: **quitar** (la línea que el espacio ya
separa, la animación en una interacción frecuente, el ARIA que sobra con el elemento nativo) → **usar
la plataforma** (el elemento nativo, el foco del navegador) → **reutilizar** lo del proyecto (token,
paso de espaciado, componente) → **corregir el valor** → **agregar**. Si el código revisado agrega lo
que quitar arreglaría, eso es un hallazgo.

**Una causa, un hallazgo:** el mismo síntoma en cinco componentes por un token es una fila con las
cinco ubicaciones. Máximo 15 hallazgos (los de severidad ALTA no cuentan para el tope). Sin hallazgos
es un resultado válido; no rellenes.

**Si revisas un cambio** (rama, PR, diff sin commitear):

- Lee el diff completo antes de opinar, incluidas las líneas **eliminadas**: un `aria-label`, un
  `outline` o un `motion-reduce` que desaparece sin reemplazo es una regresión.
- Revisa también dónde se pinta lo cambiado: los que importan un componente o un token modificado, a
  un salto (dos si es un token o una primitiva compartida), con un tope de cinco; di cuántos dejaste.
- Clasifica cada hallazgo por **causa**, no por ubicación: **Introducido** (lo creó el cambio),
  **Regresión** (debilitó algo que estaba bien) o **Preexistente**. Lo preexistente va aparte, como
  mucho tres, y no decide el veredicto.
- Contrasta con lo que el cambio dice hacer: una variante nueva sin todos sus estados (hover, foco,
  deshabilitado, carga), un componente nuevo sin vacío ni error, un control agregado en una vista y no
  en sus hermanas.

**Formato del reporte:**

1. Alcance y cobertura: qué revisaste, con qué evidencia, y por dominio «Sin hallazgos» o «No revisado:
   [motivo]».
2. Una sola tabla de hallazgos ordenada por severidad y alcance:

   | Severidad | Dominio | Estado (si es un cambio) | Ubicación | Antes | Después | Por qué |
   |---|---|---|---|---|---|---|

3. Verificación: qué comprobaste y cómo, separado de lo **No verificado**.
4. Veredicto: **Bloquear** si queda alguna ALTA; **Aprobar** si no (lo MEDIO y BAJO queda como trabajo
   pendiente). El veredicto solo cubre los dominios que revisaste: nombra los que no.

## Cómo se combina con tus otras skills

| Para… | Apóyate en… |
|---|---|
| Decidir qué va en pantalla, jerarquía, cuántas opciones, esperas | `eecheverria-ux-laws` |
| Construir la UI en React: componentes, estado, accesibilidad, responsive | `eecheverria-frontend-react` |
| Componentes y tokens del design system | `eecheverria-untitled-ui` |
| Pantallas de apps internas de DPB | `dpb-design-system` |
| Medir una animación o un render lento antes de optimizar | `eecheverria-performance` |
| Disciplina de sesión, alcance y verificación | `eecheverria-senior-dev` |

Al revisar, aplica el criterio de alcance de `eecheverria-senior-dev`: señala con evidencia y no
rediseñes lo que no te pidieron.

## Origen y licencia

Adaptación de [jakubkrehel/skills](https://github.com/jakubkrehel/skills) (commit `185cb53`, v1.26.0),
© 2026 Jakub Krehel, bajo licencia MIT: el texto íntegro y el detalle de qué se tomó están en
[`LICENSE`](LICENSE). El paquete original evoluciona rápido; esta es una foto de ese commit.
