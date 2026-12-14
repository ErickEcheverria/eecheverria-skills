# Revisión de UI

Mensaje por defecto: si las observaciones del final cambian algo de este texto, mandan las observaciones.

Revisa la interfaz indicada al final de este mensaje sin editar nada, con las skills de diseño, cada una en lo suyo: /pb-skills:eecheverria-ux-laws para el criterio de UX (cuántas opciones, jerarquía, agrupación, dónde va cada acción, esperas y feedback), el checklist de accesibilidad de /pb-skills:eecheverria-frontend-react, las reglas del design system del proyecto (eecheverria-untitled-ui y, en apps de DPB, dpb-design-system) para los tokens y los componentes, y /pb-skills:eecheverria-ui-craft en su modo revisión para el oficio (layout, tipografía, textos, movimiento, superficies) y el formato del reporte. Un hallazgo de UX nombra la ley y su consecuencia concreta, no solo la cita.

Si es una rama o un PR, revisa el cambio contra main y clasifica cada hallazgo como introducido, regresión o preexistente; si es una pantalla o un flujo, delimita el alcance y dime qué quedó fuera. Lo que dependa del render (desbordes a 320 px, zoom al 200 %, contraste real) compruébalo en Chrome con el MCP de Claude in Chrome, levantando el proyecto en local si no está corriendo; lo que no puedas comprobar, márcalo como no verificado. Entrégame una sola tabla de hallazgos ordenada por severidad, con el dominio, archivo:línea, antes y después, y el veredicto. Al terminar, no detengas los servidores ni cierres las pestañas.

Pantalla, flujo o rama a revisar:
Observaciones:
