# Superficies e iconos

El pulido de superficies e iconos, una vez que la interacción ya funciona: un hallazgo de pulido nunca
le gana a una interacción rota. Los radios, las sombras, los bordes y el modo oscuro son **tokens del
design system** (`eecheverria-untitled-ui`; en DPB, la regla 4 de `dpb-design-system` fija qué sombra
lleva cada superficie): estas recetas se escriben con esos tokens, nunca con colores crudos ni con
`dark:`.

## Radios concéntricos

Cuando una superficie contiene a otra con un margen interior parejo y visible:

```
radio externo = radio interno + padding + grosor del borde
```

Se resuelve **eligiendo pasos de la escala**, no con valores arbitrarios:

```tsx
// Bien: 8 px de padding, interno rounded-lg (8 px) → externo rounded-2xl (16 px)
<div className="rounded-2xl bg-primary p-2 ring-1 ring-secondary">
  <div className="rounded-lg bg-secondary">…</div>
</div>

// Mal: el mismo radio en las dos; la esquina interna se ve más gorda que la externa
<div className="rounded-xl p-2">
  <div className="rounded-xl">…</div>
</div>
```

Con más de ~24 px de padding, o si el padding es asimétrico a propósito, ya son superficies
independientes: cada una con su token de radio.

## Alineación óptica

Donde el centro geométrico se ve descentrado, corrige a ojo:

- **Botón con texto e icono:** el lado del icono con ~2 px menos de padding que el del texto
  (`ps-4 pe-3.5` con el icono al final).
- **Triángulo de reproducir:** centrado por su caja se ve corrido hacia el lado plano; muévelo 1–2 px
  hacia la punta.
- **Iconos asimétricos** (estrellas, flechas, carets): mejor corregir el `viewBox` del SVG; si no se
  puede tocar, desplaza su envoltorio (`translate-x-px`).

## Sombras para elevación, bordes para estructura

- Un borde que solo existe para dar profundidad se puede cambiar por la sombra del sistema.
- Los bordes se quedan en divisores, celdas de tabla, estados seleccionados e **inputs**: el contorno
  de un input necesita contraste de 3:1 como componente de UI.
- El modo de colores forzados (alto contraste de Windows) quita todas las `box-shadow`. Si una
  superficie depende solo de su sombra para tener borde, deja un `border border-transparent` debajo
  para que ese modo dibuje la orilla.

## Contorno de imágenes de contenido

Una foto sobre un fondo de color parecido se pierde en el borde. Dale un contorno de 1 px hacia dentro
(`outline outline-1 -outline-offset-1`) en negro o blanco **neutro** y translúcido (~10 %), con el
token de borde que tenga el sistema para eso; si no existe, pide el token antes de escribir `dark:`.
Nunca un gris teñido ni el color de marca: el tinte se ve como una franja de color en la orilla. No
aplica a logos ni a ilustraciones con fondo transparente.

`outline` y no `border`: no cambia el tamaño de la imagen y sigue su radio.

## Hover solo donde hay puntero

En táctil, `:hover` se queda pegado después de un toque y parece un estado seleccionado. En Tailwind 4,
`hover:` ya se compila bajo `@media (hover: hover)`; en CSS propio, envuelve el hover en esa media
query. Si un control dibuja su propio estado presionado, `-webkit-tap-highlight-color: transparent`
evita el destello gris encima.

## Scroll contenido en capas

Diálogos, drawers, menús y paneles laterales con scroll llevan `overscroll-contain`: al llegar al
final, no deben arrastrar el scroll de la página de atrás.

## Iconos

- **Una librería por superficie.** En proyectos con Untitled UI, `@untitledui/icons`; nunca mezcles dos
  librerías en una misma barra.
- **`currentColor` siempre.** Los estados (hover, seleccionado, deshabilitado) cambian el color o la
  opacidad desde CSS con tokens `fg-*`, nunca con otro archivo: `text-fg-quaternary
  hover:text-fg-quaternary_hover`. Si importas un SVG con `fill="#666"`, cámbialo a `currentColor`.
- **Contorno por defecto, relleno para el estado activo** (la pestaña activa, el marcador puesto),
  cuando la librería tenga las dos variantes. Nunca intercambiables.
- **Grosor según el peso del texto de al lado**, si la librería permite ajustarlo: ~1.5 px junto a
  texto regular, ~2 px junto a medium/semibold, ~2.5 px junto a bold. Un icono de rejilla de 24
  dibujado a 16 px escala también su trazo (2 → ~1.33 px).
- **Tamaño junto a texto:** 1–1.25 veces el tamaño de la letra, para que escalen juntos.
- **Prueba cada icono al tamaño más chico en que aparece** (a menudo 16 px): tiene que reconocerse ahí.
  Siempre SVG, nunca imagen rasterizada.
- El nombre accesible de un botón de solo icono es de `eecheverria-frontend-react`; cómo se redacta, de
  [`textos.md`](textos.md#botones-con-verbo).
