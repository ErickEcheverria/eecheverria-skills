# Tipografía

Cómo se pinta el texto: interlineado, ancho de línea, cortes, cifras, truncado, puntuación e inputs. La
**fuente** y la **escala** son del design system (`eecheverria-untitled-ui`; en DPB, Inter desde el
paquete): esta skill nunca propone otra tipografía ni otra escala. La jerarquía de encabezados como
estructura (un `h1`, sin saltar niveles) es de `eecheverria-frontend-react`; las palabras, de
[`textos.md`](textos.md).

## Medido contra preferido

Son hallazgo si faltan: line-height sin unidades, peso 400 o más por debajo de 18 px, un tope de ancho
en texto largo, inputs de 16 px en móvil y `tabular-nums` en valores que cambian. El tracking y la
relación entre tamaños son heurísticas: solo se reportan si rompen la escala del propio proyecto.

## Escala por rol

Usa la escala del sistema y desvíate lo menos posible. Si el proyecto no la tiene centralizada, que cada
rol sea **una** decisión (tamaño + interlineado + peso juntos), no tres sueltas repetidas en cada
componente: centralízala en un componente o en `@layer base`.

- Los encabezados bajan de tamaño con el nivel: un subtítulo nunca le gana a su título. Niveles hondos
  pueden compartir tamaño si el peso los distingue.
- Un encabezado nunca es más chico que el cuerpo, salvo una sobrelínea (*overline*) deliberada.
- El énfasis dentro de un rol es un paso de peso (400 → 500), no un cambio de tamaño.

## Interlineado por rol

| Rol | Line-height |
|---|---|
| Display / números grandes | ~1.1 |
| Títulos | 1.2–1.3 |
| Cuerpo | 1.5–1.6 |
| Texto que pasa de dos líneas, aunque esté en una fila apretada | 1.4 o más |

Siempre **sin unidades** (`leading-snug`, `leading-normal` o `leading-[1.4]`), para que escale con el
tamaño; un `24px` fijo no lo hace.

```tsx
// Mal: la descripción de la tarjeta envuelve a tres líneas con interlineado de título
<p className="text-sm leading-tight text-tertiary">{descripcion}</p>

// Bien: se lee como cuerpo
<p className="text-sm leading-normal text-tertiary">{descripcion}</p>
```

## Tracking

- Títulos de 24 px o más: −0.01 a −0.02 em (`tracking-[-0.015em]`; `tracking-tight` es −0.025 em, ya un
  poco más).
- Etiquetas en mayúsculas de 14 px o menos: +0.05 em (`tracking-wider`).
- Cuerpo: 0.
- Siempre en `em`, nunca en `px`. El kerning viene en la fuente: `font-kerning: none` nunca es un arreglo.

## Ancho de línea

Texto largo (descripciones, ayudas extensas, documentos): 60–75 caracteres por línea. A 16 px:

| Clase | Ancho | ¿Cabe? |
|---|---|---|
| `max-w-md` | 448 px | Sí |
| `max-w-lg` | 512 px | Sí |
| `max-w-xl` | 576 px | Se pasa unos caracteres |
| `max-w-prose` | 65ch | Se pasa: `ch` es el ancho del «0», más ancho que el carácter medio |

Si cambia el tamaño del cuerpo, revisa el tope.

## Cortes de línea

- `text-balance` empareja títulos y descripciones cortas. **Nunca en párrafos.**
- `text-pretty` evita una palabra sola en la última línea; sirve en cualquier párrafo.
- `break-words` donde una palabra larga, un enlace o un ID puedan escapar del contenedor (y recuerda
  `min-w-0` si está en un flex; ver [`layout.md`](layout.md)).
- `whitespace-nowrap` en etiquetas y badges donde un salto se vería roto.
- El texto de interfaz va alineado al inicio. `text-justify` no tiene lugar en una app.

## Cifras tabulares

`tabular-nums` en montos, contadores, temporizadores, porcentajes que cambian y **columnas numéricas**:
todos los dígitos miden lo mismo y nada salta. Las cifras dentro de un párrafo se quedan
proporcionales.

## Truncado con salida

- Una línea: `truncate` (`overflow-hidden` + `text-ellipsis` + `whitespace-nowrap`).
- Varias líneas: `line-clamp-3`.
- Todo valor truncado que el usuario necesita tiene cómo verse entero: es una regla de
  [`layout.md`](layout.md#lo-oculto-se-anuncia).

## Inputs a 16 px en móvil

Safari en iOS hace zoom a toda la página cuando el texto de un input mide menos de 16 px. Dos arreglos
que se ven distinto; si el diseño no lo dice, pregunta cuál quiere:

- **Subir el tamaño en móvil:** `text-base sm:text-sm`. Simple; en móvil el input se ve más grande que
  en escritorio.
- **Escalar:** mantener `font-size: 16px` y pintar el tamaño deseado con `transform: scale()`. Idéntico
  en todos los anchos, pero más código: el input escalado es transparente, más ancho por el inverso de
  la escala, y un envoltorio pinta el fondo, el borde y el anillo de foco.

Los inputs del catálogo de Untitled UI ya resuelven su tamaño: aplica esto a inputs propios o cuando
veas el zoom en un dispositivo real.

## Pisos de tamaño y peso

- Cuerpo de texto largo: 16 px. UI densa (menús, inputs, tablas): 14 px; leyendas: 12–13 px. Por debajo
  de 12 px, rara vez.
- Tamaños en `rem`, para que respeten el tamaño de letra del navegador.
- Pesos 100–300 (`font-thin`, `font-extralight`, `font-light`) solo de 28 px para arriba, y comprobando
  contraste. Debajo de 18 px, 400 o más.
- Carga todos los pesos que usa el diseño: si falta uno, el navegador lo sintetiza y deforma la letra.

## Puntuación tipográfica

Guarda el texto en su caja natural y aplica mayúsculas con `uppercase` si el diseño lo pide: un
rediseño no debe obligar a reescribir textos. Y en lo que se ve, los caracteres tipográficos:

| En vez de | Usa |
|---|---|
| Comillas rectas `"…"` | Comillas tipográficas, según la convención del producto: «…» o “…” (en código, rectas) |
| Guion en un rango | Raya corta (*en dash*): `2020–2024`, `10–15 min` |
| Dos guiones para un inciso | Raya: — |
| Tres puntos `...` | El carácter `…` |
| Espacio normal en `10 km`, `Q 500` si el formato lleva espacio | Espacio de no separación (`&nbsp;` o ` `) para que no se parta |
| «Que?», «Listo!» | Signos de apertura: «¿Qué?», «¡Listo!» |

## Detalles

- `antialiased` una sola vez, en la raíz; nunca por componente.
- Subrayados: `decoration-from-font` y `underline-offset-*` en vez de los por defecto. Un subrayado
  punteado (`decoration-dotted`) indica que la palabra trae información extra (una abreviatura, un
  término definido).
- `select-none` solo en superficies de arrastre o gesto, nunca en contenedores de texto ni en el layout.
- `lang="es"` en el documento (o el del producto): el navegador lo usa para comillas, guiones y
  pronunciación.
- `text-box: trim-both cap alphabetic` centra mejor el texto en botones y badges, pero no todos los
  navegadores lo soportan: es mejora progresiva, nunca una dependencia.
