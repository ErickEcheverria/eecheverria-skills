// Se pega entero en javascript_tool, con el Rastreador de app.clockify.me abierto. Instala window.cola.
// Maneja la misma barra que usaría una persona: no toca tokens ni la API interna de Clockify.
//
//   await cola.cargar(texto, hash)      agrega un día; lanza error si el hash no coincide
//   cola.simular()                      llena y verifica la 1.ª entrada pendiente, SIN pulsar Añadir
//   cola.correr()                       registra lo pendiente; se detiene ante cualquier diferencia
//   await cola.esperar()                mantiene viva la pestaña ~38 s y devuelve el avance
//   await cola.verificar()              refresca, recorre las páginas y compara con la cola
//   cola.parar()                        termina la entrada en curso y se detiene
(() => {
  const PROYECTO = 'Desarrollo - Palo blanco';
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const DIA = /(?:lun|mar|mié|jue|vie|sáb|dom)\.?, ([a-z]{3})[a-z]*\.? (\d{1,2})/i;
  const plan = [];
  const log = [];
  let ocupado = false;
  let detener = false;

  const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
  const visibles = (sel) => [...document.querySelectorAll(sel)].filter((x) => x.offsetParent);
  const limpio = (t) => t.replace(/\s+/g, ' ').trim();
  const hora = (v) => v.replace(/\D/g, '').padStart(4, '0');
  const minutos = (h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
  const lista = () => document.querySelector('section.ng-scroll-viewport');
  const proyecto = () => document.querySelector('.recorder-project-wrapper');
  const hoja = (raiz, texto) => [...raiz.querySelectorAll('*')].find((x) => !x.children.length && x.textContent.trim() === texto);

  async function hasta(fn, ms, que) {
    const t = Date.now();
    while (Date.now() - t < ms) {
      const v = fn();
      if (v) return v;
      await dormir(250);
    }
    throw new Error(`tiempo agotado: ${que}`);
  }

  // ---- Lectura ----

  function barra() {
    const desc = document.querySelector('input.cl-input-timetracker-main');
    const todos = visibles('input').filter((i) => !i.closest('.cl-dropdown-menu'));
    const k = todos.indexOf(desc);
    const [ini, fin, fecha, dur] = todos.slice(k + 1, k + 5);
    let caja = desc;
    while (!(caja.querySelector('.recorder-project-wrapper') && caja.querySelector('input.cl-input-time-picker'))) caja = caja.parentElement;
    return { desc, ini, fin, fecha, dur, texto: limpio(caja.innerText) };
  }

  // Los encabezados no traen año: se toma el más reciente que no quede en el futuro.
  function fechaDe(el) {
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const hoy = new Date();
    for (let p = el; p; p = p.parentElement) {
      const t = p.innerText || '';
      const m = t.match(DIA);
      if (m) {
        const d = new Date(hoy.getFullYear(), MESES.indexOf(m[1].toLowerCase()), Number(m[2]));
        if (d - hoy > 7 * 864e5) d.setFullYear(d.getFullYear() - 1);
        return iso(d);
      }
      if (/^\s*Hoy\b/.test(t)) return iso(hoy);
      if (/^\s*Ayer\b/.test(t)) return iso(new Date(hoy - 864e5));
    }
    return '';
  }

  function filas() {
    return visibles('input.cl-input-description').map((d) => {
      let p = d;
      while (p.querySelectorAll('input.cl-input-time-picker').length < 2) p = p.parentElement;
      const [a, b] = [...p.querySelectorAll('input.cl-input-time-picker')].map((i) => hora(i.value));
      return { desc: d.value, fecha: fechaDe(p), ini: a, fin: b, texto: limpio(p.innerText) };
    });
  }

  // Dos mitades del mismo día se ven como UNA fila: inicio de la primera y fin de la última.
  const mitades = (o) => plan.filter((x) => x.fecha === o.fecha && x.desc === o.desc);
  function existe(o, vistas = filas()) {
    const f = vistas.find((r) => r.desc === o.desc && r.fecha === o.fecha);
    if (!f) return false;
    const [a, b] = [f.ini === hora(o.ini), f.fin === hora(o.fin)];
    if (mitades(o).length > 1) return a || b;
    if (a && b) return true;
    throw new Error(`ya está ese día con otro horario: ${f.ini} a ${f.fin}`);
  }

  // ---- Escritura en la barra ----

  async function poner(input, valor, confirmar) {
    input.focus();
    await dormir(150);
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, valor);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await dormir(100);
    if (confirmar) {
      input.dispatchEvent(new Event('change', { bubbles: true }));
      input.blur();
      input.dispatchEvent(new Event('focusout', { bubbles: true }));
    }
    await dormir(500);
  }

  async function cerrarSelector() {
    for (let i = 0; i < 4 && lista(); i++) {
      document.body.click();
      await dormir(900);
    }
    if (lista()) throw new Error('el selector de proyecto no cierra');
  }

  // El buscador del selector filtra proyectos, no tareas, y solo reacciona a eventos de teclado.
  async function elegirTarea(key) {
    proyecto().querySelector('.cl-dropdown-toggle a').click();
    const q = await hasta(() => visibles('input').find((i) => /^Buscar Proyecto/.test(i.placeholder)), 6000, 'buscador');
    await dormir(500);
    await poner(q, PROYECTO, false);
    for (const t of ['keydown', 'keypress', 'keyup']) q.dispatchEvent(new KeyboardEvent(t, { bubbles: true, key: 'o', code: 'KeyO', keyCode: 79, which: 79 }));
    await dormir(1500);
    const tareas = await hasta(() => {
      const v = lista();
      if (!v || !/\b1 Proyecto\b/.test(limpio(v.innerText))) return null;
      const hojas = [...v.querySelectorAll('*')].filter((x) => !x.children.length && x.offsetParent);
      const n = hojas.filter((x) => /^\d+ Tareas$/.test(x.textContent.trim()));
      if (n.length === 1 && limpio(v.innerText).includes(`${PROYECTO} ${n[0].textContent.trim()}`)) return n[0];
      if (!n.length) hojas.find((x) => x.textContent.trim() === '1 Proyecto')?.click();
      return null;
    }, 10000, 'proyecto');
    tareas.click();
    await hasta(() => lista() && /[A-Z]+-\d+/.test(lista().innerText), 10000, 'tareas');

    // Carga de 50 en 50. Si deja de crecer, subir un poco la destraba; si no, se reabre el selector.
    let alto = 0;
    let crecio = Date.now();
    let empujes = 0;
    for (;;) {
      const v = lista();
      if (!v) throw new Error('tiempo agotado: la lista se cerró');
      const el = hoja(v, key);
      if (el) {
        el.click();
        break;
      }
      if (v.scrollHeight !== alto) {
        alto = v.scrollHeight;
        crecio = Date.now();
        empujes = 0;
      } else if (Date.now() - crecio > 1500 * (empujes + 1)) {
        empujes++;
        v.scrollTop = v.scrollHeight - v.clientHeight - 400 * empujes;
        v.dispatchEvent(new Event('scroll'));
        await dormir(400);
      }
      if (Date.now() - crecio > 15000) throw new Error(`tiempo agotado: la lista no llegó a ${key}`);
      v.scrollTop = v.scrollHeight;
      v.dispatchEvent(new Event('scroll'));
      await dormir(300);
    }
    await hasta(() => limpio(proyecto().innerText) === `${PROYECTO}: ${key}`, 6000, 'tarea en la barra');
  }

  async function elegirEtiqueta(nombre) {
    visibles('img.tag-icon')[0].parentElement.click();
    const el = await hasta(() => visibles('.cl-custom-control-label').find((x) => x.textContent.trim() === nombre), 6000, 'etiqueta');
    await dormir(300);
    el.click();
    await dormir(700);
    document.body.click();
    await dormir(700);
  }

  async function registrar(o, simular) {
    if (existe(o)) return 'YA EXISTE';
    let b = barra();
    if (b.desc.value || /[A-Z]+-\d+|Historia|Error/.test(b.texto)) throw new Error('la barra no está vacía');
    await elegirTarea(o.key);
    await poner(barra().desc, o.desc, false);
    await elegirEtiqueta(o.etiqueta);
    // Este orden evita que Clockify pase el fin al día siguiente («+1»).
    const [y, m, d] = o.fecha.split('-');
    await poner(barra().fecha, `${d}/${m}/${y}`, true);
    await poner(barra().ini, '00:01', true);
    await poner(barra().fin, o.fin, true);
    await poner(barra().ini, o.ini, true);
    await dormir(500);

    b = barra();
    const min = minutos(o.fin) - minutos(o.ini);
    const dur = `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}:00`;
    const mal = [
      b.desc.value !== o.desc && 'descripción',
      hora(b.ini.value) !== hora(o.ini) && `inicio ${b.ini.value}`,
      hora(b.fin.value) !== hora(o.fin) && `fin ${b.fin.value}`,
      b.fecha.value !== `${d}/${m}/${y}` && `fecha ${b.fecha.value}`,
      b.dur.value !== dur && `duración ${b.dur.value}`,
      b.texto !== `${PROYECTO}: ${o.key} ${o.etiqueta} AÑADIR` && `barra «${b.texto}»`,
    ].filter(Boolean);
    if (mal.length) throw new Error(`antes de guardar: ${mal.join(', ')}`);
    if (simular) return 'SIMULADA, sin guardar';

    const boton = visibles('button.cl-btn-primary').filter((x) => /^añadir$/i.test(x.textContent.trim()));
    if (boton.length !== 1) throw new Error(`${boton.length} botones Añadir`);
    boton[0].click();
    try {
      await hasta(() => existe(o), 15000, 'confirmación');
    } catch {
      // A veces se guarda sin mostrarse: se mira de nuevo con la vista fresca. Nunca se reenvía a ciegas.
      await refrescar();
      if (!existe(o)) throw new Error('se pulsó Añadir y no aparece ni al refrescar: revisar a mano');
    }
    await hasta(() => !barra().desc.value && !/[A-Z]+-\d+/.test(barra().texto), 6000, 'barra vacía');
    await dormir(500);
    return 'OK';
  }

  // Ir y volver por el menú pide la lista otra vez sin perder window.cola.
  async function refrescar() {
    const ir = (t) => visibles('a').find((a) => a.textContent.trim().toLowerCase() === t).click();
    ir('calendario');
    await hasta(() => location.pathname === '/calendar', 15000, 'calendario');
    await dormir(3000);
    ir('rastreador');
    await hasta(() => location.pathname === '/tracker' && document.querySelector('input.cl-input-timetracker-main') && filas().length, 30000, 'rastreador');
    await dormir(2500);
  }

  // Filas de todas las páginas, desde la más reciente hasta pasar el primer día de la cola.
  async function leerPaginas() {
    await refrescar();
    const desde = plan.map((o) => o.fecha).sort()[0];
    const vistas = [];
    for (let n = 1; ; n++) {
      const pagina = filas();
      vistas.push(...pagina);
      const siguiente = document.querySelector('pager img[src*="chevron-right"]')?.closest('button');
      if (pagina.some((r) => r.fecha && r.fecha < desde) || !siguiente || siguiente.disabled) {
        if (n > 1) await refrescar();
        return vistas;
      }
      siguiente.click();
      await hasta(() => filas()[0] && filas()[0].desc !== pagina[0].desc, 20000, 'página siguiente');
      await dormir(1500);
    }
  }

  async function recorrer(simular) {
    if (ocupado) return;
    ocupado = true;
    detener = false;
    log.length = 0;
    try {
      // Lo ya registrado puede estar en otra página del Rastreador: se busca en todas antes de escribir.
      const vistas = await leerPaginas();
      for (const o of plan) {
        try {
          o.hecha = existe(o, vistas);
        } catch (e) {
          throw new Error(`${o.key}: ${e.message}`);
        }
      }
      log.push(`${plan.filter((x) => x.hecha).length} ya estaban`);
      for (const o of plan.filter((x) => !x.hecha)) {
        if (detener) {
          log.push('DETENIDA');
          return;
        }
        const t = Date.now();
        let r;
        for (let n = 1; !r; n++) {
          try {
            r = await registrar(o, simular);
          } catch (e) {
            // Solo se reintenta lo que falla al abrir el selector, cuando la barra sigue vacía.
            const reintentable = /^tiempo agotado: (buscador|proyecto|tareas|la lista)/.test(e.message);
            if (!reintentable || n > 8) throw new Error(`${o.key}: ${e.message}`);
            log.push(`${o.key} reintento ${n}`);
            await cerrarSelector();
            await dormir(3000);
          }
        }
        log.push(`${o.key} ${r} (${Math.round((Date.now() - t) / 1000)} s)`);
        if (simular && r !== 'YA EXISTE') return;
        o.hecha = true;
      }
      log.push('FIN');
    } catch (e) {
      log.push(`ERROR ${e.message}`);
    } finally {
      ocupado = false;
    }
  }

  window.cola = {
    plan,
    log,
    refrescar,
    async cargar(texto, esperado) {
      const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto)));
      const hash = [...bytes].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
      if (hash !== esperado) throw new Error(`el texto no es el del plan: hash ${hash}`);
      for (const l of texto.split('\n')) {
        const [fecha, ini, fin, key, etiqueta, ...t] = l.split('|');
        const o = { fecha, ini, fin, key, etiqueta, desc: `[${key}]: ${t.join('|')}`, hecha: false };
        if (!plan.some((x) => x.fecha === fecha && x.ini === ini)) plan.push(o);
      }
      return `${plan.length} en cola`;
    },
    correr: () => void recorrer(false),
    simular: () => void recorrer(true),
    parar: () => void (detener = true),
    async esperar(ms = 38000) {
      const t = Date.now();
      while (ocupado && Date.now() - t < ms) await dormir(500);
      return [`${plan.filter((x) => x.hecha).length} de ${plan.length}`, ocupado ? 'en curso' : 'quieta', ...log.slice(-4)];
    },
    async verificar() {
      if (ocupado) throw new Error('la cola sigue en curso');
      const vistas = await leerPaginas();
      const dias = [...new Set(plan.map((o) => o.fecha))];
      return dias.map((f) => {
        const enWeb = vistas.filter((r) => r.fecha === f);
        const grupos = [...new Set(plan.filter((o) => o.fecha === f).map((o) => o.desc))];
        const malas = grupos.filter((desc) => {
          const p = plan.filter((o) => o.fecha === f && o.desc === desc);
          const r = enWeb.filter((x) => x.desc === desc);
          return !(r.length === 1 && r[0].ini === hora(p[0].ini) && r[0].fin === hora(p[p.length - 1].fin)
            && r[0].texto.endsWith(`${PROYECTO}: ${p[0].key} ${p[0].etiqueta}`));
        });
        const ajenas = enWeb.filter((r) => !grupos.includes(r.desc)).length;
        return `${f}: ${grupos.length - malas.length} de ${grupos.length} filas bien`
          + (malas.length ? `; mal: ${malas.map((x) => x.slice(1, x.indexOf(']'))).join(' ')}` : '')
          + (ajenas ? `; ${ajenas} fuera del plan` : '');
      });
    },
  };
  return 'cola instalada';
})();
