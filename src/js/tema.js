// Guarda el tema elegido para mantenerlo al navegar entre las páginas.
const claveTema = "istmo-tema";
const botonTema = document.getElementById("boton_tema");

// Restaura el tema guardado cuando el navegador termina de leer la página.
if (localStorage.getItem(claveTema) === "oscuro") {
  document.body.classList.add("modo-oscuro");
}

// Sincroniza el estado accesible y la acción que anuncia el botón.
function actualizarBotonTema() {
  const modoOscuro = document.body.classList.contains("modo-oscuro");
  const etiqueta = modoOscuro
    ? "Cambiar a modo claro"
    : "Cambiar a modo oscuro";

  botonTema.setAttribute("aria-pressed", modoOscuro);
  botonTema.setAttribute("aria-label", etiqueta);
  botonTema.setAttribute("title", etiqueta);
}

// Configura el botón con el tema que se restauró al cargar la página.
actualizarBotonTema();

// Cambia el tema, lo guarda y reinicia la animación de entrada.
let temporizadorAnimacion;
botonTema.addEventListener("click", function () {
  const modoOscuro = document.body.classList.toggle("modo-oscuro");

  // Conserva la selección al abrir otra página del sitio.
  localStorage.setItem(claveTema, modoOscuro ? "oscuro" : "claro");
  actualizarBotonTema();

  // Quita y vuelve a aplicar la clase para reproducir la animación otra vez.
  clearTimeout(temporizadorAnimacion);
  document.body.classList.remove("animar-tema");
  void document.body.offsetWidth;
  document.body.classList.add("animar-tema");

  // Retira la clase al terminar la secuencia de entrada.
  temporizadorAnimacion = setTimeout(function () {
    document.body.classList.remove("animar-tema");
  }, 1500);
});

// ==================================================
// TRANSICIÓN ENTRE DOCUMENTOS HACIA PORTAFOLIO
// ==================================================
(() => {
  // La marca impide repetir la animación del logo en la página de destino.
  const claveTransicion = "istmo-transicion-portafolio";
  const urlBrillo = new URL("../img/favicon-animacion.png", document.currentScript.src).href;
  const urlLogoUnido = new URL("../img/favicon-unido.png", document.currentScript.src).href;
  const urlsPiezas = {
    izquierda: new URL("../img/favicon-pieza-izquierda.png", document.currentScript.src).href,
    derecha: new URL("../img/favicon-pieza-derecha.png", document.currentScript.src).href,
  };
  const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tiempos = {
    cubierta: leerDuracion("--transicion-cubierta", 620),
    formacion: leerDuracion("--transicion-formacion", 1500),
    brillo: leerDuracion("--transicion-brillo", 420),
    revelado: leerDuracion("--transicion-revelado", 1200),
  };
  const rutaPortafolio = /(?:^|\/)portafolio\.html$/i;
  let capaTransicion = null;
  let paginaBloqueada = false;
  let navegacionIniciada = false;
  let temporizadores = [];
  let elementosInertes = [];

  // Lee las duraciones CSS en milisegundos para mantener tiempos y estilos coordinados.
  function leerDuracion(variable, valorPredeterminado) {
    const valor = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
    const milisegundos = Number.parseFloat(valor);
    return Number.isFinite(milisegundos) ? milisegundos : valorPredeterminado;
  }

  // Comprueba que el enlace sea interno y termine exactamente en portafolio.html.
  function esEnlacePortafolio(url) {
    return url.origin === window.location.origin && rutaPortafolio.test(url.pathname);
  }

  // Crea la cubierta con el logo opcional y sus clases iniciales antes de mostrarla.
  function crearCapa(incluirSimbolo = true, clasesIniciales = []) {
    const capa = document.createElement("div");
    capa.className = "transicion-portafolio";
    capa.setAttribute("role", "status");
    capa.setAttribute("aria-label", "Transición hacia Portafolio de ISTMO Empresarial");
    capa.setAttribute("aria-hidden", "false");
    capa.tabIndex = -1;

    if (!incluirSimbolo) {
      capa.classList.add(...clasesIniciales);
      document.body.appendChild(capa);
      return capa;
    }

    const simbolo = document.createElement("div");
    simbolo.className = "transicion-portafolio-simbolo";

    ["izquierda", "derecha"].forEach((lado) => {
      const mitad = document.createElement("img");
      mitad.className = `transicion-portafolio-mitad transicion-portafolio-mitad-${lado}`;
      mitad.src = urlsPiezas[lado];
      mitad.alt = "";
      mitad.draggable = false;
      simbolo.appendChild(mitad);
    });

    const logoCompleto = document.createElement("img");
    logoCompleto.className = "transicion-portafolio-logo-completo";
    logoCompleto.src = urlLogoUnido;
    logoCompleto.alt = "";
    logoCompleto.draggable = false;
    simbolo.appendChild(logoCompleto);

    const brillo = document.createElement("img");
    brillo.className = "transicion-portafolio-logo-brillo";
    brillo.src = urlBrillo;
    brillo.alt = "";
    brillo.draggable = false;
    simbolo.appendChild(brillo);

    capa.appendChild(simbolo);
    capa.classList.add(...clasesIniciales);
    document.body.appendChild(capa);
    return capa;
  }

  // Desactiva temporalmente la página y envía el foco a la capa accesible.
  function bloquearPagina() {
    paginaBloqueada = true;
    document.body.classList.add("transicion-portafolio-activa");
    elementosInertes = Array.from(document.body.children)
      .filter((elemento) => elemento !== capaTransicion)
      .map((elemento) => {
        const estadoAnterior = elemento.inert;
        elemento.inert = true;
        return { elemento, estadoAnterior };
      });
    document.addEventListener("keydown", bloquearTeclado, true);
    capaTransicion.focus({ preventScroll: true });
  }

  // Impide que teclado o ratón activen controles mientras la pantalla está cubierta.
  function bloquearTeclado(evento) {
    if (!paginaBloqueada) return;
    evento.preventDefault();
    evento.stopImmediatePropagation();
  }

  function bloquearClics(evento) {
    if (paginaBloqueada && !capaTransicion.contains(evento.target)) {
      evento.preventDefault();
      evento.stopImmediatePropagation();
    }
  }

  // Restaura interacción y foco al acabar la animación de entrada o al volver atrás.
  function desbloquearPagina() {
    paginaBloqueada = false;
    document.body.classList.remove("transicion-portafolio-activa");
    document.removeEventListener("keydown", bloquearTeclado, true);
    document.removeEventListener("click", bloquearClics, true);
    elementosInertes.forEach(({ elemento, estadoAnterior }) => {
      if (elemento.isConnected) elemento.inert = estadoAnterior;
    });
    elementosInertes = [];
    temporizadores.forEach(window.clearTimeout);
    temporizadores = [];
    if (capaTransicion) {
      capaTransicion.remove();
      capaTransicion = null;
    }
  }

  // Programa las fases de forma explícita y conserva sus temporizadores para poder limpiarlos.
  function despuesDe(milisegundos, accion) {
    const temporizador = window.setTimeout(accion, milisegundos);
    temporizadores.push(temporizador);
  }

  // Forma y hace brillar el logo una sola vez; la cubierta permanece hasta el destino.
  function iniciarSalida(urlDestino) {
    if (paginaBloqueada) return;

    capaTransicion = crearCapa();
    capaTransicion.classList.add("visible");
    bloquearPagina();
    document.addEventListener("click", bloquearClics, true);

    // Respaldo: una falla en una fase nunca deja detenida la navegación.
    const duracionSalida = tiempos.cubierta + tiempos.formacion + tiempos.brillo;
    despuesDe(duracionSalida + 1200, () => navegarA(urlDestino));

    let piezasEncajadas = 0;
    function terminarEncaje(evento) {
      if (evento.animationName !== "encajar-izquierda" &&
          evento.animationName !== "encajar-derecha") return;

      piezasEncajadas += 1;
      if (piezasEncajadas !== 2) return;

      capaTransicion.removeEventListener("animationend", terminarEncaje);
      capaTransicion.classList.add("unido", "destello");
      despuesDe(tiempos.brillo, () => navegarA(urlDestino));
    }

    capaTransicion.addEventListener("animationend", terminarEncaje);
    despuesDe(tiempos.cubierta, () => {
      capaTransicion.classList.add("formando");
    });
  }

  // Guarda una marca corta para que el destino solo revele la página, sin repetir el logo.
  function navegarA(urlDestino) {
    if (navegacionIniciada) return;
    navegacionIniciada = true;

    try {
      sessionStorage.setItem(claveTransicion, String(Date.now()));
    } catch (error) {
      console.error("No se pudo guardar la coordinación de la transición.", error);
    }

    window.location.assign(urlDestino.href);
  }

  // Lee y consume la marca de salida solo al entrar en Portafolio.
  function consumirMarcaEntrada() {
    let marca = null;
    try {
      marca = sessionStorage.getItem(claveTransicion);
      if (marca !== null) sessionStorage.removeItem(claveTransicion);
    } catch (error) {
      console.error("No se pudo leer la coordinación de la transición.", error);
    }
    return Number(marca);
  }

  // Mantiene el símbolo unido sin repetir el movimiento y desvanece logo y cubierta juntos.
  function iniciarEntrada() {
    capaTransicion = crearCapa(true, ["visible", "unido"]);
    bloquearPagina();
    document.addEventListener("click", bloquearClics, true);

    // Respaldo para retirar la cubierta aunque no ocurra el fundido esperado.
    despuesDe(tiempos.revelado + 900, desbloquearPagina);

    void capaTransicion.offsetWidth;
    capaTransicion.classList.add("revelando");
    despuesDe(tiempos.revelado, desbloquearPagina);
  }

  // Intercepta solo clics normales en enlaces internos a Portafolio.
  document.addEventListener("click", (evento) => {
    const enlace = evento.target.closest("a[href]");
    if (!enlace || evento.button !== 0 ||
        evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey ||
        enlace.hasAttribute("download") ||
        (enlace.target && enlace.target !== "_self") ||
        reducirMovimiento) return;

    const urlDestino = new URL(enlace.href, window.location.href);
    if (!esEnlacePortafolio(urlDestino) ||
        rutaPortafolio.test(window.location.pathname)) return;

    evento.preventDefault();
    if (paginaBloqueada) return;

    try {
      iniciarSalida(urlDestino);
    } catch (error) {
      console.error("No se pudo iniciar la transición a Portafolio.", error);
      navegarA(urlDestino);
    }
  });

  // Solo ejecuta la entrada si la navegación previa dejó una marca reciente.
  const paginaActualEsPortafolio = rutaPortafolio.test(window.location.pathname);
  const marcaEntrada = consumirMarcaEntrada();
  const marcaVigente = Date.now() - marcaEntrada <= 30000 && marcaEntrada > 0;
  if (paginaActualEsPortafolio && marcaVigente && !reducirMovimiento) {
    iniciarEntrada();
  }

  // Si el navegador restaura la página desde su caché, no deja la cubierta activa.
  window.addEventListener("pageshow", (evento) => {
    if (evento.persisted && paginaBloqueada) desbloquearPagina();
  });
})();
