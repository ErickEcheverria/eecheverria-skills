# Movimiento

Qué debe animarse, con qué valores y cómo, en la UI **propia** del proyecto: los componentes del
catálogo (Untitled UI, `@desarrollospaloblanco/ui`) ya traen su animación y no se retocan. En DPB, la
transición entre pantallas y su tope los fija `dpb-design-system` (`references/patrones.md`), y ese
manda sobre las cifras de aquí.

Mantén la librería, los tokens y las curvas que ya usa el proyecto (en el stack de Untitled UI,
`tailwindcss-animate` y transiciones de Tailwind). Una convención deliberada y consistente es una
preferencia, no un hallazgo; el mismo detalle animado de dos maneras sí lo es.

## La primera pregunta es si animar

A menudo la respuesta es no, y quitar una animación es un arreglo válido.

- **Lo que se ve muchas veces al día** —teclear, el hover de una fila, el contenido de una pestaña—
  cambia al instante, o con una transición de 150 ms o menos en `opacity` o `background-color`.
- **Un menú que se abre todo el día** (menú contextual, paleta de comandos) aparece sin animación y,
  si acaso, se anima solo al cerrar.
- **El movimiento expresivo** se reserva para momentos poco frecuentes: la primera carga de una vista,
  un éxito, un estado vacío.
- **Todo cambio animado deja una señal estática** (color, icono, texto). El movimiento nunca es el único
  aviso, porque con movimiento reducido no se ve.

## Transiciones, no keyframes, para estado interactivo

Una transición interpola hacia el último estado y se puede revertir a medio camino; un keyframe corre
una línea de tiempo fija y, si el usuario cambia de opinión, salta o reinicia.

| | Transición CSS | Animación con keyframes |
|---|---|---|
| Si se interrumpe | Se revierte suave | Salta o reinicia |
| Úsala en | Hover, abrir y cerrar, toggles | Secuencias que corren una vez: entradas, cargas |

```tsx
// Bien: cerrar a medio abrir se revierte suave
<aside className={cx("transition-transform duration-300 ease-out", abierto ? "translate-x-0" : "-translate-x-full")} />

// Mal: el estado abierto dispara una animación que no se puede revertir
<aside className={cx(abierto && "animate-in slide-in-from-left")} />
```

## Duración según tamaño, salida más corta

Puntos de partida para escritorio; ajusta a ojo según el tamaño y la distancia:

| Elemento | Entrada | Salida |
|---|---|---|
| Tooltips y elementos chicos | ~150 ms | ~100 ms |
| Menús y desplegables | ~200–250 ms | ~150 ms |
| Modales, drawers y paneles | ~250–300 ms | ~150–200 ms |

Por encima de ~300 ms una transición de interfaz empieza a leerse como lentitud: en una app de trabajo,
quédate debajo salvo un motivo concreto (un panel que recorre media pantalla).

## Curvas

- `ease-out` para entrar, salir y cambiar de estado: arranca rápido y frena, se siente que responde.
- `linear` solo para lo continuo: spinners, barras de progreso indeterminadas.
- Nada de rebote. Para lo que imita un objeto físico (un panel que se abre, un deslizador), una curva
  tipo `cubic-bezier(0.2, 0, 0, 1)` da peso sin muelle.
- Un cambio solo de color u opacidad nunca necesita una curva elaborada: `ease-out` y listo.

## Escala y distancia

- **Escala de entrada:** tooltips y menús desde 0.96–0.97; modales y paneles desde 0.98–0.99 (una
  superficie grande que escala desde 0.95 cambia demasiada pantalla). En `tailwindcss-animate`,
  `zoom-in-95` es demasiado para un modal.
- **Escala desde el disparador:** un popover o menú anclado a un botón escala desde ese lado
  (`transform-origin`), nunca desde el centro. React Aria expone la colocación (`data-placement`) y
  las librerías de posicionamiento publican una variable de origen; úsala si existe. Un diálogo centrado
  sí escala desde el centro.
- **Distancia:** solo lo suficiente para mostrar de dónde viene. Un cambio de texto, ~4 px; entre
  pantallas, ~4–8 px; menús y tooltips, 8–16 px; drawers y paneles laterales, desde su borde.
- **Al presionar un botón**, si el proyecto no tiene su propio valor: escala a 0.96 en 150 ms
  `ease-out`, y nunca en un botón deshabilitado (`enabled:active:scale-[0.96]`; si puede renderizarse
  como `<a>`, `not-disabled:active:`).

## Salidas más cortas y más chicas

Una salida es opacidad más un desplazamiento fijo corto (~8–12 px) en ~150 ms, nunca la altura entera
del contenedor ni una escala dramática. Desliza por completo solo cuando el destino significa algo (un
drawer que se cierra hacia su borde). Si el movimiento no aporta información, quita el elemento sin
animar.

## Entradas escalonadas, solo en momentos poco frecuentes

Donde el orden comunica jerarquía (la primera carga de una vista, una pantalla de bienvenida): divide
en bloques semánticos (título, descripción, acciones) y escalónalos ~100 ms, cada uno con opacidad y
~8–12 px de desplazamiento en ~300 ms `ease-out`. **Nunca** escalones interacciones rutinarias ni filas
de una tabla.

## Movimiento reducido

Todo lo que se **mueve** (traslado, escala de entrada o salida, desenfoque) va bajo la preferencia; la
opacidad puede quedarse para todos, y es mejor que quitar el elemento de golpe:

```tsx
<div className="transition-opacity duration-150 ease-out motion-safe:transition-[opacity,translate,scale] motion-safe:duration-300" />
```

Un reinicio global de movimiento reducido en la hoja de estilos cuenta para CSS; no alcanza a una
librería de animación en JavaScript, que necesita su propia configuración. La escala breve al presionar
puede quedarse: es feedback, no desplazamiento.

## Rendimiento

- **Nunca `transition-all`:** anima propiedades que nadie quiso animar (colores al cambiar de tema) y,
  si toca `width` o `padding`, recalcula el layout en cada cuadro. Nombra lo que cambia:
  `transition-[opacity,translate,scale]`, `transition-colors`, `transition-transform`. En Tailwind 4,
  `translate-*` y `scale-*` usan las propiedades `translate` y `scale`, no `transform`:
  `transition-[opacity,transform]` no las anima; `transition-transform` sí cubre las cuatro.
- Anima `transform`, `opacity` y `filter`, que no recalculan el layout. La única propiedad de layout que
  vale la pena animar es una altura **medida**.
- `will-change` solo después de **ver** un tirón en el primer cuadro o un salto de 1–2 px al empezar o
  terminar, y nombrando la propiedad (`will-change-transform`); nunca preventivo ni `all`. Ojo: convierte
  al elemento en contenedor de sus hijos `fixed` y crea un contexto de apilamiento.
- Al cambiar de tema, desactiva las transiciones durante el cambio; si no, todas las de color corren a
  la vez y el cambio se ve embarrado.

## Mírala en cámara lenta antes de darla por buena

La velocidad esconde fallos. Reproduce cada animación que hiciste o cambiaste al 10 % (el panel
Animations de las DevTools de Chrome permite 25 % y 10 %, o
`document.getAnimations().forEach(a => a.playbackRate = 0.1)` justo después de dispararla) y busca:

| Síntoma | Causa habitual |
|---|---|
| El texto o un icono aparece o desaparece de golpe mientras su contenedor aún se mueve | Se monta o desmonta sin fundido propio |
| El contenido se recorta mientras el contenedor crece | Se agregó antes de que hubiera espacio |
| Queda un hueco antes de que el contenedor termine de cerrarse | Se quitó antes de cerrar |
| Salto de 1–2 px en el primer o último cuadro | Promoción de capa; ver `will-change` arriba |
| Un popover crece desde su centro estando anclado a un botón | Falta `transform-origin` |

El contenido se funde con la misma duración que el contenedor que lo lleva, para que ninguno termine
antes que el otro.
