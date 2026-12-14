# Cierre

Mensaje por defecto: si las observaciones del final cambian algo de este texto, mandan las observaciones.

Cerremos el trabajo de esta rama. En cada repo que tocamos, baja primero los cambios del remoto y revisa si el PR de la rama ya se mergeó a main: que sus commits estén en la main del remoto o que el PR figure como mergeado, no solo en tu copia local. Dime qué caso aplica en cada repo; si no puedes saberlo, pregúntame.

Si todavía no se mergeó, revisa el diff completo contra main y avísame si hay algo fuera del alcance, código muerto, secretos o archivos que no deberían subir. Si queda algo sin commitear, propónme cómo agruparlo en commits antes de hacerlos. Corre los tests, el lint y el build que tenga el proyecto y repórtame el resultado real, con la salida si algo falla. Si el repo pide subir la versión o actualizar la documentación en cada cambio (revisa su CLAUDE.md), hazlo en su propio commit. Después haz push de la rama con la cuenta de git que corresponde a ese repo: antes revisa el user.email y la llave SSH que usa, y si dudas cuál es, pregúntame. No abras el PR ni hagas merge: eso lo hago yo. Dame el enlace para crear el PR y un borrador de su descripción: qué cambia, cómo se verificó y qué queda pendiente. Si la rama ya tiene un PR abierto, dame su enlace y dime qué agregar a su descripción en vez de un borrador nuevo.

Si ya se mergeó, cambia a main, baja los cambios del remoto y confirma que el merge está ahí. Borra la rama local ya mergeada con git branch -d, sin forzarlo: si git se niega, avísame y no la borres. Si el repo es un plugin de Claude Code que tengo instalado, actualiza su marketplace y el plugin, comprueba que quedó la versión nueva y recuérdame reiniciar la sesión para que tome efecto. Si el repo tiene cambios sin commitear, no lo toques y avísame.

Observaciones:
