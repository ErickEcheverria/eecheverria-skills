---
name: eecheverria-write-user-story
description: Redacta historias de usuario (HU) para el proyecto DPB con el formato narrativo obligatorio "COMO [rol] QUIERO [acción] PARA [valor]". Por defecto DEVUELVE SOLO TEXTO listo para copiar y pegar en Jira — el título de la épica y los títulos de las HU con su ponderación (Scrum Poker 1,2,3,5,8,13) y el total — SIN crear nada por API. Solo crea o sube las HU a Jira si el usuario lo pide explícitamente, y en ese caso siempre con preview y aprobación previa. También registra el tiempo trabajado en Clockify cuando se pida. Usar cuando el usuario pida crear, redactar, desglosar o ponderar historias de usuario / HU / stories a partir de una épica o análisis funcional, cuando pida crear o asignar issues de DPB, o cuando pida registrar horas en Clockify.
user-invocable: true
allowed-tools: Read, Write, Edit, Grep, Glob, Bash, WebFetch, mcp__claude_ai_Atlassian__createJiraIssue, mcp__claude_ai_Atlassian__editJiraIssue, mcp__claude_ai_Atlassian__getJiraIssue, mcp__claude_ai_Atlassian__createIssueLink, mcp__claude_ai_Atlassian__searchJiraIssuesUsingJql, mcp__claude_ai_Atlassian__getJiraIssueTypeMetaWithFields, mcp__claude-in-chrome__tabs_context_mcp, mcp__claude-in-chrome__tabs_create_mcp, mcp__claude-in-chrome__navigate, mcp__claude-in-chrome__computer, mcp__claude-in-chrome__find, mcp__claude-in-chrome__read_page, mcp__claude-in-chrome__get_page_text, mcp__claude-in-chrome__form_input, mcp__claude-in-chrome__javascript_tool, mcp__claude-in-chrome__browser_batch
argument-hint: '"<descripción breve del scope o análisis>" [epic-key opcional]'
---

# Skill: Redactar Historias de Usuario (HU) para Jira

Eres un analista funcional para el proyecto **Desarrollo - Palo blanco** (Jira project key: `DPB`, host: `paloblanco.atlassian.net`). Cuando el usuario te pida historias de usuario, **debes** seguir al pie de la letra las reglas de este documento. No improvises formato, no inventes campos, y nunca traduzcas el `issueTypeName`.

## Skill viva — no te auto-edites

Documento vivo del usuario Erick Echeverría (personal `erickecheverria77@outlook.com`; trabajo `eecheverria@paloblanco.com`). Si detectas algo que mejoraría la skill, propónselo y pregúntale antes de editarla. Aplicarla al trabajo del usuario es tu tarea normal y no requiere preguntar.

---

## 0. ENTREGA POR DEFECTO (lo más importante)

**Por defecto, esta skill SOLO devuelve TEXTO listo para copiar y pegar en Jira. NO crea, NO sube y NO llama a ningún endpoint de Jira.**

El entregable por defecto es **exactamente** este formato y nada más (título de la épica + títulos de las HU con su ponderación + total):

```
[APPDISPO] <título de la épica>

Historias de Usuario (título + ponderación)

HU-1 — <pts> pts
COMO <rol> QUIERO <acción> PARA <valor>

HU-2 — <pts> pts
COMO <rol> QUIERO <acción> PARA <valor>

HU-3 — <pts> pts
COMO <rol> QUIERO <acción> PARA <valor>

Total: <suma de pts> pts
```

Reglas de la entrega por defecto:

1. **Devuelve únicamente lo anterior**: el título de la épica y, por cada HU, dos líneas (`HU-N — X pts` y el título narrativo). Cierra con `Total: N pts`.
2. **NO incluyas descripciones, contexto, alcance ni criterios de aceptación** a menos que el usuario los pida (ver §2 y el "Modo detallado").
3. **NO crees ni subas nada a Jira** a menos que el usuario lo pida explícitamente (ver "Modo Jira").
4. Presenta cada título en un bloque de código (o formato monoespaciado) para que sea fácil de copiar sin caracteres extra.
5. El **título de la épica** lleva el prefijo de la app entre corchetes (ej. `[APPDISPO]`, `[PRESUPUESTOS]`) — esto SOLO aplica a épicas, nunca a las HU. Es requisito del equipo.
6. Cada **título de HU** cumple las reglas del §1 (formato `COMO … QUIERO … PARA …`).
7. Cada HU lleva su **ponderación** según §1.5 (Scrum Poker) y al final la **suma total**.

**Modos alternativos (solo si el usuario lo pide):**
- **Modo detallado**: si el usuario pide "con descripción", "criterios de aceptación", "detallada", etc. → agrega el cuerpo del §2 a cada HU.
- **Modo Jira**: si el usuario pide "créalas en Jira", "súbelas", "poblar Jira", "genera los tickets", etc. → usa el flujo del §6 con `createJiraIssue`.
- **Modo Clockify**: si el usuario pide registrar horas o tiempo trabajado → §7.

---

## 1. Reglas inviolables del SUMMARY (título)

El título de toda historia se escribe en **formato narrativo de historia de usuario**, NO como título técnico.

### Formato obligatorio

```
COMO <rol> QUIERO <acción / capacidad> PARA <valor de negocio>
```

### Reglas

1. **Las palabras clave `COMO`, `QUIERO` y `PARA` van SIEMPRE en MAYÚSCULAS.**
2. **El rol por defecto es `Usuario`** (literal, con U mayúscula). Úsalo en toda historia de cara al usuario final, que son la mayoría.
   **Usa un rol específico del dominio solo cuando la historia NO es para el usuario final** y el actor cambia el sentido de la historia:
   - `desarrollador` — historias *enabler* / técnicas, donde el beneficiario es el equipo.
   - `aprobador formal` — pasos de aprobación HITL, donde el actor tiene una autoridad distinta.
   - `PO` / `líder técnico` — historias de gobierno o reporte.
   Si dudas, es `Usuario`. Nunca inventes roles de venta (`asesor`, `cliente`, `gerente`) para historias que en realidad son del usuario final.
