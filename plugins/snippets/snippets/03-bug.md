# Bug

Vamos a corregir un bug, descrito al final de este mensaje. En cada repo que el bug toque, crea desde main al día con el remoto una rama fix/ con un nombre corto en kebab-case sacado de la descripción. Antes de tocar código, reprodúcelo y explícame la causa raíz con su evidencia (el archivo y la línea, el log, la consulta); si no logras reproducirlo, dímelo y no adivines un arreglo. Propón la corrección mínima, sin refactors de paso, y espera mi aprobación.

Si tienes preguntas o hay más de una forma de corregirlo, plantéamelas como preguntas de opciones seleccionables, con la herramienta AskUserQuestion: cada recomendación es una pregunta cuya primera opción es la recomendada, marcada como tal. Pregunta solo lo que siga abierto; si no tienes esa herramienta, dámelas en una lista numerada.

Si el proyecto tiene tests, agrega uno que falle sin la corrección y pase con ella. Para comprobar la corrección, decide tú si hace falta el proyecto levantado y dímelo al proponerla. Si el bug se ve en una app o una interfaz, levanta el proyecto en local (si ya está corriendo, no levantes otro) y comprueba tú en Chrome, con el MCP de Claude in Chrome, que ya no ocurre; al terminar, no detengas los servidores ni cierres las pestañas: voy a seguir probando yo. Si no aplica, verifica con los tests y el build.

Descripción del bug:
