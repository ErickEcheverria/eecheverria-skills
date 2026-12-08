# Nueva feature

Vamos a trabajar en una nueva feature, descrita al final de este mensaje. En cada repo que la feature toque, crea desde main al día con el remoto una rama feat/ con un nombre corto en kebab-case sacado de la descripción. Planea la implementación con un subagente en el modelo Fable, preséntame el plan y, cuando lo apruebe, ejecútalo tú en esta sesión.

Pídele al subagente que devuelva, con el plan, sus preguntas abiertas y sus recomendaciones, cada una con sus opciones: él no puede preguntarme, hazlo tú. Después de presentarme el plan y antes de pedirme que lo apruebe, plantéame esas decisiones y las tuyas como preguntas de opciones seleccionables, con la herramienta AskUserQuestion: cada recomendación es una pregunta cuya primera opción es la recomendada, marcada como tal. Pregunta solo lo que siga abierto y cambie el plan; si no hay nada, no inventes preguntas. Si no tienes esa herramienta, dámelas en una lista numerada. Ajusta el plan con mis respuestas y entonces pídeme aprobarlo.

Para las pruebas funcionales, decide tú si la feature necesita el proyecto levantado y di en el plan cuál de los dos casos aplica. Si hay una app o una interfaz que probar, levanta el proyecto en local (si ya está corriendo, no levantes otro) y prueba la feature tú en Chrome con el MCP de Claude in Chrome; al terminar, no detengas los servidores ni cierres las pestañas: voy a seguir probando yo. Si no aplica, como en un cambio de texto, una librería o un plugin sin servidor, no lo levantes: verifica con los tests y el build.

Descripción de la feature:
