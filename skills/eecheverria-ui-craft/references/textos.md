# Textos de interfaz

Cómo se redactan etiquetas, botones, errores, vacíos, confirmaciones y avisos en español. El
**principio** de que un error diga cómo salir y de que un vacío oriente es de `eecheverria-ux-laws`;
aquí va **cómo se escribe**. Cómo se pinta el texto (comillas, mayúsculas, truncado) está en
[`tipografia.md`](tipografia.md); el nombre accesible de un control, en `eecheverria-frontend-react`.

Una voz de marca deliberada no es un defecto. Un texto solo es hallazgo si crea inconsistencia,
ambigüedad o un tono que no corresponde a lo que está en juego; cambiarlo por gusto, no.

## Inventaría antes de escribir

1. Busca dónde viven los textos: llamadas de traducción (`t(`, `i18n.`, `<FormattedMessage`) y sus
   archivos (`locales/**/*.json`, `messages/*.json`), constantes de textos, o directamente los
   componentes. Pueden venir también de la API o de un CMS.
2. Lista el sustantivo que usa el producto para cada objeto y el verbo para cada acción: ¿«proyecto» o
   «obra»?, ¿«Eliminar» o «Borrar»?, ¿«Guardar» o «Grabar»?
3. Fíjate en el trato (tú, usted, vos) y en las mayúsculas por tipo de elemento.

Los textos nuevos usan ese vocabulario. Un sinónimo solo es hallazgo cuando la misma cosa queda
nombrada de dos maneras.

## Una voz, un vocabulario

- **Un trato en todo el producto.** Sigue el que ya usa; si no hay ninguno, tutea («Inicia sesión»,
  «Revisa tu conexión»). Nunca mezcles «tú» y «usted» en un mismo flujo.
- **Un flujo, un vocabulario:** «Comenzar» para entrar, «Continuar» o «Siguiente» (uno de los dos) para
  avanzar, «Listo» o «Finalizar» para cerrar.
- **Perspectiva única:** «Mi cuenta» al lado de «Tu configuración» es un error. Usa posesivos con
  moderación: «Favoritos» le gana a «Tus favoritos».

El tono cambia con lo que está en juego:

| Contexto | Tono |
|---|---|
| Éxito, bienvenida, estados vacíos | Cálido, puede ser ligero |
| Acciones rutinarias, configuración | Neutro, mínimo |
| Errores, confirmaciones destructivas | Calmo, claro, cero bromas |
| Pérdida de datos, seguridad | Serio y explícito |

## Palabras simples

- La palabra que un usuario cansado entiende a la primera. Quita cada palabra que no trabaja.
- Sin modismos ni bromas que no viajen; el humor envejece mal en un error.
- **Mayúscula solo al inicio** (y en nombres propios), en todo: títulos, botones, pestañas, menús.
  «Guardar Cambios» es un anglicismo; «Guardar cambios» al lado de «Descartar Cambios» se ve descuidado.
- **Sin «Por favor» en instrucciones rutinarias:** «Escribe tu correo», no «Por favor, ingrese su
  correo». Resérvalo para cuando le pides algo que le cuesta.
- Evita el género innecesario: «Quienes tengan acceso pueden editar», no «cada usuario podrá editar
  su…». Cuando no se pueda, prefiere reescribir antes que «el/la».
- Verbo según el dispositivo: «toca» en táctil, «haz clic» con puntero, «selecciona» si pueden ser los
  dos.

## Botones con verbo

Un botón empieza con el verbo de lo que hace: «Enviar», «Guardar borrador», «Eliminar proyecto».
Nunca «OK», «¡Vamos!», «Aceptar» suelto, «Sí» o «No».

El nombre accesible de un botón de solo icono sigue la misma regla: la **acción**, no el dibujo.
«Eliminar proyecto», nunca «Basurero» ni «Ícono de cerrar».

## Enlaces que dicen a dónde van

