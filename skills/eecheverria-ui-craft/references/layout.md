# Layout robusto

Recetas para que la estructura aguante contenido real, anchos chicos, zoom y crecimiento. Agrupar con
espacio, el primario único y el orden por importancia son de `eecheverria-ux-laws`; los breakpoints que
se prueban, de `eecheverria-frontend-react`. Aquí va la **mecánica**.

Escribe cada arreglo con la escala y los tokens del proyecto. Los números de abajo son puntos de
partida para cuando el proyecto no tenga los suyos. Un hallazgo necesita un fallo que se pueda mostrar
(un recorte, un encime, un grupo mal leído); un valor distinto al de aquí no lo es.

## Di qué hijos se encogen

Los hijos de un flex se encogen por defecto, pero nunca por debajo del ancho mínimo de su contenido.
Una fila que junta algo de tamaño fijo con texto necesita corregir los dos lados:

- `shrink-0` en iconos, avatares, checkboxes y botones de icono: si no, una fila apretada aplasta el
  círculo hasta volverlo cápsula. Va en el **hijo del flex** (el envoltorio, si lo hay).
- `min-w-0` en el hijo que lleva texto. Sin él, `truncate` y `break-words` no hacen nada y una palabra
  larga, una URL o un ID empujan la fila fuera del viewport.
- `minmax(0,1fr)` en una pista de grid `1fr` que lleva texto largo o una tabla ancha.

```tsx
// Bien: el avatar conserva su tamaño y el nombre se encoge y se trunca
<div className="flex items-center gap-2">
  <img className="size-8 shrink-0 rounded-full" src={url} alt="" />
  <span className="min-w-0 truncate text-sm text-primary">{nombreLargo}</span>
</div>

// Mal: el nombre no se encoge; la fila se desborda o aplasta el avatar
<div className="flex items-center gap-2">
  <img className="size-8 rounded-full" src={url} alt="" />
  <span className="truncate">{nombreLargo}</span>
</div>

// Grid: la pista puede encogerse por debajo de una tabla ancha
<div className="grid grid-cols-[16rem_minmax(0,1fr)]">…</div>
```

## Planea el crecimiento y el recorte

- **Texto en contenedores que crecen:** `min-h-*` y `max-w-*`, nunca alto o ancho fijo. Las filas de
  botones llevan `flex-wrap`. Un botón de una sola palabra es lo más frágil de la pantalla: dale
  padding, no ancho.
- **Alto fijo en una caja con texto** recorta al 200 % de zoom. Si hace falta un piso, `min-h`; si hace
  falta un techo, `max-h` con `overflow-y-auto`.
- **`100vw` incluye la barra de scroll** y en escritorio genera scroll horizontal: usa `w-full`.
- **`100vh` ignora las barras del navegador móvil:** en paneles de alto completo, `h-dvh`. El teclado en
  pantalla solo reduce el viewport visual, así que la acción de abajo va en un pie estable.
- **Modal más alto que la pantalla:** `max-h-dvh`, cuerpo con scroll y la fila de acciones **fuera** del
  área de scroll.
- **Nada crítico donde el zoom, el redimensionado o el scroll lo cortan:** las acciones principales van
  en el flujo normal o en un pie/encabezado estable.

Prueba con el contenido más largo realista (un nombre de empresa completo, un monto de siete cifras, un
correo largo), no con «Lorem».

## Mantén la estructura hasta que se rompa

Los cortes salen del contenido, no de un preset de dispositivo: conserva el layout amplio hasta que
deja de caber y entonces colapsa. Para componentes reutilizables, **container queries**: un componente
dentro de una barra lateral angosta no debe decidir con el ancho del viewport.

```tsx
// Bien: la tarjeta se adapta a su contenedor (Tailwind 4 trae @container de serie)
<div className="@container">
  <div className="grid grid-cols-1 @md:grid-cols-[auto_minmax(0,1fr)] gap-4">…</div>
</div>
```

Ojo: `container-type: inline-size` quita al contenedor la capacidad de tomar su ancho del contenido.
Un hijo de flex sin ancho, un `inline-block` o un absoluto sin ancho **colapsa a cero**: dale un ancho
definido.

## Lo oculto se anuncia

Todo lo que está fuera de la vista o colapsado necesita una pista visible:

- **Carruseles y filas con scroll horizontal:** el siguiente elemento asoma 16–32 px. Una fila que
  termina justo en el borde parece completa y nadie la desliza.
- **Colapsables:** un control que nombra lo oculto: «Ver 12 resultados más», no «Más».
- **Valores truncados:** el usuario tiene cómo ver el valor completo: expandir, una vista de detalle o
  un tooltip que también abre con el foco del teclado. Un `title` solo con hover no cuenta: ni el
  teclado ni el táctil lo ven.

```tsx
// Asomo de 24 px: ancho = 100% + padding − gap − asomo
<div className="flex gap-3 overflow-x-auto px-6 scroll-px-6 snap-x snap-mandatory">
  <div className="w-[calc(100%-12px)] shrink-0 snap-start">…</div>
  <div className="w-[calc(100%-12px)] shrink-0 snap-start">…</div>
</div>
```

## El contenido llega al borde, los controles no

- Fondos e imágenes pueden ir de borde a borde; texto y controles se quedan dentro de los márgenes.
- Un botón de ancho completo en móvil va **dentro** de los márgenes (~16 px), no pegado a tres bordes:
  pegado parece cromo del sistema y choca con esquinas curvas y gestos.
- `env(safe-area-inset-*)` solo vale algo si el meta viewport lleva `viewport-fit=cover`.
- **Encabezado fijo:** el contenido pasa por debajo, pero un ancla o un elemento enfocado no debe quedar
  tapado. Pon en el contenedor de scroll `scroll-padding-top` con el alto del encabezado.

```html
<html class="scroll-pt-16">  <!-- encabezado sticky de 64 px -->
```

## Separación entre controles

Sin un sistema de densidad propio, como punto de partida:

| Entre | Separación |
|---|---|
| Controles con borde o relleno (botones, inputs) | 12 px (`gap-3`) |
| Glifos visibles de controles sin borde (botones de texto o de icono) | 24 px, contando su padding |
| Grupos de controles no relacionados | 24 px o más |

En un control sin borde nada marca dónde acaba uno y empieza el siguiente: el espacio es la frontera.
Las áreas de toque ampliadas nunca deben encimarse (los tamaños mínimos son de `eecheverria-ux-laws`).

## Alinea a bordes compartidos

- Pocos bordes de alineación y todo sobre ellos. Los desvíos típicos: un icono 2 px fuera del borde del
  texto, una tarjeta con un padding distinto al de su vecina.
- Un paso de la escala por nivel de anidación; anidar más repite el paso, no inventa otro.
- En tablas, los números a la derecha (`text-right`) y el texto a la izquierda.
- El orden visual sigue al del DOM: nada de `order-*`, `flex-row-reverse` ni colocación de grid para
  mover contenido fuera de su secuencia (rompe el orden de lectura y de foco).
