// Genera la navegación y el pie de página compartidos por todas las páginas.
(() => {
  const paginaActual = window.location.pathname.split("/").pop() || "index.html";
  const paginas = [
    ["Inicio", "index.html"],
    ["Nosotros", "nosotros.html"],
    ["Empresa", "empresa.html"],
    ["Servicios", "servicios.html"],
    ["Portafolio", "portafolio.html"],
    ["Ubicación", "ubicacion.html"],
    ["Testimonios", "testimonios.html"],
    ["Blog", "blog.html"],
  ];
  const subtitulos = {
    "nosotros.html": "Conoce el propósito, la filosofía y el equipo de ISTMO.",
    "empresa.html": "Misión, visión y principios que orientan nuestro trabajo.",
    "servicios.html": "Conoce las áreas y servicios de ISTMO Empresarial.",
    "portafolio.html": "Explora el portafolio empresarial y solicita información a ISTMO.",
    "ubicacion.html": "Zonas de referencia y municipios de cobertura.",
    "testimonios.html": "Experiencias pendientes de autorización para publicación.",
    "blog.html": "Lecturas y contenidos de ISTMO Empresarial.",
    "contactos.html": "Cuéntanos qué necesitas y conversemos.",
  };
  const encabezado = document.querySelector("#site-header") || document.querySelector("body > header");
  const pie = document.querySelector("#site-footer") || document.querySelector("body > footer");

  if (!encabezado || !pie) {
    console.error("No se encontraron los espacios compartidos de navegación y pie de página.");
    return;
  }

  encabezado.id = "site-header";
  encabezado.classList.add("site-header");
  pie.id = "site-footer";
  pie.classList.add("site-footer");

  encabezado.innerHTML = `
    <a class="logo-sitio" href="index.html" aria-label="ISTMO Empresarial, inicio">
      <img class="logo-modo-claro" src="../assets/logo-istmo-negro.png" alt="ISTMO Empresarial" width="140">
      <img class="logo-modo-oscuro" src="../assets/logo-istmo-blanco.png" alt="ISTMO Empresarial" width="140">
    </a>
    <button class="menu-movil" type="button" aria-expanded="false" aria-controls="menu-principal">
      <span class="menu-movil-icono" aria-hidden="true"></span>
      <span class="menu-movil-texto">Abrir menú</span>
    </button>
    <nav id="menu-principal" aria-label="Menú principal">
      <ul>
        ${paginas.map(([nombre, ruta]) => `
          <li><a href="${ruta}"${paginaActual === ruta ? ' aria-current="page"' : ""}>${nombre}</a></li>
        `).join("")}
        <li><a href="contactos.html"${paginaActual === "contactos.html" ? ' aria-current="page"' : ""}>Contactos</a></li>
      </ul>
    </nav>
    <div class="controles-encabezado">
      <button id="boton_tema" type="button" aria-label="Cambiar a modo oscuro" aria-pressed="false" title="Cambiar a modo oscuro">
        <span class="icono-tema icono-luna" aria-hidden="true">☾</span>
        <span class="icono-tema icono-sol" aria-hidden="true">☀</span>
      </button>
      <button class="boton-iniciar-sesion" type="button" aria-label="Iniciar sesión, próximamente">
        <span class="login-completo">Iniciar sesión</span>
        <span class="login-compacto">Entrar</span>
      </button>
      <a class="encabezado-contacto" href="contactos.html">Hablemos <span aria-hidden="true">↗</span></a>
    </div>
  `;

  const anio = new Date().getFullYear();
  pie.innerHTML = `
    <div class="pie-contenido">
      <div>
        <a class="pie-marca" href="index.html">ISTMO Empresarial</a>
        <p>Imaginar + Potenciar = Crecer</p>
        <p><a href="https://www.istmoempresarial.com">www.istmoempresarial.com</a></p>
      </div>
      <nav class="redes-sociales" aria-label="Redes sociales de ISTMO">
        <a href="https://www.facebook.com/share/1AKS7NsNaC/" target="_blank" rel="noopener noreferrer" aria-label="Facebook de ISTMO Empresarial"><img src="../img/facebook.png" alt=""></a>
        <a href="https://x.com/ISTMOCOLOMBIA" target="_blank" rel="noopener noreferrer" aria-label="X de ISTMO Colombia"><img src="../img/x.png" alt=""></a>
        <a href="https://www.instagram.com/istmocolombiaempresarial?utm_source=qr&amp;cnvx=cGpwa285MjExbjI3" target="_blank" rel="noopener noreferrer" aria-label="Instagram de ISTMO Colombia"><img src="../img/instagram.png" alt=""></a>
      </nav>
    </div>
    <p class="pie-copyright">&copy; ${anio} ISTMO Empresarial</p>
  `;

  const principal = document.querySelector("main");
  if (principal) {
    const titulo = Array.from(principal.children).find((elemento) => elemento.tagName === "H1");
    const subtitulo = subtitulos[paginaActual];
    if (titulo && subtitulo) {
      const banda = document.createElement("div");
      banda.className = "banda-titulo";
      banda.setAttribute("aria-label", `Sección ${titulo.textContent.trim()}`);
      const bajada = document.createElement("p");
      bajada.className = "banda-titulo-subtitulo";
      bajada.textContent = subtitulo;
      titulo.before(banda);
      banda.append(titulo, bajada);
    }

    if (paginaActual !== "contactos.html") {
      const cierre = document.createElement("section");
      cierre.className = "cta-cierre";
      cierre.setAttribute("aria-labelledby", "cta-cierre-titulo");
      cierre.innerHTML = `
        <div>
          <p class="cta-cierre-etiqueta">ISTMO EMPRESARIAL</p>
          <h2 id="cta-cierre-titulo">¿Conversamos sobre tu proyecto?</h2>
          <p>Escríbenos y cuéntanos qué necesitas.</p>
        </div>
        <a href="contactos.html">Ir a Contactos <span aria-hidden="true">→</span></a>
      `;
      principal.appendChild(cierre);
    }
  }

  let whatsapp = document.querySelector("#boton_whatsapp");
  if (!whatsapp) {
    whatsapp = document.createElement("a");
    document.body.appendChild(whatsapp);
  }
  whatsapp.id = "boton_whatsapp";
  whatsapp.href = "https://wa.me/573169853362";
  whatsapp.target = "_blank";
  whatsapp.rel = "noopener noreferrer";
  whatsapp.setAttribute("aria-label", "Escríbenos por WhatsApp al +57 316 985 3362");
  const botonMenu = encabezado.querySelector(".menu-movil");
  const menu = encabezado.querySelector("#menu-principal");

  function cerrarMenu() {
    botonMenu.setAttribute("aria-expanded", "false");
    botonMenu.querySelector(".menu-movil-texto").textContent = "Abrir menú";
    encabezado.classList.remove("menu-abierto");
  }

  botonMenu.addEventListener("click", () => {
    const abierto = botonMenu.getAttribute("aria-expanded") !== "true";
    botonMenu.setAttribute("aria-expanded", String(abierto));
    botonMenu.querySelector(".menu-movil-texto").textContent = abierto ? "Cerrar menú" : "Abrir menú";
    encabezado.classList.toggle("menu-abierto", abierto);
  });

  menu.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) cerrarMenu();
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && encabezado.classList.contains("menu-abierto")) {
      cerrarMenu();
      botonMenu.focus();
    }
  });

  let actualizandoDesplazamiento = false;
  window.addEventListener("scroll", () => {
    if (actualizandoDesplazamiento) return;
    actualizandoDesplazamiento = true;
    window.requestAnimationFrame(() => {
      encabezado.classList.toggle("encabezado-compacto", window.scrollY > 24);
      actualizandoDesplazamiento = false;
    });
  }, { passive: true });
})();