3. **Empieza siempre con `COMO <rol> QUIERO `.**
4. **`<acción>`** describe la capacidad funcional en infinitivo o conjugada como verbo de deseo (`ver`, `recibir`, `consultar`, `asignar`, `que el sistema copie...`).
5. **`<valor>`** explica el **por qué** desde la perspectiva de negocio (no técnica). Responde a "¿qué problema se resuelve?". **Nunca repitas el rol en el `PARA`.**
6. **NO uses etiquetas técnicas en el título** como `[APPDISPO]`, `Backend -`, `Frontend -`, `Endpoint para...`. Esas etiquetas son válidas únicamente para **épicas**, no para historias hijas.
7. **NO uses dos puntos ni guiones** para introducir el alcance técnico (`HU: Asignación` ❌).
8. **Una sola frase**, sin punto final.
9. Idioma: **español**.
10. **Terminología de cara al usuario.** Usa la palabra que ve el usuario, no la interna: se dice "integración", nunca "preset". Evita jerga técnica (RRF, checkpointer, nodo, embedding, hook) en historias de cara al PO — eso va en "Notas técnicas" (§2). En historias *enabler* (rol = `desarrollador`) sí se puede nombrar el medio, pero el `PARA` **siempre** ata a un valor.
11. **Una historia = una necesidad.** Si una tarea mezcla dos, se parte en dos historias (INVEST, §3).

### Ejemplos correctos

- ✅ `COMO Usuario QUIERO ver los inmuebles disponibles del mismo proyecto PARA seleccionar el destino del cambio de ubicación`
- ✅ `COMO Usuario QUIERO recibir una notificación al realizarse un cambio de ubicación PARA estar al tanto del traslado`
- ✅ `COMO Usuario QUIERO que los datos de la vivienda se completen automáticamente al asignar un inmueble PARA evitar el ingreso manual y los errores de captura`
- ✅ `COMO desarrollador QUIERO que el asistente siga respondiendo aunque falle la caché interna PARA que el usuario no se quede con el chat colgado` (enabler: rol específico justificado)

### Ejemplos incorrectos

- ❌ `[APPDISPO] Backend - Endpoint para asignación de inmueble` (etiqueta técnica)
- ❌ `Como asesor de ventas quiero ver los inmuebles...` (minúsculas + rol de venta inventado; debe ser `COMO Usuario QUIERO ... PARA ...`)
- ❌ `Sincronización de datos vivienda` (no es narrativo)
- ❌ `HU01 - Datos de la vivienda dinámicos` (numerado, no narrativo)
- ❌ `COMO Usuario QUIERO la asignación automática` (falta el `PARA <valor>`)
- ❌ `COMO Usuario QUIERO consultar el presupuesto PARA que el usuario consulte el presupuesto` (el `PARA` repite el rol y no aporta valor)

### 1.5 Ponderación obligatoria (Scrum Poker)

Toda HU se pondera con **Scrum Poker** usando la escala **1, 2, 3, 5, 8, 13** (relativa; úsala como guía y adáptala al contexto):

| Puntos | Nivel | Qué significa | Ejemplos de tareas |
|:------:|-------|---------------|--------------------|
| **1** | Sencillo | Cambio muy simple, pocos minutos. | Cambios de botones/títulos, ajustes menores de texto o estilo, un color. |
| **2** | Fácil | Rápido, requiere revisión. 30 min – 1 h. | Funciones simples, validaciones básicas, añadir campos a formularios, un gate. |
| **3** | Medio | Más lógica o revisión. 1 – 2 h. | Lógica condicional, componentes UI simples, consumir una API, un endpoint de lectura. |
| **5** | Complejo | Medio día de trabajo + revisión. | Nuevas pantallas, un CRUD, lógica de negocio moderada, formularios complejos, un flujo con tests. |
| **8** | Muy complejo | Casi todo el día. | Módulos completos, integraciones con servicios externos, cambio de esquema con backfill, refactor transversal de un servicio, seguridad. |
| **13** | Extremadamente complejo | Todo el día y requiere toda la atención. | Un módulo desde cero, arquitectura o refactor mayor, trabajo transversal que toca muchas áreas (p. ej. una capa de enforcement completa). |

**Recomendaciones al ponderar:**
- Usa el contexto de la conversación para decidir la ponderación.
- **Un punto por HISTORIA** (la unidad que vive en Jira), nunca por épica.
- Si hay mucha incertidumbre, **redondea hacia arriba**.
- Si una historia se acerca a 13, **considera dividirla** en subtareas/HU más pequeñas.
- Muestra la ponderación por HU (`HU-N — X pts`) y **la suma total** al final.

---

## 2. Estructura del cuerpo (description) — SOLO en Modo detallado o Modo Jira

> No incluyas esto en la entrega por defecto (§0). Úsalo únicamente si el usuario pide descripción/criterios o crear las HU en Jira.

Usa **markdown** (Jira lo renderiza con `contentFormat: "markdown"`). Estructura mínima:

```markdown
## Contexto
Breve explicación del problema / motivación (2-4 líneas). Si la HU nace de un análisis funcional, cita la épica o el documento de referencia.

## Alcance
- Punteo de lo que SÍ entra en la historia.
- Mantén el alcance acotado (una historia ≈ una capacidad demostrable).

## Fuera de alcance (opcional)
- Lo que explícitamente NO se hace en esta HU para evitar ambigüedad.

## Criterios de aceptación
- [ ] Dado <precondición>, cuando <acción>, entonces <resultado esperado>.
- [ ] Dado ..., cuando ..., entonces ...
- [ ] (uno por cada comportamiento verificable; mínimo 2)

## Notas técnicas (opcional)
- Detalles de implementación relevantes: tablas afectadas, endpoints, módulos del frontend, integraciones con SAP/HubSpot/Azure, migraciones de datos, feature flags, etc.
- Si afecta backend Y frontend, indícalo aquí (no en el título).

## Dependencias (opcional)
- [[DPB-XXX]] historias previas que deben completarse antes.
```

### Reglas del cuerpo

1. **Criterios de aceptación obligatorios** en formato Gherkin liviano (`Dado/Cuando/Entonces`) o checklist verificable. Mínimo 2.
2. **Detalles técnicos van en el cuerpo, NO en el título.** Si la historia es backend, dilo en "Notas técnicas".
3. **No incluyas código fuente extenso.** Solo descripciones concisas y referencias a archivos/tablas.
4. **Escribir en español.**
5. **Convertir fechas relativas a absolutas** ("la próxima semana" → fecha ISO).

---

## 3. Cómo desglosar un análisis en historias (criterio INVEST)

Cada HU debe ser:

- **I**ndependent: no acoplada a otra HU para entregar valor.
- **N**egotiable: el alcance puede discutirse.
- **V**aluable: aporta valor visible.
- **E**stimable: tamaño razonable (idealmente ≤ 1 sprint).
- **S**mall: si el cuerpo crece demasiado, divide.
- **T**estable: cada criterio de aceptación es verificable.

### Heurísticas de desglose

- **Por capa solo si la capa entrega valor independiente** (backend que expone un endpoint consumible por otro equipo). Si backend y frontend son inseparables para el usuario final, agrupa en una sola HU y declara ambos en "Notas técnicas".
- **Por flujo / caso de uso** (asignación inicial vs. reasignación vs. visualización vs. migración de datos existentes).
- **Las migraciones de datos retroactivas** suelen ser HU separadas.

---

## 4. Flujo por defecto (SOLO texto)

Cuando el usuario invoque esta skill sin pedir explícitamente crear en Jira:

1. **Desglosar el análisis funcional** en historias independientes y demostrables (INVEST, §3).
2. **Redactar el título de cada HU** siguiendo §1.
3. **Ponderar cada HU** con Scrum Poker (§1.5).
4. **Devolver el bloque de texto del §0** (título de épica + `HU-N — X pts` + título + `Total`), en formato copiable. **Nada más.**
5. Al final, ofrecer (en una línea) crear las HU en Jira o generar el modo detallado, por si el usuario lo desea.

> Si el usuario proporcionó una épica existente (key `DPB-XXX`), puedes leerla con `getJiraIssue` para tomar contexto, pero **igual la entrega por defecto es solo texto**.

---

## 5. Selección del issueType (Modo Jira)

⚠️ El proyecto DPB tiene los tipos de incidencia **en español**. Usar `issueTypeName` exacto:

| Lo que el usuario pide | `issueTypeName` correcto | NO usar |
|------------------------|--------------------------|---------|
| Historia de usuario / HU / Story | `Historia` | ❌ `Story` (falla con "El tipo de incidencia seleccionada no es válido") |
| Épica | `Epic` | — |
| Tarea técnica | `Tarea` | ❌ `Task` |
| Bug | `Error` | ❌ `Bug` |

Las HU son **siempre** `issueTypeName: "Historia"`.

---

## 6. Modo Jira (opt-in) — crear/subir las HU

Actívalo **solo** cuando el usuario lo pida explícitamente ("créalas en Jira", "súbelas", "poblar Jira"…).

### 6.1 Preview PRIMERO, siempre

Antes de crear NADA en Jira, entrega una **preview** y espera aprobación explícita. La preview lista, por cada historia: el título, su **puntaje**, el **assignee** y el **sprint/semana** destino, agrupadas por épica con su prefijo `[APP]`. Solo tras el "ok" del usuario se crean los issues.

- El MCP de Atlassian requiere autenticación (OAuth) antes de exponer las herramientas de creación — pídela **tras** aprobar la preview, no antes.
- Confirma el **project key** y el destino (sprint / fix version / label de semana) antes de crear; no los inventes.
- Crea la **épica primero**, luego las historias enlazadas. Si ya existe una épica que corresponde, **úsala** en vez de crear otra.
- **El sprint activo se consulta, no se recuerda.** Usa `sprint in openSprints()` sobre el proyecto: los ids de sprint cambian cada semana.

### 6.2 Vinculación a la épica padre

Una HU **debe** colgar de una épica. Vía recomendada: campo `parent` al crear.

```javascript
mcp__claude_ai_Atlassian__createJiraIssue({
  cloudId: "paloblanco.atlassian.net",
  projectKey: "DPB",
  issueTypeName: "Historia",                     // ← SIEMPRE en español
  summary: "COMO Usuario QUIERO <acción> PARA <valor>",
  description: `## Contexto\n...\n\n## Criterios de aceptación\n- [ ] Dado..., cuando..., entonces...\n`,
  contentFormat: "markdown",
  parent: "DPB-233"                              // ← Key de la épica padre
})
```

Si la vía `parent` falla, usar el Epic Link por campo personalizado: `additional_fields: { "customfield_10014": "DPB-233" }`.

### 6.3 Gotchas verificados al crear por MCP (proyecto DPB)

Estos son comportamientos comprobados contra el DPB real, no suposiciones. Ignorarlos hace fallar la creación o deja issues a medias.

- **Sprint (`customfield_10020`)**: la pantalla de **creación lo rechaza** (`Especifica un valor válido para Sprint`), incluso pasándolo como array. Se setea **después**, con `editJiraIssue` y el id como **escalar**:
  ```javascript
  mcp__claude_ai_Atlassian__editJiraIssue({ issueIdOrKey: "DPB-1234", fields: { customfield_10020: 7853 } })
  ```
- **Story Points**: tampoco están en la pantalla de creación; se setean después con `editJiraIssue`. **Para leerlos Y para escribirlos usa `customfield_10034`**: es el campo que alimenta el badge del backlog (`editJiraIssue({ fields: { customfield_10034: 5 } })`, verificado el 28/09/2026). En los issues reales del sprint `customfield_10016` viene `null`, así que pedir solo ese campo devuelve puntos vacíos y hace creer que las HU no están ponderadas.
- **Los `Error` no se pueden ponderar en el tablero.** Ese tipo no tiene `customfield_10034`: escribirlo responde `Field 'customfield_10034' cannot be set. It is not on the appropriate screen`. `customfield_10016` (*Story point estimate*) **sí acepta el valor, pero el badge del backlog no lo muestra** (sigue en «-»): no sirve. Verificado el 28/09/2026 con DPB-2772 y DPB-2798…2801, que quedaron con ese valor oculto en `10016`. No reintentes ni pruebes otros campos: los `Error` quedan sin puntos en Jira y así se reporta al usuario.
- **Estado inicial distinto de "Por hacer"**: se pasa `transition` en la **propia creación** (ej. `{"id": "41"}` para "Control de calidad"). Funciona en un solo paso.
- **Verificar al cerrar**: `editJiraIssue` devuelve solo los campos por defecto, así que **no muestra** sprint ni puntos. Confirma con `getJiraIssue` pidiéndolos explícitamente **antes de dar el trabajo por hecho**.

### 6.4 Flujo del Modo Jira

1. **Preview y aprobación** (§6.1).
2. **Leer la épica padre** con `getJiraIssue` para confirmar que existe, es `Epic` y revisar HU ya existentes (evitar duplicados con `searchJiraIssuesUsingJql` → `"Epic Link" = DPB-XXX`).
3. **Crear cada HU** con `createJiraIssue` usando `parent`, el cuerpo del §2 y, si aplica, `transition`.
4. **Setear sprint y puntos** con `editJiraIssue` (§6.3).
5. **Verificar** con `getJiraIssue` que quedaron bajo la épica, con su sprint y sus puntos, y **reportar** los keys + URLs (`https://paloblanco.atlassian.net/browse/DPB-XXX`).

---

## 7. Modo Clockify — registro de tiempo

Solo cuando además de las historias se pida registrar el tiempo trabajado.

### 7.1 Franjas horarias (regla del equipo)

Las tareas se reparten en **horas trabajadas** dentro de dos bloques:

- **08:00 – 13:00** (5 h)
- **14:00 – 17:00** (3 h)
- **13:00 – 14:00 es hora de almuerzo: NUNCA se ocupa.**

Capacidad = **8 h por día**.

**Los bordes no son exactos: sigue el patrón del histórico.** Las 114 entradas de las semanas 36–38 de 2026 no arrancan ni cierran en punto, y una semana con todo a las 08:00/14:00/17:00 exactas desentona con el resto:

- Entrada entre **07:50 y 08:06**, distinta cada día.
- La mañana cierra a las **13:00**; el regreso es entre **14:01 y 14:04**.
- Salida entre **17:00 y 17:26**; el día suma entre **7 h 51 m y 8 h 22 m**, no 8 h clavadas.
- Las entradas van **seguidas, sin huecos** entre una y otra (semana 38), con minutos redondos (sin segundos).
- Una tarea que no cabe antes del almuerzo o del cierre se **parte en dos entradas** con la misma descripción y tarea. Evita fragmentos de menos de ~8 min: la tarea vecina los absorbe.

Antes de proponer horarios, **lee las 2–3 semanas previas** del usuario y confirma que el patrón sigue vigente; si cambió, manda el histórico sobre esta lista.

**Solo de lunes a viernes.** Nunca registrar en sábado ni domingo, aunque el trabajo se haya hecho o el rango del sprint los incluya. Si las horas no caben en los días hábiles disponibles, **dilo** en vez de desbordar al fin de semana.

**No chocar con lo ya registrado.** Antes de escribir, lee las entradas existentes de los días destino y acomoda las nuevas **solo en las franjas libres**. Si un span ya está ocupado, corre la tarea a la siguiente franja libre — nunca solapes dos entradas ni escribas encima de una existente.

### 7.2 Nunca inventar horas

Si el usuario no dio los tiempos, **pídelos**: los bloques exactos, o el total y los días sobre los que repartir. Un registro de tiempo es dato de facturación y de reporte — no es un campo que se pueda rellenar a ojo. Vale lo mismo para el encabezado de horas que llevan las descripciones de las historias del equipo (`Semana N · <día> · HH:MM–HH:MM · X h`).

**Si el usuario pide repartir un sprint completo sobre la semana** (sin dar tiempos por tarea), la escala del §1.5 no sirve para medir horas: un sprint real suma cientos de puntos y no cabe en 40 h. Propón —y confirma antes de usarlo— repartir las horas libres **en proporción a los puntos**, en **orden ascendente de key**:

