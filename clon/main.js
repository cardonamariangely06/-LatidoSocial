"use strict";

/* ===== DATOS Y UTILIDADES (todas las pantallas) ===== */
/* Datos de ejemplo + utilidades compartidas de Latido Social (JS puro, sin librerías). */

const STORAGE_KEY = "latido_donaciones";

const ICONOS = {
    salud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21C5 15.500 3 12 3 8.800 3 6.200 5 4.500 7.300 4.500c1.800 0 3.600 1 4.700 2.800 1.100-1.800 2.900-2.800 4.700-2.800C19 4.500 21 6.200 21 8.800 21 12 19 15.500 12 21Z"/></svg>',
    educacion: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.500C4 5 4.500 4.500 5 4.500H11V19.500H5C4.500 19.500 4 19 4 18.500Z"/><path d="M20 5.500C20 5 19.500 4.500 19 4.500H13V19.500H19C19.500 19.500 20 19 20 18.500Z"/></svg>',
    animales: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="6.500" cy="10" r="2.200"/><circle cx="17.500" cy="10" r="2.200"/><circle cx="10" cy="5.800" r="2.200"/><circle cx="14" cy="5.800" r="2.200"/><path d="M12 11c-3 0-5.500 3-5.500 5.500 0 1.700 1.300 2.700 2.800 2.700 1 0 1.700-.5 2.700-.5s1.700.5 2.700.5c1.500 0 2.800-1 2.800-2.700C17.500 14 15 11 12 11Z"/></svg>',
    comunidad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.200"/><path d="M3 19c0-3.300 2.700-5.500 6-5.500s6 2.200 6 5.500"/><path d="M16 14c2.800 0 5 1.700 5 4.500"/></svg>',
    emergencia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1 4 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .2 1.500 1 2.200 2 2.500C11 9 11 6 12 3Z"/></svg>'
};

const CATEGORIAS = {
    salud: "Salud", educacion: "Educación", animales: "Animales",
    comunidad: "Comunidad", emergencia: "Emergencias"
};

const CAMPANAS = [
    {
        id: "cirugia-valentina", categoria: "salud", titulo: "Cirugía de corazón para Valentina", organizador: "Familia Rojas", ciudad: "Caracas",
        meta: 12000, recaudado: 9300, donantes: 214, creada: "2026-09-02",
        resumen: "Valentina tiene 6 años y necesita una cirugía cardíaca urgente.",
        historia: ["Valentina nació con una cardiopatía congénita. Los médicos indicaron que la cirugía no puede esperar más de dos meses.",
            "Lo recaudado cubre la operación, los exámenes previos y el seguimiento durante el primer año."]
    },
    {
        id: "biblioteca-barrio", categoria: "educacion", titulo: "Una biblioteca para el barrio El Progreso", organizador: "Colectivo Letras Vivas", ciudad: "Valencia",
        meta: 4000, recaudado: 3700, donantes: 96, creada: "2026-08-14",
        resumen: "Convertimos un galpón en un espacio de lectura para 300 niños.",
        historia: ["Llevamos dos años prestando libros desde una mesa. Con tu ayuda tendremos estantes, luz y un lugar seguro.",
            "Cada dólar se destina a mobiliario, libros nuevos y un taller de lectura semanal."]
    },
    {
        id: "refugio-patitas", categoria: "animales", titulo: "Refugio Patitas: alimento para 120 rescatados", organizador: "Ana Medina", ciudad: "Barquisimeto",
        meta: 3000, recaudado: 1050, donantes: 41, creada: "2026-10-05",
        resumen: "Perros y gatos rescatados necesitan comida y vacunas este mes.",
        historia: ["Rescatamos animales de la calle y les damos un hogar temporal hasta que sean adoptados.",
            "El alimento se nos acaba en tres semanas. Ayúdanos a mantenerlos sanos y vacunados."]
    },
    {
        id: "techo-inundacion", categoria: "emergencia", titulo: "Reconstruir 12 techos tras las lluvias", organizador: "Junta Comunal Los Pinos", ciudad: "Mérida",
        meta: 8000, recaudado: 2400, donantes: 73, creada: "2026-11-10",
        resumen: "Las lluvias dañaron doce viviendas. Queremos reparar los techos antes de diciembre.",
        historia: ["Doce familias quedaron expuestas a la humedad y al frío tras las lluvias de octubre.",
            "Compraremos láminas, vigas y pagaremos mano de obra local para reparar cada vivienda."]
    },
    {
        id: "cancha-comunitaria", categoria: "comunidad", titulo: "Rehabilitar la cancha comunitaria", organizador: "Club Jóvenes en Acción", ciudad: "Maracaibo",
        meta: 5000, recaudado: 4600, donantes: 130, creada: "2026-07-21",
        resumen: "Un espacio seguro para que 200 jóvenes practiquen deporte.",
        historia: ["La cancha lleva años abandonada. Queremos pintarla, instalar iluminación y cambiar los aros.",
            "Faltan pocos dólares para llegar a la meta y empezar la obra."]
    },
    {
        id: "becas-ingenieria", categoria: "educacion", titulo: "Becas de transporte para estudiantes de ingeniería", organizador: "Red de Egresados", ciudad: "Mérida",
        meta: 6000, recaudado: 1800, donantes: 58, creada: "2026-10-28",
        resumen: "Ayudamos a 30 estudiantes a llegar a clases cada semana.",
        historia: ["Muchos estudiantes faltan a clases por no poder pagar el transporte.",
            "Cada beca cubre el pasaje de un semestre completo."]
    },
    {
        id: "quirofano-rural", categoria: "salud", titulo: "Equipar el ambulatorio rural de La Vega", organizador: "Dra. Lucía Paredes", ciudad: "Trujillo",
        meta: 15000, recaudado: 6750, donantes: 188, creada: "2026-08-30",
        resumen: "Camillas, un autoclave y un refrigerador para vacunas.",
        historia: ["El ambulatorio atiende a 2.000 personas y no tiene cadena de frío para vacunas.",
            "Con este equipamiento podremos atender partos y emergencias menores sin trasladar al paciente."]
    },
    {
        id: "gatos-esterilizar", categoria: "animales", titulo: "Jornada de esterilización gratuita", organizador: "Huellas Urbanas", ciudad: "Caracas",
        meta: 2500, recaudado: 2450, donantes: 77, creada: "2026-06-18",
        resumen: "Casi llegamos: faltan unos pocos dólares para 100 esterilizaciones.",
        historia: ["Esterilizar es la forma más efectiva de reducir el abandono.",
            "La jornada incluye cirugía, analgésicos y control posoperatorio."]
    }
];

/* ---------- Utilidades ---------- */
const fmtUSD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const fmtUSD2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
const fmtFecha = new Intl.DateTimeFormat("es", { day: "numeric", month: "short", year: "numeric" });

function esc(texto) {
    const d = document.createElement("div");
    d.textContent = String(texto ?? "");
    return d.innerHTML;
}

function leerDonaciones() {
    try {
        const lista = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return Array.isArray(lista) ? lista : [];
    } catch (_) { return []; }
}

function guardarDonacion(donacion) {
    const lista = leerDonaciones();
    lista.push(donacion);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lista)); return true; }
    catch (_) { return false; }
}

const CAMPANAS_KEY = "latido_campanas";

function leerCampanasPropias() {
    try {
        const lista = JSON.parse(localStorage.getItem(CAMPANAS_KEY) || "[]");
        return Array.isArray(lista) ? lista : [];
    } catch (_) { return []; }
}

function guardarCampana(campana) {
    const lista = leerCampanasPropias();
    lista.push(campana);
    try { localStorage.setItem(CAMPANAS_KEY, JSON.stringify(lista)); return true; }
    catch (_) { return false; }
}

/* Devuelve las campañas con lo recaudado ya sumando las donaciones hechas en este navegador. */
function obtenerCampanas() {
    const extra = leerDonaciones();
    return [...CAMPANAS, ...leerCampanasPropias()].map((c) => {
        const propias = extra.filter((d) => d.campanaId === c.id);
        const recaudado = c.recaudado + propias.reduce((s, d) => s + d.monto, 0);
        return {
            ...c, recaudado, donantes: c.donantes + propias.length,
            avance: Math.min(recaudado / c.meta, 1), avanceReal: recaudado / c.meta
        };
    });
}

function obtenerCampana(id) {
    return obtenerCampanas().find((c) => c.id === id) || null;
}

function miniatura(c) {
    return `<div class="thumb ${c.categoria}">${ICONOS[c.categoria]}</div>`;
}

function barra(c, grande) {
    const pct = Math.round(c.avance * 100);
    return `<div class="progress${grande ? " big" : ""}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Avance de la campaña"><div style="width:${pct}%"></div></div>`;
}

/* Menú móvil (todas las páginas) */
document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("menu-btn");
    const nav = document.getElementById("nav");
    if (!btn || !nav) return;
    btn.addEventListener("click", () => {
        const abierto = nav.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(abierto));
    });
});

/* ===== PANTALLA: INICIO ===== */
function iniciarInicio() {
    const $lista = document.getElementById("lista");
    const $buscar = document.getElementById("buscar");
    const $categoria = document.getElementById("categoria");
    const $orden = document.getElementById("orden");
    const $conteo = document.getElementById("conteo");

    $categoria.innerHTML = '<option value="">Todas</option>' +
        Object.entries(CATEGORIAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");

    function quitarTildes(s) {
        return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    }

    function tarjeta(c) {
        const pct = Math.round(c.avance * 100);
        return `<article class="card">
      <a class="card-link" href="campana.html?id=${encodeURIComponent(c.id)}">
        ${miniatura(c)}
        <div class="card-body">
          <span class="tag">${esc(CATEGORIAS[c.categoria])} · ${esc(c.ciudad)}</span>
          <h3>${esc(c.titulo)}</h3>
          <p>${esc(c.resumen)}</p>
          ${barra(c)}
          <div class="meta"><span><strong>${fmtUSD.format(c.recaudado)}</strong> de ${fmtUSD.format(c.meta)}</span><strong>${pct}%</strong></div>
        </div>
      </a>
    </article>`;
    }

    function ordenar(lista, criterio) {
        const copia = [...lista];
        if (criterio === "avance-desc") copia.sort((a, b) => b.avanceReal - a.avanceReal);
        else if (criterio === "avance-asc") copia.sort((a, b) => a.avanceReal - b.avanceReal);
        else copia.sort((a, b) => b.creada.localeCompare(a.creada));
        return copia;
    }

    function pintar() {
        const q = quitarTildes($buscar.value.trim());
        const cat = $categoria.value;
        let lista = obtenerCampanas().filter((c) =>
            (!cat || c.categoria === cat) &&
            (!q || quitarTildes(`${c.titulo} ${c.resumen} ${c.ciudad} ${CATEGORIAS[c.categoria]}`).includes(q)));
        lista = ordenar(lista, $orden.value);
        $lista.innerHTML = lista.length ? lista.map(tarjeta).join("")
            : '<p class="empty">No encontramos campañas con esos filtros. Prueba con otra búsqueda.</p>';
        $conteo.textContent = `${lista.length} ${lista.length === 1 ? "campaña" : "campañas"}`;
    }

    function pintarCifras() {
        const todas = obtenerCampanas();
        document.getElementById("stat-campanas").textContent = todas.length;
        document.getElementById("stat-total").textContent = fmtUSD.format(todas.reduce((s, c) => s + c.recaudado, 0));
        document.getElementById("stat-donantes").textContent = todas.reduce((s, c) => s + c.donantes, 0).toLocaleString("es");
    }

    [$buscar, $categoria, $orden].forEach((el) => el.addEventListener("input", pintar));
    pintarCifras();
    pintar();
}

/* ===== PANTALLA: CAMPAÑA ===== */
function iniciarCampana() {
    const id = new URLSearchParams(location.search).get("id");
    const campana = obtenerCampana(id);
    const $vista = document.getElementById("vista");

    function donantesRecientes(c) {
        const propias = leerDonaciones().filter((d) => d.campanaId === c.id).reverse();
        const base = [
            { nombre: "María G.", monto: 50, mensaje: "¡Mucho ánimo, ustedes pueden!", fecha: "2026-11-24" },
            { nombre: "Anónimo", monto: 20, mensaje: "", fecha: "2026-11-22" },
            { nombre: "Carlos P.", monto: 100, mensaje: "Un abrazo desde Valencia.", fecha: "2026-11-20" }
        ];
        return [...propias.map((d) => ({
            nombre: d.anonimo ? "Anónimo" : d.nombre, monto: d.monto, mensaje: d.mensaje, fecha: d.fecha.slice(0, 10)
        })), ...base].slice(0, 6);
    }

    function pintarDonantes(lista) {
        return lista.map((d) => {
            const inicial = d.nombre === "Anónimo" ? "♥" : d.nombre.trim().charAt(0).toUpperCase();
            return `<li>
        <span class="avatar" aria-hidden="true">${esc(inicial)}</span>
        <div>
          <strong>${esc(d.nombre)}</strong> · ${fmtUSD.format(d.monto)}
          <div class="hint">${esc(fmtFecha.format(new Date(d.fecha + "T12:00:00")))}</div>
          ${d.mensaje ? `<p class="msg">“${esc(d.mensaje)}”</p>` : ""}
        </div>
      </li>`;
        }).join("");
    }

    if (!campana) {
        document.title = "Campaña no encontrada — Latido Social";
        document.getElementById("bc-titulo").textContent = "No encontrada";
        $vista.innerHTML = `<div class="panel empty"><h1>No encontramos esa campaña</h1>
      <p>Puede que el enlace esté incompleto.</p><a class="btn" href="index.html">Ver todas las campañas</a></div>`;
    } else {
        const c = campana;
        const pct = Math.round(c.avance * 100);
        const falta = Math.max(c.meta - c.recaudado, 0);
        document.title = `${c.titulo} — Latido Social`;
        document.getElementById("bc-titulo").textContent = c.titulo;

        const panel = `
      <div class="panel">
        <div class="raised">${fmtUSD.format(c.recaudado)} <small>de ${fmtUSD.format(c.meta)}</small></div>
        ${barra(c, true)}
        <p class="hint"><strong>${pct}%</strong> completado · ${c.donantes.toLocaleString("es")} donantes${falta ? ` · faltan ${fmtUSD.format(falta)}` : " · ¡meta alcanzada!"}</p>
        <div class="actions">
          <button class="btn btn-lg btn-block js-donar" type="button">Donar ahora</button>
          <button class="btn btn-outline btn-block" id="compartir" type="button">Compartir</button>
        </div>
        <p id="estado-compartir" class="hint" role="status" aria-live="polite"></p>
      </div>`;

        $vista.innerHTML = `
      <div class="campaign-layout">
        <article class="campaign-main">
          ${miniatura(c)}
          <p class="tag" style="margin-top:16px">${esc(CATEGORIAS[c.categoria])} · ${esc(c.ciudad)}</p>
          <h1>${esc(c.titulo)}</h1>
          <p class="organizer">Organizada por <strong>${esc(c.organizador)}</strong> · Creada el ${esc(fmtFecha.format(new Date(c.creada + "T12:00:00")))}</p>
          <div class="story">
            <h2>La historia</h2>
            ${c.historia.map((p) => `<p>${esc(p)}</p>`).join("")}
            <h2>Donaciones recientes</h2>
            <ul class="donors">${pintarDonantes(donantesRecientes(c))}</ul>
          </div>
        </article>
        <aside class="campaign-side" aria-label="Resumen de la campaña">${panel}</aside>
      </div>
      <div class="mobile-bar">
        <div class="mini"><strong>${fmtUSD.format(c.recaudado)}</strong>${pct}% de ${fmtUSD.format(c.meta)}</div>
        <button class="btn js-donar" type="button">Donar</button>
      </div>
      <div id="aviso" class="toast" role="status" aria-live="polite" hidden></div>`;

        /* El flujo de pago no se recrea en el Sprint 1 (regla del curso); se implementa con la marca propia en el Sprint 2. */
        document.querySelectorAll(".js-donar").forEach((b) => b.addEventListener("click", () => {
            const aviso = document.getElementById("aviso");
            aviso.textContent = "La donación se implementará en el Sprint 2.";
            aviso.hidden = false;
            setTimeout(() => { aviso.hidden = true; }, 3500);
        }));

        document.getElementById("compartir").addEventListener("click", async () => {
            const estado = document.getElementById("estado-compartir");
            const datos = { title: c.titulo, text: c.resumen, url: location.href };
            try {
                if (navigator.share) { await navigator.share(datos); return; }
                await navigator.clipboard.writeText(location.href);
                estado.textContent = "Enlace copiado.";
            } catch (_) {
                estado.textContent = "Copia el enlace desde la barra de direcciones.";
            }
        });
    }
}

/* ===== PANTALLA: CREAR CAMPAÑA ===== */
function iniciarCrear() {
    const BORRADOR_KEY = "latido_borrador";
    const f = document.getElementById("form");
    const campos = ["titulo", "categoria", "ciudad", "meta", "organizador", "resumen", "historia"];
    const el = (id) => document.getElementById(id);

    el("categoria").innerHTML = '<option value="">Elige una categoría</option>' +
        Object.entries(CATEGORIAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");

    function leerForm() {
        const v = {};
        campos.forEach((c) => { v[c] = el(c).value.trim(); });
        return v;
    }

    function contadores() {
        [["titulo", 80], ["resumen", 120], ["historia", 2000]].forEach(([id, max]) => {
            el("cnt-" + id).textContent = `${el(id).value.length} / ${max}`;
        });
    }

    function vistaPrevia() {
        const v = leerForm();
        const c = {
            id: "previa", categoria: v.categoria || "comunidad", ciudad: v.ciudad || "Tu ciudad",
            titulo: v.titulo || "El título de tu campaña", resumen: v.resumen || "Un resumen corto que invite a donar.",
            meta: Number(v.meta) > 0 ? Number(v.meta) : 1000, recaudado: 0, avance: 0
        };
        el("preview").innerHTML = `<article class="card">${miniatura(c)}<div class="card-body">
      <span class="tag">${esc(CATEGORIAS[c.categoria])} · ${esc(c.ciudad)}</span>
      <h3>${esc(c.titulo)}</h3><p>${esc(c.resumen)}</p>${barra(c)}
      <div class="meta"><span><strong>${fmtUSD.format(0)}</strong> de ${fmtUSD.format(c.meta)}</span><strong>0%</strong></div></div></article>`;
    }

    function guardarBorrador() {
        try { localStorage.setItem(BORRADOR_KEY, JSON.stringify(leerForm())); } catch (_) { /* sin almacenamiento */ }
    }

    function restaurarBorrador() {
        try {
            const b = JSON.parse(localStorage.getItem(BORRADOR_KEY) || "null");
            if (b) campos.forEach((c) => { if (typeof b[c] === "string") el(c).value = b[c]; });
        } catch (_) { /* ignorar */ }
    }

    function error(campo, msg) {
        el("err-" + campo).textContent = msg;
        el(campo).setAttribute("aria-invalid", msg ? "true" : "false");
        return !msg;
    }

    function validar() {
        const v = leerForm();
        const meta = Number(v.meta);
        return [
            error("titulo", v.titulo.length >= 10 ? "" : "El título debe tener al menos 10 caracteres."),
            error("categoria", v.categoria ? "" : "Elige una categoría."),
            error("ciudad", v.ciudad ? "" : "Escribe tu ciudad."),
            error("meta", Number.isInteger(meta) && meta >= 100 && meta <= 1000000 ? "" : "Ingresa una meta entera entre $100 y $1.000.000."),
            error("organizador", v.organizador ? "" : "Escribe tu nombre u organización."),
            error("resumen", v.resumen.length >= 20 ? "" : "El resumen debe tener al menos 20 caracteres."),
            error("historia", v.historia.length >= 80 ? "" : "Cuenta tu historia con al menos 80 caracteres.")
        ].every(Boolean);
    }

    function slug(texto) {
        return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
            .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
    }

    f.addEventListener("input", () => { contadores(); vistaPrevia(); guardarBorrador(); });

    f.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validar()) {
            const primero = f.querySelector('[aria-invalid="true"]');
            if (primero) primero.focus();
            return;
        }
        const v = leerForm();
        const id = `${slug(v.titulo)}-${Date.now().toString(36)}`;
        const ok = guardarCampana({
            id, categoria: v.categoria, titulo: v.titulo, organizador: v.organizador, ciudad: v.ciudad,
            meta: Number(v.meta), recaudado: 0, donantes: 0, creada: new Date().toISOString().slice(0, 10),
            resumen: v.resumen, historia: v.historia.split(/\n+/).map((p) => p.trim()).filter(Boolean)
        });
        if (!ok) { el("estado").textContent = "No pudimos guardar la campaña en este navegador."; return; }
        try { localStorage.removeItem(BORRADOR_KEY); } catch (_) { /* ignorar */ }
        location.href = `campana.html?id=${encodeURIComponent(id)}`;
    });

    restaurarBorrador();
    contadores();
    vistaPrevia();
}

/* ===== ARRANQUE: cada página indica cuál es con data-pagina en <body> ===== */
const PANTALLAS = { inicio: iniciarInicio, campana: iniciarCampana, crear: iniciarCrear };
const arrancar = PANTALLAS[document.body.dataset.pagina];
if (arrancar) arrancar();