El texto del enlace se entiende fuera de contexto, porque quien usa lector de pantalla navega por la
lista de enlaces: «Ver la guía de facturación», nunca «Haz clic aquí». Un «Ver más» suelto deja de
servir en cuanto hay dos en la página: «Ver más sobre exportaciones».

## Configuración que describe el estado encendido

Un interruptor dice qué pasa cuando está **encendido**: «Enviar confirmación de lectura». «No enviar
confirmación de lectura» convierte el interruptor en una doble negación.

Enlaza directo a la configuración que mencionas en vez de describir el camino: un enlace «Notificaciones
por correo», no «Ve a Configuración > Notificaciones > Correo».

## Errores que dicen cómo arreglarlo

Un error es una instrucción y va junto al campo que falló:

| Mal | Bien |
|---|---|
| La contraseña es muy corta | Usa al menos 8 caracteres |
| Fecha inválida | Escribe la fecha como DD/MM/AAAA |
| ¡Ups! Algo salió mal. | No se pudo guardar. Revisa tu conexión e inténtalo de nuevo. |
| Error de validación | Escribe un correo con @ y dominio, como nombre@empresa.com |

- Sin culpa, sin «¡Ups!», sin signos de exclamación.
- En positivo: «Usa al menos 8 caracteres», no «No uses menos de 8».
- El requisito conocido va **antes**, como texto de ayuda, no solo en el error.
- En un error, «nosotros» suena a excusa: «No se pudo cargar el contenido» le gana a «No pudimos…».
- Si el mismo error salta una y otra vez, el problema es la interacción: rediséñala para que no pueda
  pasar.

## Deshacer antes que confirmar

Si la acción se puede revertir y se hace seguido (archivar, mover, borrar a una papelera), **hazla ya y
ofrece deshacer** en el resultado: «Proyecto archivado. Deshacer».

Confirma **antes** de actuar cuando no hay vuelta atrás, cuando afecta a otras personas o cuando borra
muchas cosas a la vez. La confirmación repite la consecuencia, para que se pueda contestar sin leer el
cuerpo:

| Situación | Texto |
|---|---|
| Reversible y frecuente | Toast: «Proyecto archivado» con la acción «Deshacer» |
| Irreversible, un elemento | Título: «¿Eliminar "Informe Q3"?» · Cuerpo: «Se eliminan el informe y sus 4 comentarios. No se puede deshacer.» · Botones: «Eliminar informe», «Cancelar» |
| Irreversible, varios | Título: «¿Eliminar 12 archivos?» · Cuerpo: «No se puede deshacer.» · Botones: «Eliminar 12 archivos», «Cancelar» |
| Afecta a otras personas | El cuerpo dice a quién: «Los 8 integrantes de Compras pierden el acceso.» |
| Una cuenta, un proyecto completo, una base | «Escribe "obra-zona-10" para confirmar»; el botón se habilita cuando coincide |

Nunca «¿Está seguro?» ni botones «Sí»/«No». El color distinto de la acción destructiva es del design
system (`error-*`).

## Estados vacíos que apuntan hacia adelante

Un vacío dice qué es este lugar y cómo se llena, con **una** acción clara:

```tsx
// Mal: un encogimiento de hombros
<p>Sin resultados.</p>

// Bien: orientación y siguiente paso
<p className="text-sm font-semibold text-primary">Aún no hay proyectos</p>
<p className="text-sm text-tertiary">Los proyectos reúnen tus tareas y documentos.</p>
<Button>Crear proyecto</Button>
```

Un vacío por filtros nombra la búsqueda y da la salida: «Sin resultados para "trimestral". Quitar
filtros». Nunca pongas información permanente en un estado vacío: desaparece en cuanto hay contenido.

## Textos de estado

| Estado | Patrón | Ejemplo |
|---|---|---|
| En curso | Gerundio + objeto + `…` | «Guardando cambios…», «Cargando facturas…» |
| Hecho | Objeto + participio, concordando, sin «exitosamente» | «Cambios guardados», «Invitación enviada a ana@empresa.com» |
| Falló | Qué no pasó + siguiente paso | «No se guardaron los cambios. Revisa tu conexión e inténtalo de nuevo.» |
| No disponible | Por qué y qué lo desbloquea, junto al control | «Agrega un método de pago para publicar» |
| Parcial | Cuentas de los dos lados | «Se subieron 9 de 12 archivos. Reintentar los 3 que fallaron» |

Mantén paralelos el texto en curso y el final: «Guardando cambios…» se resuelve en «Cambios
guardados», no en «Operación completada exitosamente».

## Placeholders con ejemplo

El placeholder muestra un ejemplo realista en el formato que acepta el campo —`nombre@empresa.com`,
`DD/MM/AAAA`—, nunca una instrucción ni la etiqueta repetida. La etiqueta visible sigue siendo
obligatoria (`eecheverria-frontend-react`).

## Frases enteras, plurales y formatos

Nunca armes una frase pegando pedazos alrededor de una variable (`"Tienes " + n + " mensajes"`): el
orden cambia entre idiomas y la concordancia se rompe. Un mensaje completo con marcadores, y el plural
con las reglas del idioma, no con `n === 1 ? "" : "s"` (en español, además, cambian artículo, adjetivo
y participio: «1 archivo eliminado», «3 archivos eliminados»).

```ts
// Con ICU MessageFormat (react-intl, i18next con ICU…)
"bandeja.contador": "{count, plural, =0 {Sin mensajes nuevos} one {# mensaje nuevo} other {# mensajes nuevos}}"

// Sin librería
const categoria = new Intl.PluralRules(locale).select(count); // "one" | "other" | …
```

Números, monedas, fechas y listas, siempre con `Intl` y el locale del producto (en DPB, el que fija
`dpb-design-system`); nunca a mano:

| Valor | Llamada |
|---|---|
| Moneda | `new Intl.NumberFormat(locale, { style: "currency", currency })` |
| Fecha | `new Intl.DateTimeFormat(locale, { dateStyle: "medium" })` |
| Tiempo relativo | `new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(-1, "day")` → «ayer» |
| Lista | `new Intl.ListFormat(locale, { type: "conjunction" })` → «Ana, Beto y Carla» |

`toLocaleDateString()` sin locale formatea con el idioma del navegador, no con el del producto.

## Detección en español

| Si encuentras… | Arréglalo con… |
|---|---|
| «Haz clic aquí», un enlace que dice «aquí», dos «Ver más» iguales | Nombra el destino |
| «¡Ups!», «Algo salió mal», «Error de validación», «!» en un error | Qué falló y qué hacer |
| «exitosamente», «correctamente», «con éxito» | Quítalo: «Cambios guardados» |
| «Por favor» en una instrucción rutinaria | Quítalo |
| «¿Está seguro?», «¿Desea continuar?» | Acción + objeto: «¿Eliminar "Informe Q3"?» |
| Botones «Sí», «No», «OK», «Aceptar» en un diálogo | Verbo + objeto |
| Interruptor que empieza con «No», «Desactivar», «Ocultar» | Describe el estado encendido |
| «tú» y «usted» en el mismo flujo; «Mi…» junto a «Tu…» | Un solo trato y una sola perspectiva |
| Mayúscula inicial en cada palabra («Guardar Cambios») | Solo la primera |
| `" + n + "`, plantillas con trozos de frase, `=== 1 ? "" : "s"` | Un mensaje con plural |
| `aria-label="Basurero"`, `"X"`, `"Ícono de cerrar"` | La acción: «Eliminar proyecto», «Cerrar diálogo» |
| Placeholder con instrucción («Ingrese su correo») | Un ejemplo: `nombre@empresa.com` |