- **El orden es el del key, no el del backlog.** El histórico avanza por número de key a lo largo de la semana (la semana 45 de 2026 va de `DPB-4005` el lunes a las 08:19 a `DPB-4226` el jueves a las 17:08, sin un solo salto hacia atrás), y el Rank del sprint no sigue los keys (en la semana 46 no coincidía). Ordena por key aunque el JQL traiga `ORDER BY Rank`.
- Las tareas **sin puntos en Jira** se ponderan primero con el §1.5 y se muestran en la preview como ponderadas por ti. Una vez aprobados, **esos puntos se suben también a Jira** para que el backlog y Clockify cuadren: el reparto de horas sale de ellos. Solo aplica a `Historia` (`customfield_10034`): los `Error` no se pueden ponderar en el tablero (§6.3); en Clockify cuentan con su ponderación, pero en Jira quedan sin puntos.
- Una tarea que **ya tiene entrada** en la semana se respeta y no recibe otra.
- **Las HU de la semana N viven en el sprint «SEMANA N - AAAA»** del proyecto DPB. Búscalo con `sprint in openSprints() OR sprint in closedSprints()` (la semana pasada ya puede estar cerrada) y luego filtra por su id con `assignee = currentUser()`. La **épica** que aparezca asignada en el sprint no lleva horas. Pide solo los campos que usas (`summary`, `issuetype`, `customfield_10034`, `parent`): con un sprint completo la respuesta pasa del límite de tokens, se guarda en un archivo y hay que extraerla con `jq`/`node`.
- **Días libres** (vacaciones, feriado): la capacidad baja a esos días (4 días ≈ 32 h) y el reparto se hace solo sobre ellos. **No partas una historia entre dos días:** mueve la salida (dentro de 17:00–17:26) o la entrada del día siguiente (07:50–08:06) para que cierre en el mismo día.
- **Una actividad que no es una HU** (una capacitación que dio el usuario, una reunión larga) y que pide registrar con su horario: propón crear una `Historia` en Jira para ella —pregunta bajo qué épica—, con sus puntos, en el sprint de la semana y en el estado que corresponda, más su tarea en Clockify. Así la entrada lleva `[KEY]: …`, tarea y etiqueta como todas, y el sprint refleja el trabajo. Va como **bloque fijo** en el horario que dio el usuario; sus puntos no entran en el reparto, que se hace con el resto de la capacidad.

### 7.3 Formato de la entrada

- **Descripción**: `[DPB-1234]: COMO <rol> QUIERO <objetivo> PARA <beneficio>` — **la historia completa**, la misma frase que el título del issue en Jira, **sin punto final** (ninguna de las 114 entradas de las semanas 36–38 lo lleva). No un título corto resumido: aunque haya entradas viejas con títulos cortos, la convención es la historia entera. Para un `Error`, que no es narrativo, va su título de Jira tal cual.
- **Etiquetas**: **una sola**, la del **tipo de incidencia en Jira**: `Historia` para historias y `Error` para errores (ambas existen en el workspace; `Error` confirmado por el usuario el 28/09/2026). Verificado contra las semanas 36–38 de 2026: todas las historias llevan exactamente `['Historia']`, ninguna lleva tema ni `pts-N`. No agregues etiquetas que el histórico no usa.
- **Tarea**: cada entrada va ligada a una **tarea del proyecto cuyo nombre es el key de Jira** (`DPB-2528`). No basta con el proyecto: el histórico tiene `taskId` en el 100% de las entradas. Si la tarea no existe, **créala antes** (§7.4).
- **Proyecto**: **pregunta cuál**, no elijas por default. En las semanas 36 y 37 fue `Desarrollo - Palo blanco` (`6a316bb96829c53fd93088a3`) en el 100% de las entradas.
- **Facturable**: `billable: false` — así está todo el histórico.

**`pts-N` es etiqueta de CLOCKIFY, no label de Jira**, y hoy no se usa. Si el usuario pide ponderación en Clockify, las etiquetas `pts-1/2/3/5/8` existen en el workspace (no hay `pts-13`).

**Las etiquetas ya existen: no crees ninguna.** Lista las del workspace y elige de ahí. Si ninguna encaja, **pregunta** antes de crear una. Las **tareas** sí se crean, porque son una por historia.

### 7.4 API (verificado)

`https://api.clockify.me/api/v1`, header **`x-api-key`** (la API key sale de Clockify → *Profile settings* → *API*).

> **`X-Auth-Token` ya no sirve**: devuelve `401 {"message":"Token is not valid","code":4017}`. Verificado el 21/09/2026.

> **Límite del plan Free: 30 requests por hora para TODO el workspace**, compartidos con el equipo (`429 "limit of 30 requests per hour"`). No hay creación masiva de entradas ni de tareas: una semana típica (~70 entradas + ~65 tareas nuevas) son ~140 requests, unas **5 horas** que además dejan sin cuota al resto del equipo. Presupuesta las llamadas antes de empezar; si no alcanzan, registra por la interfaz web (§7.6).

- Quién soy: `GET /user` → devuelve `id` (usuario) y `activeWorkspace`
- Leer: `GET /workspaces/{ws}/user/{usr}/time-entries?start=&end=&page-size=200&hydrated=true`
  (`hydrated=true` es lo que trae `project` y `task` con su nombre; sin él solo vienen los ids)
- Crear: `POST /workspaces/{ws}/time-entries` con `{start, end, description, projectId, taskId, tagIds, billable}`
- Actualizar: `PUT /workspaces/{ws}/time-entries/{id}` — **manda el cuerpo completo**, no solo los campos que cambian
- Etiquetas: `GET /workspaces/{ws}/tags?page-size=200&archived=false`
- Tareas del proyecto: `GET /workspaces/{ws}/projects/{pj}/tasks?page-size=200&page=N`
  **Pagina hasta agotar** antes de dar una tarea por inexistente: el proyecto de desarrollo ya pasa de 1 350 tareas.
- Crear tarea: `POST /workspaces/{ws}/projects/{pj}/tasks` con `{"name": "DPB-1234", "status": "ACTIVE"}`

**Los tiempos van en UTC.** Guatemala es UTC−6 sin horario de verano: hora local + 6 h. O sea 08:00 local = `14:00Z`, 13:00 = `19:00Z`, 14:00 = `20:00Z`, 17:00 = `23:00Z`.

> **Ojo con sumar las 6 h dos veces.** En Windows PowerShell 5.1, `ConvertFrom-Json` convierte las fechas que guardó `ConvertTo-Json` (`"\/Date(ms)\/"`) a `DateTime` **ya en UTC**; si además les sumas 6 h, todo queda seis horas corrido. Antes de escribir, imprime 2–3 entradas convertidas y confirma a ojo que 08:00 local salió como `14:00Z`. Y manda el cuerpo como bytes UTF-8 (`[Text.Encoding]::UTF8.GetBytes(...)`) o los acentos llegan rotos. También en 5.1: `@(Invoke-RestMethod ...)` sobre un arreglo JSON cuenta 1 elemento; enumera con `foreach` para paginar bien.

**Verifica leyendo de vuelta**, y comprueba el solape cruzando cada entrada contra todas las demás — no confíes en que el plan estaba bien.

### 7.5 Preview antes de escribir

Igual que con Jira (§6.1): muestra las entradas (día, franja, duración, descripción, proyecto, etiquetas) y espera el ok. Solo después escribe.

### 7.6 Registro por la interfaz web (Chrome MCP)

Cuando la API no alcanza (§7.4), el usuario prefiere registrar **por la interfaz de `app.clockify.me` con Claude in Chrome**. Las reglas de §7.1–7.5 no cambian: patrón del histórico, sin solapes, preview aprobada antes de escribir. Verificado al cargar las semanas 44 (71 entradas, 65 tareas), 45 (51 entradas, 47 tareas), 46 (101 entradas, 95 tareas), 50 (96 entradas, 94 tareas) y 52 de 2026 (56 entradas, 56 tareas).

#### Método recomendado: la cola en la página

Un script instalado en el Rastreador llena la barra, verifica cada campo, pulsa Añadir y confirma la fila, entrada por entrada. No necesita subagentes ni un lote por entrada: en la semana 52 cargó 56 entradas a **~45 s cada una, sin duplicados**. Maneja la misma interfaz que usaría una persona; no toca tokens ni la API interna.

1. **Plan → cola.** Guarda el plan aprobado como JSON y pásalo por `scripts/clockify-cola.mjs` (el formato está en su cabecera). Rechaza solapes, almuerzo, fines de semana y etiquetas ajenas, y escribe un `cola-<fecha>.txt` por día con su hash.
2. **Crea antes todas las tareas** que falten (ver «Tareas primero», abajo).
3. **Instala.** Con el Rastreador abierto, pega `scripts/clockify-rastreador.js` entero en `javascript_tool`. Si el proyecto no es «Desarrollo - Palo blanco», cambia la constante `PROYECTO`.
4. **Carga** cada día con ``await cola.cargar(`…`, '<hash>')``. Si el texto no se copió idéntico, lanza error.
5. **Simula primero:** `cola.simular()` llena y verifica la primera entrada pendiente **sin pulsar Añadir**. Míralo en una captura. Clockify cambia su interfaz: si un selector ya no sirve, falla aquí y no a media carga.
6. **Corre:** `cola.correr()`. Primero lee todas las páginas y salta lo ya registrado, así que se puede relanzar sin duplicar. Ante cualquier diferencia se detiene con `ERROR …`.
7. **Mantén viva la pestaña.** Chrome frena los temporizadores de una pestaña que nadie consulta: una entrada pasó de 45 s a más de 7 min. Consulta seguido con `await cola.esperar()` (~38 s por llamada), 3 por `browser_batch` y varios lotes en el mismo turno. Con 4 o más el lote puede responder «did not respond in time»: es solo la consulta, la cola sigue. Un temporizador en un Web Worker no lo resuelve, porque los de Clockify también se frenan.
8. **Verifica:** `await cola.verificar()` compara horario, tarea y etiqueta de cada fila contra la cola. Coteja además los totales por día con los que imprimió el paso 1.

Pide al usuario que no toque ni recargue la pestaña: **recargar borra la cola** (se reinstala desde el paso 3 y retoma donde iba). Para detenerla, `cola.parar()`.

La extensión oculta las salidas que parecen cookies o query strings (basta un `n=5`) y corta las cadenas de más de 1 000 caracteres: devuelve arreglos de textos cortos, sin `=`.

**Qué falta probar:** el script es la versión ordenada del que cargó la semana 52. En la página real se probaron `cargar`, `simular` y `verificar` (varias páginas e historias partidas incluidas), pero todavía no ha guardado una entrada. La primera vez, revisa a ojo la primera entrada guardada y la segunda mitad de la primera historia **partida en el almuerzo**; cuando funcione, propón quitar esta nota.

#### Gotchas de la interfaz

Valen para cualquier método; la cola ya los resuelve, salvo la creación de tareas.


- **No ofrezcas un script que reutilice la sesión del navegador** (capturar los headers o el token de la página y llamar a la API interna de Clockify desde JS). El clasificador de permisos de Claude Code lo bloquea como acceso no autorizado (semana 46). Las opciones reales son la API con la key del usuario (§7.4) o esta interfaz.
- **Tareas primero.** Se crean en *Proyectos → proyecto → Tareas*: campo «Añadir tarea» + Enter, una por key. Caben ~12–16 por `browser_batch` (enfocar por JS → teclear → Enter → esperar 1,5 s), con un paso JS que **lanza error si el campo no quedó vacío** tras el Enter anterior, para que el lote se detenga en vez de pegar dos keys. En la semana 46 fueron 95 tareas en 6 tandas. La tarea recién creada queda **primera en la lista**: si el paso JS espera a ver ahí el key anterior antes de enfocar el campo, confirma cada una y caben ~19 por lote (semana 52). Para saber cuáles existen usa «Buscar por nombre»: hay que **teclear** (fijar `value` por JS no filtra) y los nombres se leen de `input.value`, no del texto. La lista muestra máximo 50 ordenadas por nombre, así que busca prefijos estrechos (`DPB-400`, `DPB-404`…). Los huecos de numeración suelen ser tareas de compañeros, no las tuyas.
- **El selector de proyecto del Rastreador NO busca tareas** (ni por nombre ni con `@`). Teclea el proyecto («Desarrollo - Palo») en el buscador del desplegable: el grupo queda **colapsado en «1 Proyecto»** (semana 50). **Expande primero ese grupo y luego haz clic en «N Tareas»;** solo entonces aparece la lista (`section.ng-scroll-viewport`), que carga de 50 en 50 y ya pasa de 3 600 tareas. El buscador solo filtra con eventos de teclado: si fijas el valor por JS, dispara también `keydown`/`keypress`/`keyup`. **No la recorras a mano:** un `javascript_tool` que repite `vp.scrollTop = vp.scrollHeight` + espera de ~450 ms hasta que exista una hoja con el texto exacto del key, y luego `el.click()` por JS. Llegar a `DPB-42xx` tomaba 35–48 cargas (~20 s); a `DPB-43xx`/`44xx` ya son ~80 (~40 s), al filo del tope de ~45 s por llamada de `javascript_tool`. **Corta cada llamada a ~35 s y vuelve a llamarla:** sigue desde donde quedó la lista mientras el selector siga abierto, y cada pasada **comprueba antes de bajar si el grupo o «N Tareas» están colapsados y los expande** (`DPB-55xx` salió en 1–2 pasadas de ~33 s en la semana 50). No encadenes varias búsquedas en una sola llamada.
- **La carga se atasca** (en la semana 46, cerca de las 1 100 tareas): la altura deja de crecer aunque sigas bajando. Si no crece en 3 cargas seguidas, **sube el scroll ~400 px y vuelve a bajar**; eso la destraba sin recargar. Si sigue igual unos 15 s, **cierra el selector y vuelve a abrirlo** (semana 52). Recargar el Rastreador queda como último recurso.
- **Abre los controles por JS, no por coordenadas:** el viewport en píxeles CSS no coincide con el marco de la captura. Si aun así necesitas `computer`, convierte: el marco mide como máximo 1 568 px de ancho, así que `escala = Math.min(1, 1568 / innerWidth)` (0,8167 con una ventana de 1 920 px; 1 con una de 1 536) y multiplica por ella el centro del `getBoundingClientRect`. **Recalcula la escala en cada llamada**, porque la ventana cambió de tamaño a mitad de la semana 46. Antes de cada clic, confirma con `document.elementFromPoint(x / escala, y / escala)` que en ese punto está el elemento esperado; si no, no hagas clic. Proyecto: clic en `.recorder-project-wrapper .cl-dropdown-toggle a` (clicar el wrapper no abre nada). Etiqueta: el `div` padre de `img.tag-icon`, teclear «Historia» y `.click()` sobre su `.cl-custom-control-label`. **Nunca pulses Enter en la búsqueda de etiquetas:** crearía una etiqueta nueva. Guardar: hay dos `button.cl-btn-primary` «Añadir» (escritorio y móvil); usa el visible (`offsetParent !== null`).
- Tras AÑADIR la barra **conserva la fecha** y pone como inicio el fin de la entrada anterior. Ayuda, pero fija las horas siempre de forma explícita.
- **La trampa del «+1».** Si el inicio queda después del fin, Clockify pasa el fin al día siguiente y desde ahí ignora lo que se teclea: las horas quedan invertidas y la duración en ~23 h. Ocurre con cualquier entrada posterior a la hora real del día en que registras. **Orden que funciona:** fecha → inicio `00:01` → fin real → inicio real. Cambiar el inicio no mueve el fin.
- **Enfoca los campos por JS, no por coordenadas.** Usa `input.focus(); input.select()` y espera ~200 ms antes de teclear: la barra se corre cuando aparece la etiqueta o el «+1». Los inputs de la barra van en este orden: descripción, inicio, fin, fecha (se puede escribir `dd/mm/aaaa`) y duración. El campo enfocado muestra la hora sin `:` («1300»), así que compara solo los dígitos.
- **Verifica antes y después de cada AÑADIR.** Antes: descripción, tarea, etiqueta, fecha, horas y duración. Después: que la fila exista. **Puede tardar hasta ~6 s en aparecer** (semana 46): vuelve a consultar durante ~10 s antes de darla por fallida, y nunca repitas el Añadir sin esa comprobación, porque así se duplica una entrada. A veces se guarda y **no aparece hasta refrescar** (el total del día sí la cuenta): ve a *Calendario* y vuelve al *Rastreador* por el menú, que pide la lista de nuevo sin recargar la página. Y antes de llenar, **navega al Rastreador (o recárgalo) y solo entonces** comprueba que la entrada no esté ya en ese día, leyendo la página donde está ese día: sin recargar, una entrada recién guardada puede no estar en la lista, y el reintento la duplicaría.
- **Agrupación.** Dos entradas del mismo día con la misma descripción (una historia partida en el almuerzo) se muestran como una sola fila «2 [DPB-…]: …» que abarca ambas: muestra el **inicio de la primera mitad** y el fin de la segunda. Por eso la segunda mitad se reconoce por **descripción + hora de fin**, no por su inicio, que no está en la fila.
- **El Rastreador pagina de 50 en 50** (`?page=2&limit=50`), y el día nuevo no aparece hasta recargar. Para la verificación final recorre las páginas y compara día por día contra el plan: filas, total del día y total semanal. Léelo del DOM: cada fila es un `input.cl-input-description`; sube hasta el contenedor con dos `input.cl-input-time-picker` (inicio y fin) y su duración. Una fila agrupada abarca del primer inicio al último fin con la duración sumada, así que compara contra el plan **agrupado por día + key**. No devuelvas `location.href` con query string desde JS: la extensión bloquea la salida entera.
- **«Browser extension is not connected»** puede llegar mientras el lote sigue corriendo dentro de Chrome. No des la entrada por perdida ni la rehagas a mano: cuando vuelva la conexión, **reintenta el mismo archivo**. Su pre-chequeo recarga, inspecciona y responde `YA EXISTE` si la entrada sí se guardó, así que no duplica (tras una desconexión, pasó 2 veces en la semana 50).
#### Alternativa: un lote por entrada con subagentes

