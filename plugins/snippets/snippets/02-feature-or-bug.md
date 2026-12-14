# Feature o bug

Mensaje por defecto: si las observaciones del final cambian algo de este texto, mandan las observaciones.

Vamos a trabajar en el cambio descrito al final de este mensaje. Por la descripción, decide si es una feature o un bug y dime cuál tomaste; si no está claro, pregúntame antes de seguir.

En cada repo que el cambio toque, parte de la rama indicada al final, al día con el remoto. Si es main, crea desde ella una rama feat/ (feature) o fix/ (bug) con un nombre corto en kebab-case sacado de la descripción. Si es otra rama, es un desarrollo que continúa: cámbiate a ella, baja sus cambios del remoto y trabaja ahí, sin crear una rama nueva. Si un repo tiene cambios sin commitear o la rama no existe, no lo toques y avísame.

Si es una feature, planea la implementación con un subagente en el modelo Fable, preséntame el plan y, cuando lo apruebe, ejecútalo tú en esta sesión. Pídele al subagente que devuelva, con el plan, sus preguntas abiertas y sus recomendaciones, cada una con sus opciones: él no puede preguntarme, hazlo tú.

Si es un bug, antes de tocar código reprodúcelo y explícame la causa raíz con su evidencia (el archivo y la línea, el log, la consulta); si no logras reproducirlo, dímelo y no adivines un arreglo. Propón la corrección mínima, sin refactors de paso, y espera mi aprobación. Si el proyecto tiene tests, agrega uno que falle sin la corrección y pase con ella.

En los dos casos, antes de pedirme que apruebe el plan o la corrección, plantéame las decisiones abiertas (las del subagente y las tuyas, o las formas de corregir el bug) como preguntas de opciones seleccionables, con la herramienta AskUserQuestion: cada recomendación es una pregunta cuya primera opción es la recomendada, marcada como tal. Pregunta solo lo que siga abierto y cambie lo que vas a hacer; si no hay nada, no inventes preguntas. Si no tienes esa herramienta, dámelas en una lista numerada. Ajusta con mis respuestas y entonces pídeme aprobar.

Si el cambio crea o cambia pantallas, antes de construir decide qué va en cada una con la skill /pb-skills:eecheverria-ux-laws. Constrúyelas con la skill de stack del proyecto (eecheverria-frontend-react, eecheverria-untitled-ui y, en apps de DPB, dpb-design-system), y cierra el detalle con /pb-skills:eecheverria-ui-craft: recorre su "Antes de terminar" y prueba en Chrome con datos reales largos, a 320 px de ancho y con zoom al 200 %. Las reglas del design system mandan sobre los valores de ui-craft. Al reportar, dime qué comprobaste en el navegador y qué quedó sin verificar.

Para probar, decide tú si hace falta el proyecto levantado y dilo en el plan o en la propuesta. Si hay una app o una interfaz que probar, levanta el proyecto en local (si ya está corriendo, no levantes otro) y compruébalo tú en Chrome con el MCP de Claude in Chrome; al terminar, no detengas los servidores ni cierres las pestañas: voy a seguir probando yo. Si no aplica, como en un cambio de texto, una librería o un plugin sin servidor, no lo levantes: verifica con los tests y el build.

Rama de partida: main
Descripción:
Observaciones:
