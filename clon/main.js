"use strict";

/* ===== DATOS Y UTILIDADES (todas las pantallas) ===== */
/* Datos de ejemplo + utilidades compartidas de Latido Social (JS puro, sin librerías). */

const STORAGE_KEY = "latido_donaciones";

/* Ilustraciones vectoriales por categoría (estilo editorial Propuesta 2, SVG puro sin archivos externos) */
const ICONOS = {
    salud: `<svg viewBox="0 0 320 180" fill="none" aria-hidden="true">
    <path d="M0 130 C70 95 140 165 220 115 C265 88 295 105 320 92 L320 180 L0 180 Z" fill="#FFFFFF" fill-opacity="0.11"/>
    <circle cx="160" cy="88" r="56" fill="#FFFFFF" fill-opacity="0.10"/>
    <path d="M160 136 C118 103 105 84 105 68 C105 53 117 42 132 42 C144 42 153 49 160 60 C167 49 176 42 188 42 C203 42 215 53 215 68 C215 84 202 103 160 136 Z" fill="#FFFFFF" fill-opacity="0.26"/>
    <polyline points="54,88 122,88 138,88 148,62 162,114 176,56 188,96 198,88 266,88" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
    educacion: `<svg viewBox="0 0 320 180" fill="none" aria-hidden="true">
    <path d="M0 118 C85 78 165 150 245 104 C282 83 304 94 320 86 L320 180 L0 180 Z" fill="#000000" fill-opacity="0.16"/>
    <circle cx="160" cy="88" r="58" fill="#FFFFFF" fill-opacity="0.09"/>
    <polygon points="160,46 226,76 160,106 94,76" fill="#FFFFFF" fill-opacity="0.28" stroke="#FFFFFF" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M118 88 V116 C118 126 137 134 160 134 C183 134 202 126 202 116 V88" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
    <line x1="226" y1="76" x2="226" y2="112" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="226" cy="116" r="4.5" fill="#FFFFFF"/>
  </svg>`,
    animales: `<svg viewBox="0 0 320 180" fill="none" aria-hidden="true">
    <path d="M0 128 C78 96 156 158 242 110 C276 92 300 98 320 90 L320 180 L0 180 Z" fill="#FFFFFF" fill-opacity="0.12"/>
    <circle cx="160" cy="90" r="56" fill="#FFFFFF" fill-opacity="0.10"/>
    <circle cx="122" cy="80" r="13" fill="#FFFFFF" fill-opacity="0.9"/>
    <circle cx="198" cy="80" r="13" fill="#FFFFFF" fill-opacity="0.9"/>
    <circle cx="145" cy="54" r="13" fill="#FFFFFF" fill-opacity="0.9"/>
    <circle cx="175" cy="54" r="13" fill="#FFFFFF" fill-opacity="0.9"/>
    <path d="M160 84 C140 84 124 103 124 119 C124 130 133 137 144 137 C151 137 155 134 160 134 C165 134 169 137 176 137 C187 137 196 130 196 119 C196 103 180 84 160 84 Z" fill="#FFFFFF" fill-opacity="0.92"/>
  </svg>`,
    comunidad: `<svg viewBox="0 0 320 180" fill="none" aria-hidden="true">
    <path d="M0 132 C92 88 175 160 258 108 C288 90 306 96 320 88 L320 180 L0 180 Z" fill="#FFFFFF" fill-opacity="0.11"/>
    <circle cx="160" cy="88" r="56" fill="#FFFFFF" fill-opacity="0.09"/>
    <circle cx="160" cy="68" r="16" fill="#FFFFFF" fill-opacity="0.9"/>
    <circle cx="114" cy="78" r="12" fill="#FFFFFF" fill-opacity="0.65"/>
    <circle cx="206" cy="78" r="12" fill="#FFFFFF" fill-opacity="0.65"/>
    <path d="M126 128 C126 107 141 94 160 94 C179 94 194 107 194 128" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
    <path d="M90 126 C90 111 101 101 115 101" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M230 126 C230 111 219 101 205 101" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="4.5" stroke-linecap="round"/>
  </svg>`,
    emergencia: `<svg viewBox="0 0 320 180" fill="none" aria-hidden="true">
    <path d="M0 126 C84 90 156 156 244 108 C280 88 302 96 320 88 L320 180 L0 180 Z" fill="#000000" fill-opacity="0.18"/>
    <circle cx="160" cy="90" r="56" fill="#FFFFFF" fill-opacity="0.10"/>
    <path d="M160 40 C170 64 198 76 198 106 C198 128 181 142 160 142 C139 142 122 128 122 106 C122 92 130 82 139 74 C140 85 147 92 156 94 C150 78 153 58 160 40 Z" fill="#FFFFFF" fill-opacity="0.28" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round"/>
  </svg>`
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
    const completa = pct >= 100 ? " is-complete" : "";
    return `<div class="progress${grande ? " big" : ""}${completa}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Avance de la campaña"><div style="--target:${pct}%" data-target="${pct}"></div></div>`;
}

/* ---------- Motor de animaciones estilo Apple (con respeto a reduced-motion) ---------- */
const mediaMovimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");

function prefiereMovimientoReducido() {
    return mediaMovimientoReducido.matches;
}

const observadorRevelado = "IntersectionObserver" in window
    ? new IntersectionObserver((entradas, obs) => {
        entradas.forEach((entrada) => {
            if (!entrada.isIntersecting) return;
            entrada.target.classList.add("is-visible");
            obs.unobserve(entrada.target);
        });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" })
    : null;

function observarRevelados(raiz = document) {
    const nodos = raiz.querySelectorAll(".reveal:not(.is-visible)");
    if (!observadorRevelado) {
        nodos.forEach((n) => n.classList.add("is-visible"));
        return;
    }
    nodos.forEach((n) => observadorRevelado.observe(n));
}

const observadorBarras = "IntersectionObserver" in window
    ? new IntersectionObserver((entradas, obs) => {
        entradas.forEach((entrada) => {
            if (!entrada.isIntersecting) return;
            requestAnimationFrame(() => entrada.target.classList.add("is-filled"));
            obs.unobserve(entrada.target);
        });
    }, { threshold: 0.15 })
    : null;

function observarBarras(raiz = document, inmediato = false) {
    const barras = raiz.querySelectorAll(".progress:not(.is-filled)");
    if (inmediato || !observadorBarras || prefiereMovimientoReducido()) {
        barras.forEach((b) => requestAnimationFrame(() => b.classList.add("is-filled")));
        return;
    }
    barras.forEach((b) => observadorBarras.observe(b));
}

function animarContador(elemento, objetivo, formatear) {
    if (!elemento) return;
    if (prefiereMovimientoReducido()) {
        elemento.textContent = formatear(objetivo);
        return;
    }
    const duracion = 900;
    const inicio = performance.now();

    function paso(ahora) {
        const t = Math.min((ahora - inicio) / duracion, 1);
        const progreso = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        elemento.textContent = formatear(Math.round(objetivo * progreso));
        if (t < 1) requestAnimationFrame(paso);
    }

    requestAnimationFrame(paso);
}

function iniciarHeaderScroll() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    let pendiente = false;

    const actualizar = () => {
        pendiente = false;
        header.classList.toggle("is-scrolled", window.scrollY > 12);
    };

    window.addEventListener("scroll", () => {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(actualizar);
    }, { passive: true });

    actualizar();
}

function iniciarParallaxHero() {
    const capa = document.querySelector("[data-parallax]");
    if (!capa) return;
    const factor = Number(capa.dataset.parallax) || 0.08;
    let pendiente = false;

    const actualizar = () => {
        pendiente = false;
        if (prefiereMovimientoReducido()) {
            capa.style.transform = "";
            return;
        }
        const desplazamiento = Math.min(window.scrollY, 480) * factor;
        capa.style.transform = `translate3d(0, ${desplazamiento.toFixed(1)}px, 0)`;
    };

    window.addEventListener("scroll", () => {
        if (pendiente || prefiereMovimientoReducido()) return;
        pendiente = true;
        requestAnimationFrame(actualizar);
    }, { passive: true });
}

/* Menú móvil + utilidades globales */
document.addEventListener("DOMContentLoaded", () => {
    iniciarHeaderScroll();
    observarRevelados(document);

    const btn = document.getElementById("menu-btn");
    const nav = document.getElementById("nav");
    if (!btn || !nav) return;

    const cerrarMenu = () => {
        if (!nav.classList.contains("open")) return;
        nav.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-label", "Abrir menú");
    };

    btn.addEventListener("click", () => {
        const abierto = nav.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(abierto));
        btn.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
    });

    nav.querySelectorAll("a").forEach((enlace) => enlace.addEventListener("click", cerrarMenu));

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && nav.classList.contains("open")) {
            cerrarMenu();
            btn.focus();
        }
    });

    document.addEventListener("click", (e) => {
        if (!nav.classList.contains("open")) return;
        if (!nav.contains(e.target) && !btn.contains(e.target)) cerrarMenu();
    });
});

/* ===== PANTALLA: INICIO ===== */
function iniciarInicio() {
    const $lista = document.getElementById("lista");
    const $buscar = document.getElementById("buscar");
    const $categoria = document.getElementById("categoria");
    const $orden = document.getElementById("orden");
    const $conteo = document.getElementById("conteo");
    const $destacada = document.getElementById("destacada");
    const $pills = document.getElementById("cat-pills");
    let primerRender = true;

    $categoria.innerHTML = '<option value="">Todas</option>' +
        Object.entries(CATEGORIAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");

    function pintarPills() {
        if (!$pills) return;
        const opciones = [["", "Todas"], ...Object.entries(CATEGORIAS)];
        $pills.innerHTML = opciones.map(([k, v]) => {
            const activa = $categoria.value === k;
            return `<button type="button" class="cat-pill${activa ? " is-active" : ""}" data-cat="${k}" aria-pressed="${activa}">${esc(v)}</button>`;
        }).join("");
    }

    function sincronizarPills() {
        if (!$pills) return;
        const actual = $categoria.value;
        $pills.querySelectorAll(".cat-pill").forEach((pill) => {
            const activa = pill.dataset.cat === actual;
            pill.classList.toggle("is-active", activa);
            pill.setAttribute("aria-pressed", String(activa));
        });
    }

    if ($pills) {
        pintarPills();
        $pills.addEventListener("click", (e) => {
            const btn = e.target.closest(".cat-pill");
            if (!btn) return;
            $categoria.value = btn.dataset.cat;
            sincronizarPills();
            pintar();
        });
    }

    function pintarDestacada() {
        if (!$destacada) return;
        const todas = obtenerCampanas();
        const c = todas.find((item) => item.id === "cirugia-valentina") || todas[0];
        if (!c) return;
        const pct = Math.round(c.avance * 100);
        $destacada.innerHTML = `<a class="featured-card" href="campana.html?id=${encodeURIComponent(c.id)}">
      ${miniatura(c)}
      <div class="featured-body">
        <span class="featured-badge">Campaña destacada</span>
        <h2>${esc(c.titulo)}</h2>
        <div class="featured-pct-row">
          <span>${fmtUSD.format(c.recaudado)} de ${fmtUSD.format(c.meta)}</span>
          <strong>${pct}%</strong>
        </div>
        ${barra(c)}
      </div>
    </a>`;
        observarBarras($destacada);
    }

    function quitarTildes(s) {
        return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    }

    function tarjeta(c, indice, animacion) {
        const pct = Math.round(c.avance * 100);
        const stagger = Math.min(indice, 5);
        const claseAnim = animacion === "reveal" ? " reveal" : "";
        return `<article class="card${claseAnim}" data-id="${esc(c.id)}" style="--stagger:${stagger}">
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
        sincronizarPills();

        const posicionesPrevias = new Map();
        if (!primerRender) {
            $lista.querySelectorAll(".card[data-id]").forEach((card) => {
                posicionesPrevias.set(card.dataset.id, card.getBoundingClientRect());
            });
        }

        const q = quitarTildes($buscar.value.trim());
        const cat = $categoria.value;
        let lista = obtenerCampanas().filter((c) =>
            (!cat || c.categoria === cat) &&
            (!q || quitarTildes(`${c.titulo} ${c.resumen} ${c.ciudad} ${CATEGORIAS[c.categoria]}`).includes(q)));
        lista = ordenar(lista, $orden.value);

        const modo = primerRender ? "reveal" : "filter";
        $lista.innerHTML = lista.length
            ? lista.map((c, idx) => tarjeta(c, idx, modo)).join("")
            : '<p class="empty card-enter">No encontramos campañas con esos filtros. Prueba con otra búsqueda.</p>';
        $conteo.textContent = `${lista.length} ${lista.length === 1 ? "campaña" : "campañas"}`;

        if (primerRender) {
            observarRevelados($lista);
            observarBarras($lista);
            primerRender = false;
            return;
        }

        const tarjetas = $lista.querySelectorAll(".card[data-id]");
        const sinMovimiento = prefiereMovimientoReducido();

        tarjetas.forEach((card, idx) => {
            const previa = posicionesPrevias.get(card.dataset.id);
            if (previa && !sinMovimiento) {
                const actual = card.getBoundingClientRect();
                const dx = previa.left - actual.left;
                const dy = previa.top - actual.top;
                if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
                    card.style.transition = "none";
                    card.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
                    card.getBoundingClientRect();
                    card.style.transition = "transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)";
                    card.style.transform = "translate3d(0, 0, 0)";
                    const limpiar = () => {
                        card.style.transition = "";
                        card.style.transform = "";
                    };
                    card.addEventListener("transitionend", limpiar, { once: true });
                    setTimeout(limpiar, 600);
                }
            } else {
                card.style.setProperty("--stagger", String(Math.min(idx, 5)));
                card.classList.add("card-enter");
            }
        });

        observarBarras($lista, true);
    }

    function pintarCifras() {
        const todas = obtenerCampanas();
        const totalCampanas = todas.length;
        const totalRecaudado = todas.reduce((s, c) => s + c.recaudado, 0);
        const totalDonantes = todas.reduce((s, c) => s + c.donantes, 0);

        const $campanas = document.getElementById("stat-campanas");
        const $total = document.getElementById("stat-total");
        const $donantes = document.getElementById("stat-donantes");
        const $bloque = document.querySelector(".stats");

        const lanzarContadores = () => {
            animarContador($campanas, totalCampanas, (n) => String(n));
            animarContador($total, totalRecaudado, (n) => fmtUSD.format(n));
            animarContador($donantes, totalDonantes, (n) => n.toLocaleString("es"));
        };

        if (!$bloque || !("IntersectionObserver" in window) || prefiereMovimientoReducido()) {
            lanzarContadores();
            return;
        }

        const obsStats = new IntersectionObserver((entradas, obs) => {
            if (!entradas.some((e) => e.isIntersecting)) return;
            lanzarContadores();
            obs.disconnect();
        }, { threshold: 0.2 });

        obsStats.observe($bloque);
    }

    [$buscar, $categoria, $orden].forEach((el) => el.addEventListener("input", pintar));
    iniciarParallaxHero();
    pintarDestacada();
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
        return lista.map((d, idx) => {
            const inicial = d.nombre === "Anónimo" ? "♥" : d.nombre.trim().charAt(0).toUpperCase();
            return `<li class="reveal" style="--stagger:${idx}">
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
        $vista.innerHTML = `<div class="panel empty reveal"><h1>No encontramos esa campaña</h1>
      <p>Puede que el enlace esté incompleto.</p><a class="btn" href="index.html">Ver todas las campañas</a></div>`;
        observarRevelados($vista);
    } else {
        const c = campana;
        const pct = Math.round(c.avance * 100);
        const falta = Math.max(c.meta - c.recaudado, 0);
        document.title = `${c.titulo} — Latido Social`;
        document.getElementById("bc-titulo").textContent = c.titulo;

        const estadoMeta = falta
            ? ` · faltan ${fmtUSD.format(falta)}`
            : ' · <span class="meta-reached">¡meta alcanzada!</span>';

        const panel = `
      <div class="panel">
        <div class="raised">${fmtUSD.format(c.recaudado)} <small>de ${fmtUSD.format(c.meta)}</small></div>
        ${barra(c, true)}
        <p class="hint"><strong>${pct}%</strong> completado · ${c.donantes.toLocaleString("es")} donantes${estadoMeta}</p>
        <div class="actions">
          <button class="btn btn-lg btn-block js-donar" type="button">Donar ahora</button>
          <button class="btn btn-outline btn-block" id="compartir" type="button">Compartir</button>
        </div>
        <p id="estado-compartir" class="hint" role="status" aria-live="polite"></p>
      </div>`;

        $vista.innerHTML = `
      <div class="campaign-layout">
        <article class="campaign-main reveal" style="--stagger:0">
          ${miniatura(c)}
          <p class="tag">${esc(CATEGORIAS[c.categoria])} · ${esc(c.ciudad)}</p>
          <h1>${esc(c.titulo)}</h1>
          <p class="organizer">Organizada por <strong>${esc(c.organizador)}</strong> · Creada el ${esc(fmtFecha.format(new Date(c.creada + "T12:00:00")))}</p>
          <div class="story">
            <h2>La historia</h2>
            ${c.historia.map((p) => `<p>${esc(p)}</p>`).join("")}
            <h2>Donaciones recientes</h2>
            <ul class="donors">${pintarDonantes(donantesRecientes(c))}</ul>
          </div>
        </article>
        <aside class="campaign-side reveal" style="--stagger:1" aria-label="Resumen de la campaña">${panel}</aside>
      </div>
      <div class="mobile-bar">
        <div class="mini"><strong>${fmtUSD.format(c.recaudado)}</strong>${pct}% de ${fmtUSD.format(c.meta)}</div>
        <button class="btn js-donar" type="button">Donar</button>
      </div>
      <div id="aviso" class="toast" role="status" aria-live="polite" hidden></div>`;

        observarRevelados($vista);
        observarBarras($vista);

        let toastTimer = null;
        let hideTimer = null;
        document.querySelectorAll(".js-donar").forEach((b) => b.addEventListener("click", () => {
            const aviso = document.getElementById("aviso");
            clearTimeout(toastTimer);
            clearTimeout(hideTimer);
            aviso.textContent = "La donación se implementará en el Sprint 2.";
            aviso.hidden = false;
            requestAnimationFrame(() => aviso.classList.add("is-shown"));
            toastTimer = setTimeout(() => {
                aviso.classList.remove("is-shown");
                hideTimer = setTimeout(() => { aviso.hidden = true; }, 420);
            }, 3400);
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
    let previewTimer = null;

    el("categoria").innerHTML = '<option value="">Elige una categoría</option>' +
        Object.entries(CATEGORIAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");

    function leerForm() {
        const v = {};
        campos.forEach((c) => { v[c] = el(c).value.trim(); });
        return v;
    }

    function contadores() {
        [["titulo", 80], ["resumen", 120], ["historia", 2000]].forEach(([id, max]) => {
            const longitud = el(id).value.length;
            const ratio = longitud / max;
            const nodo = el("cnt-" + id);
            nodo.textContent = `${longitud} / ${max}`;
            nodo.classList.toggle("is-warn", ratio >= 0.8 && ratio < 0.95);
            nodo.classList.toggle("is-limit", ratio >= 0.95);
        });
    }

    function vistaPrevia(animar = false) {
        const v = leerForm();
        const c = {
            id: "previa", categoria: v.categoria || "comunidad", ciudad: v.ciudad || "Tu ciudad",
            titulo: v.titulo || "El título de tu campaña", resumen: v.resumen || "Un resumen corto que invite a donar.",
            meta: Number(v.meta) > 0 ? Number(v.meta) : 1000, recaudado: 0, avance: 0
        };
        const contenedor = el("preview");
        const renderizar = () => {
            contenedor.innerHTML = `<article class="card">${miniatura(c)}<div class="card-body">
        <span class="tag">${esc(CATEGORIAS[c.categoria])} · ${esc(c.ciudad)}</span>
        <h3>${esc(c.titulo)}</h3><p>${esc(c.resumen)}</p>${barra(c)}
        <div class="meta"><span><strong>${fmtUSD.format(0)}</strong> de ${fmtUSD.format(c.meta)}</span><strong>0%</strong></div></div></article>`;
            observarBarras(contenedor, true);
        };

        if (!animar) {
            renderizar();
            return;
        }

        clearTimeout(previewTimer);
        contenedor.classList.add("is-updating");
        renderizar();
        previewTimer = setTimeout(() => {
            contenedor.classList.remove("is-updating");
        }, 140);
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

    f.addEventListener("input", () => { contadores(); vistaPrevia(true); guardarBorrador(); });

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
    vistaPrevia(false);
}

/* ===== ARRANQUE: cada página indica cuál es con data-pagina en <body> ===== */
const PANTALLAS = { inicio: iniciarInicio, campana: iniciarCampana, crear: iniciarCrear };
const arrancar = PANTALLAS[document.body.dataset.pagina];
if (arrancar) arrancar();