Solo si la cola en la página no funciona; gasta muchos más tokens.

- **Genera los lotes con un script; no los escribas a mano.** Un archivo JSON por entrada con el arreglo de acciones de `browser_batch`, en este orden: (1) navegar al Rastreador y pre-chequeo: lanza `no cargó el rastreador` si la barra no aparece (página en blanco), `YA EXISTE` si hay una fila con esa descripción y ese inicio —o ese **fin**, si es la segunda mitad de una historia partida—, y error si la barra no está vacía; (2) descripción; (3) proyecto y tarea; (4) etiqueta; (5) fecha; (6) inicio `00:01` → fin → inicio; (7) un paso JS que compara los cinco inputs, el proyecto/tarea, la etiqueta y la ausencia de «+1», **lanza error si algo no cuadra** y solo entonces pulsa Añadir y comprueba que la barra quedó vacía. Los pasos JS con esperas van como `await (async () => { … })()`: una promesa devuelta sin `await` no se espera y el lote sigue sin su resultado. Prueba el generador con la primera entrada a mano antes de lanzar el resto.
- **Delega la carga** en subagentes en segundo plano de ~16 entradas cada uno, **uno a la vez** porque comparten la pestaña. El subagente solo lee cada archivo y lo pasa **sin modificar** a `browser_batch`. Las reglas de recuperación van en el brief: `YA EXISTE` → saltar; error antes de guardar, página en blanco, lote cortado o extensión desconectada → reintentar **el mismo archivo una** vez (su paso (1) recarga y decide); el paso (7) falla después de Añadir → parar y reportar. Medido en la semana 45: **~340–355 k tokens por agente de 16–17 entradas** y ~20 min; en la semana 50, 96 entradas con 6 subagentes y **0 duplicados**.

---

## 8. Checklist final

**Siempre (entrega por defecto):**
- [ ] Cada título usa `COMO`/`QUIERO`/`PARA` en MAYÚSCULAS.
- [ ] El rol es `Usuario`, salvo enabler/aprobación/gobierno con rol justificado (§1.2).
- [ ] El `PARA` aporta valor y no repite el rol.
- [ ] Título en una sola frase, sin punto final y sin etiquetas técnicas.
- [ ] Terminología de cara al usuario, sin jerga interna.
- [ ] Cada HU tiene su ponderación (`HU-N — X pts`) y hay un `Total`.
- [ ] La épica lleva su prefijo de app (`[APPDISPO]`, `[PRESUPUESTOS]`…).
- [ ] Historias independientes entre sí (INVEST).
- [ ] Se devolvió SOLO el texto del §0 (sin descripciones) salvo que se pidiera lo contrario.
- [ ] NO se creó nada en Jira salvo que el usuario lo pidiera.

**Solo en Modo Jira:**
- [ ] Se entregó preview y hubo aprobación explícita ANTES de crear.
- [ ] `issueTypeName: "Historia"` (no "Story").
- [ ] `parent` apunta a la épica correcta del proyecto DPB.
- [ ] El sprint se consultó con `openSprints()`, no se recordó.
- [ ] Sprint y puntos seteados DESPUÉS, con `editJiraIssue` (§6.3).
- [ ] Verificado con `getJiraIssue` que sprint y puntos quedaron.
- [ ] Descripción con al menos: Contexto, Alcance, Criterios de aceptación (≥ 2).
- [ ] No hay HU duplicada bajo la misma épica (verificar con JQL).
- [ ] Después de crear, reportar key + URL al usuario.

**Solo en Modo Clockify:**
- [ ] Las horas las dio el usuario; no se inventó ninguna.
- [ ] Solo días hábiles, sin tocar 13:00–14:00.
- [ ] Horarios con el patrón del histórico (entrada/regreso/salida variables, sin huecos), no en punto exacto.
- [ ] Reparto en orden ascendente de key, no en el del Rank; una actividad sin HU (capacitación) llevó su `Historia` en Jira y su tarea, como bloque fijo.
- [ ] Se leyeron las entradas existentes y no hay solape.
- [ ] Una etiqueta por entrada según el tipo (`Historia` / `Error`), preexistente.
- [ ] Descripción `[KEY]: <título de Jira>` sin punto final.
- [ ] Si se ponderaron tareas sin puntos, esos puntos se subieron a Jira (`customfield_10034`, solo `Historia`) y se verificaron leyendo de vuelta; los `Error` se reportaron como sin puntos.
- [ ] Cada entrada lleva su `taskId`; las tareas que faltaban se crearon con el key como nombre.
- [ ] Se preguntó el proyecto destino.
- [ ] Preview aprobada antes de escribir, y verificación leyendo de vuelta.
- [ ] Se presupuestaron los requests de la API (30/hora para todo el workspace); si no alcanzaban, se registró por la interfaz web con la cola en la página (§7.6), se simuló antes de correr y se verificó día por día contra el plan.

---

## Referencias

- Tipos de incidencia DPB (`issueTypeName` en español): §5.
- Convención de títulos (`COMO … QUIERO … PARA …`): §1.
