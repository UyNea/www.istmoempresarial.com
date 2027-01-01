// Inicializa mejoras progresivas presentes solo en las páginas correspondientes.
(() => {
  const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Revela bloques al entrar en pantalla y los deja visibles si no hay soporte.
  const elementosRevelables = document.querySelectorAll(
    "main > .banda-titulo, main > section, main > .branding-visual, .inicio-tarjeta, .proceso-paso"
  );
  if ("IntersectionObserver" in window && !movimientoReducido) {
    const observador = new IntersectionObserver((entradas, instancia) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("revelado");
        instancia.unobserve(entrada.target);
      });
    }, { threshold: 0.12 });
    elementosRevelables.forEach((elemento) => {
      elemento.classList.add("revelar");
      observador.observe(elemento);
    });
  } else {
    elementosRevelables.forEach((elemento) => elemento.classList.add("revelado"));
  }

  // Mantiene resaltado el enlace del índice interno según la sección visible.
  const indiceInterno = document.querySelector(".indice-interno");
  if (indiceInterno) {
    const enlacesIndice = Array.from(indiceInterno.querySelectorAll('a[href^="#"]'));
    const seccionesIndice = enlacesIndice
      .map((enlace) => document.querySelector(enlace.getAttribute("href")))
      .filter(Boolean);

    function marcarSeccionActiva(seccion) {
      enlacesIndice.forEach((enlace) => {
        const activo = enlace.hash === `#${seccion.id}`;
        if (activo) enlace.setAttribute("aria-current", "location");
        else enlace.removeAttribute("aria-current");
      });
    }

    if (seccionesIndice[0]) marcarSeccionActiva(seccionesIndice[0]);
    if ("IntersectionObserver" in window) {
      const observadorIndice = new IntersectionObserver((entradas) => {
        const visibles = entradas.filter((entrada) => entrada.isIntersecting);
        if (visibles.length) marcarSeccionActiva(visibles[visibles.length - 1].target);
      }, { rootMargin: "-22% 0px -65% 0px", threshold: 0 });
      seccionesIndice.forEach((seccion) => observadorIndice.observe(seccion));
    } else if (seccionesIndice[0]) {
      marcarSeccionActiva(seccionesIndice[0]);
    }
  }

  // Dibuja una red discreta en la portada sin bloquear el contenido ni el teclado.
  const lienzo = document.querySelector("#red-neuronal");
  if (lienzo) {
    const contexto = lienzo.getContext("2d");
    if (!contexto) {
      console.error("No se pudo inicializar el lienzo de la red neuronal.");
    } else {
      const puntos = [];
      let ancho = 0;
      let alto = 0;
      let trama = 0;

      function ajustarLienzo() {
        const escala = Math.min(window.devicePixelRatio || 1, 2);
        const rectangulo = lienzo.getBoundingClientRect();
        ancho = rectangulo.width;
        alto = rectangulo.height;
        lienzo.width = Math.round(ancho * escala);
        lienzo.height = Math.round(alto * escala);
        contexto.setTransform(escala, 0, 0, escala, 0, 0);
        puntos.length = 0;
        const columnas = Math.max(4, Math.ceil(ancho / 145));
        const filas = Math.max(3, Math.ceil(alto / 125));
        for (let fila = 0; fila < filas; fila += 1) {
          for (let columna = 0; columna < columnas; columna += 1) {
            puntos.push({
              x: (columna + 0.5) * ancho / columnas,
              y: (fila + 0.5) * alto / filas,
              fase: (fila * columnas + columna) * 0.73,
            });
          }
        }
      }

      function dibujar(tiempo) {
        contexto.clearRect(0, 0, ancho, alto);
        const desplazamiento = tiempo * 0.00012;
        puntos.forEach((punto, indice) => {
          const x = punto.x + Math.sin(desplazamiento + punto.fase) * 7;
          const y = punto.y + Math.cos(desplazamiento + punto.fase) * 6;
          for (let otroIndice = indice + 1; otroIndice < puntos.length; otroIndice += 1) {
            const otro = puntos[otroIndice];
            const otroX = otro.x + Math.sin(desplazamiento + otro.fase) * 7;
            const otroY = otro.y + Math.cos(desplazamiento + otro.fase) * 6;
            const distancia = Math.hypot(x - otroX, y - otroY);
            if (distancia > 0 && distancia < 155) {
              contexto.beginPath();
              contexto.moveTo(x, y);
              contexto.lineTo(otroX, otroY);
              contexto.strokeStyle = `rgba(0, 176, 223, ${0.1 * (1 - distancia / 155)})`;
              contexto.lineWidth = 1;
              contexto.stroke();
            }
          }
          contexto.beginPath();
          contexto.arc(x, y, 1.8 + (Math.sin(tiempo * 0.001 + punto.fase) + 1) * 0.7, 0, Math.PI * 2);
          contexto.fillStyle = "rgba(0, 176, 223, .48)";
          contexto.fill();
        });
        if (!movimientoReducido && !document.hidden) {
          trama = window.requestAnimationFrame(dibujar);
        }
      }

      ajustarLienzo();
      dibujar(0);
      window.addEventListener("resize", () => {
        ajustarLienzo();
        if (movimientoReducido) dibujar(0);
      }, { passive: true });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden && trama) {
          window.cancelAnimationFrame(trama);
          trama = 0;
        } else if (!document.hidden && !movimientoReducido && !trama) {
          trama = window.requestAnimationFrame(dibujar);
        }
      });
    }
  }

  // Los colores siguen la paleta por área definida en el manual de marca.
  const servicios = [
    {
      nombre: "Consultoría estratégica",
      categoria: "Consultorías",
      color: "#F9651B",
      icono: "◇",
      descripcion: "[POR APROBAR] Revisamos necesidades y prioridades para estructurar alternativas de trabajo alineadas con los objetivos de la organización.",
    },
    {
      nombre: "Transformación digital",
      categoria: "Consultorías",
      color: "#F9651B",
      icono: "⌘",
      descripcion: "[POR APROBAR] Exploramos procesos y herramientas para identificar oportunidades de evolución digital acordes con el contexto de la organización.",
      imagen: "../img/Brief-Branding-20261230T012551Z-1-001/Brief-Branding/Recursos%20CEO/ICE%20nodo-Digital-Estrategia%20Logistica.jpeg",
      textoAlternativo: "Infografía sobre estrategia de logística y canales digitales",
    },
    {
      nombre: "Optimización de procesos operacionales",
      categoria: "Consultorías",
      color: "#F9651B",
      icono: "▤",
      descripcion: "[POR APROBAR] Mapeamos procesos y planteamos ajustes para facilitar su organización y seguimiento.",
    },
    {
      nombre: "Soluciones en tecnologías de información",
      categoria: "Consultorías",
      color: "#F9651B",
      icono: "⌘",
      descripcion: "[POR APROBAR] Acompañamos la evaluación y definición de soluciones de tecnologías de información.",
    },
  ];
  const filtrosServicios = document.querySelector("#filtros-servicios");
  const listaServicios = document.querySelector("#servicios-lista");
  if (filtrosServicios && listaServicios) {
    let filtroActivo = "Todos";
    const categorias = ["Todos", ...new Set(servicios.map((servicio) => servicio.categoria))];

    function renderizarServicios() {
      const visibles = filtroActivo === "Todos"
        ? servicios
        : servicios.filter((servicio) => servicio.categoria === filtroActivo);
      listaServicios.replaceChildren(...visibles.map((servicio) => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "servicio-tarjeta";
        tarjeta.style.setProperty("--color-categoria", servicio.color);
        const imagen = servicio.imagen
          ? `<img class="servicio-ilustracion" src="${servicio.imagen}" alt="${servicio.textoAlternativo}" loading="lazy" decoding="async">`
          : "";
        tarjeta.innerHTML = `
          <span class="servicio-icono" aria-hidden="true">${servicio.icono}</span>
          <p class="servicio-categoria">${servicio.categoria}</p>
          <h3>${servicio.nombre}</h3>
          ${imagen}
          <p>${servicio.descripcion}</p>
          <a class="servicio-boton" href="contactos.html?servicio=${encodeURIComponent(servicio.nombre)}">Consultar servicio <span aria-hidden="true">→</span></a>
        `;
        return tarjeta;
      }));
    }

    categorias.forEach((categoria) => {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "filtro-servicios";
      boton.textContent = categoria;
      boton.setAttribute("aria-pressed", String(categoria === filtroActivo));
      boton.addEventListener("click", () => {
        filtroActivo = categoria;
        filtrosServicios.querySelectorAll("button").forEach((elemento) => {
          elemento.setAttribute("aria-pressed", String(elemento === boton));
        });
        renderizarServicios();
      });
      filtrosServicios.appendChild(boton);
    });
    renderizarServicios();
  }

  // Portafolio: mantener opciones y datos comerciales en un solo arreglo.
  const portafolioProductos = document.querySelector("#portafolio-productos");
  if (portafolioProductos) {
    const opcionesPortafolio = [
      {
        id: "consultoria-estrategica",
        nombre: "Consultoría estratégica",
        categoria: "Consultoría",
        icono: "↗",
        descripcion: "[POR APROBAR] Descripción oficial, alcance y entregables de esta opción del portafolio.",
      },
      {
        id: "transformacion-digital",
        nombre: "Transformación digital",
        categoria: "Tecnología",
        icono: "⌘",
        descripcion: "[POR APROBAR] Descripción oficial, alcance y entregables de esta opción del portafolio.",
      },
      {
        id: "optimizacion-procesos",
        nombre: "Optimización de procesos operacionales",
        categoria: "Procesos",
        icono: "◇",
        descripcion: "[POR APROBAR] Descripción oficial, alcance y entregables de esta opción del portafolio.",
      },
      {
        id: "soluciones-ti",
        nombre: "Soluciones en tecnologías de información",
        categoria: "Tecnología",
        icono: "⌘",
        descripcion: "[POR APROBAR] Descripción oficial, alcance y entregables de esta opción del portafolio.",
      },
    ];
    const filtrosPortafolio = document.querySelector("#portafolio-filtros");
    const campoPortafolio = document.querySelector("#portafolio-busqueda");
    const ordenPortafolio = document.querySelector("#portafolio-orden");
    const textoResultados = document.querySelector("#portafolio-resultados");
    const sinResultados = document.querySelector("#portafolio-sin-resultados");
    const mensajePortafolio = document.querySelector("#portafolio-mensaje");
    const botonAbrirCarrito = document.querySelector("#abrir-carrito");
    const dialogoCarrito = document.querySelector("#dialogo-carrito");
    const botonCerrarCarrito = document.querySelector("#cerrar-carrito");
    const dialogoDetalle = document.querySelector("#dialogo-detalle-portafolio");
    const botonCerrarDetalle = document.querySelector("#cerrar-detalle-portafolio");
    const botonAgregarDesdeDetalle = document.querySelector("#agregar-desde-detalle");
    const lineasCarrito = document.querySelector("#carrito-lineas");
    const contadorCarrito = document.querySelector("#contador-carrito");
    const totalCarrito = document.querySelector("#carrito-total");
    const vacioCarrito = document.querySelector("#carrito-vacio");
    const botonWhatsApp = document.querySelector("#carrito-whatsapp");
    const carrito = new Map();
    let filtroPortafolio = "Todos";
    let opcionDetalle = null;
    let disparadorDetalle = null;
    let temporizadorMensaje = 0;

    function anunciarPortafolio(texto) {
      mensajePortafolio.textContent = texto;
      if (temporizadorMensaje) window.clearTimeout(temporizadorMensaje);
      temporizadorMensaje = window.setTimeout(() => {
        mensajePortafolio.textContent = "";
      }, 3200);
    }

    function crearBoton(texto, clase, accion, etiqueta) {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = clase;
      boton.textContent = texto;
      if (etiqueta) boton.setAttribute("aria-label", etiqueta);
      boton.addEventListener("click", accion);
      return boton;
    }

    function agregarOpcion(opcion) {
      carrito.set(opcion.id, (carrito.get(opcion.id) || 0) + 1);
      dibujarCarrito();
      anunciarPortafolio(`${opcion.nombre} se agregó a tu solicitud de cotización.`);
    }

    function mostrarDetalle(opcion, disparador) {
      opcionDetalle = opcion;
      disparadorDetalle = disparador;
      document.querySelector("#detalle-portafolio-categoria").textContent = opcion.categoria;
      document.querySelector("#detalle-portafolio-titulo").textContent = opcion.nombre;
      document.querySelector("#detalle-portafolio-descripcion").textContent = opcion.descripcion;
      if (typeof dialogoDetalle.showModal === "function") dialogoDetalle.showModal();
      else dialogoDetalle.setAttribute("open", "");
    }

    function cerrarDetalle() {
      if (typeof dialogoDetalle.close === "function") dialogoDetalle.close();
      else dialogoDetalle.removeAttribute("open");
    }

    function dibujarProductos() {
      const consulta = campoPortafolio.value.trim().toLocaleLowerCase("es");
      const coincidencias = opcionesPortafolio.filter((opcion) => {
        const coincideCategoria = filtroPortafolio === "Todos" || opcion.categoria === filtroPortafolio;
        const texto = `${opcion.nombre} ${opcion.categoria} ${opcion.descripcion}`.toLocaleLowerCase("es");
        return coincideCategoria && texto.includes(consulta);
      });
      if (ordenPortafolio.value === "nombre") {
        coincidencias.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
      } else if (ordenPortafolio.value === "nombre-desc") {
        coincidencias.sort((a, b) => b.nombre.localeCompare(a.nombre, "es"));
      }

      portafolioProductos.replaceChildren(...coincidencias.map((opcion) => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "portafolio-producto";
        const icono = document.createElement("span");
        icono.className = "portafolio-producto-icono";
        icono.setAttribute("aria-hidden", "true");
        icono.textContent = opcion.icono;
        const categoria = document.createElement("p");
        categoria.className = "portafolio-producto-categoria";
        categoria.textContent = opcion.categoria;
        const nombre = document.createElement("h3");
        nombre.textContent = opcion.nombre;
        const descripcion = document.createElement("p");
        descripcion.className = "portafolio-producto-descripcion";
        descripcion.textContent = opcion.descripcion;
        const pie = document.createElement("div");
        pie.className = "portafolio-producto-pie";
        const precio = document.createElement("span");
        precio.className = "portafolio-producto-precio";
        precio.textContent = "Cotización";
        const acciones = document.createElement("div");
        acciones.className = "portafolio-producto-acciones";
        const botonDetalle = crearBoton("Ver información", "portafolio-ver-detalle", () => {
          mostrarDetalle(opcion, botonDetalle);
        }, `Ver información de ${opcion.nombre}`);
        const botonAgregar = crearBoton("Agregar a solicitud", "portafolio-agregar", () => {
          agregarOpcion(opcion);
        }, `Agregar ${opcion.nombre} a la solicitud`);
        acciones.append(botonDetalle, botonAgregar);
        pie.append(precio, acciones);
        tarjeta.append(icono, categoria, nombre, descripcion, pie);
        return tarjeta;
      }));

      textoResultados.textContent = `${coincidencias.length} ${coincidencias.length === 1 ? "opción encontrada" : "opciones encontradas"}`;
      sinResultados.hidden = coincidencias.length > 0;
    }

    function dibujarCarrito() {
      const lineas = [...carrito.entries()]
        .map(([id, cantidad]) => ({ opcion: opcionesPortafolio.find((elemento) => elemento.id === id), cantidad }))
        .filter((linea) => linea.opcion);
      const unidades = lineas.reduce((total, linea) => total + linea.cantidad, 0);
      contadorCarrito.textContent = String(unidades);
      contadorCarrito.setAttribute("aria-label", `${unidades} ${unidades === 1 ? "opción seleccionada" : "opciones seleccionadas"}`);
      totalCarrito.textContent = String(unidades);
      vacioCarrito.hidden = lineas.length > 0;
      if (lineas.length > 0) {
        const resumen = lineas.map(({ opcion, cantidad }) => `- ${opcion.nombre} (cantidad: ${cantidad})`);
        const texto = [
          "Hola, ISTMO Empresarial. Quiero solicitar una cotización para estas opciones del portafolio:",
          ...resumen,
          "Por favor, cuéntenme sobre el alcance y los siguientes pasos.",
        ].join("\n");
        botonWhatsApp.href = `https://wa.me/573169853362?text=${encodeURIComponent(texto)}`;
        botonWhatsApp.setAttribute("aria-disabled", "false");
        botonWhatsApp.tabIndex = 0;
      } else {
        botonWhatsApp.removeAttribute("href");
        botonWhatsApp.setAttribute("aria-disabled", "true");
        botonWhatsApp.tabIndex = -1;
      }
      lineasCarrito.replaceChildren(...lineas.map(({ opcion, cantidad }) => {
        const linea = document.createElement("article");
        linea.className = "carrito-linea";
        const nombre = document.createElement("h3");
        nombre.textContent = opcion.nombre;
        const leyenda = document.createElement("p");
        leyenda.textContent = "Inversión: cotización";
        const acciones = document.createElement("div");
        acciones.className = "carrito-linea-acciones";
        const cantidadTexto = document.createElement("span");
        cantidadTexto.textContent = `Cantidad: ${cantidad}`;
        const reducir = crearBoton("−", "carrito-cantidad", () => {
          if (cantidad <= 1) carrito.delete(opcion.id);
          else carrito.set(opcion.id, cantidad - 1);
          dibujarCarrito();
        }, `Reducir cantidad de ${opcion.nombre}`);
        const aumentar = crearBoton("+", "carrito-cantidad", () => {
          carrito.set(opcion.id, cantidad + 1);
          dibujarCarrito();
        }, `Aumentar cantidad de ${opcion.nombre}`);
        const quitar = crearBoton("Quitar", "carrito-quitar", () => {
          carrito.delete(opcion.id);
          dibujarCarrito();
          anunciarPortafolio(`${opcion.nombre} se quitó de tu solicitud.`);
        });
        acciones.append(cantidadTexto, reducir, aumentar, quitar);
        linea.append(nombre, leyenda, acciones);
        return linea;
      }));
    }

    function abrirSolicitud() {
      if (typeof dialogoCarrito.showModal === "function") dialogoCarrito.showModal();
      else dialogoCarrito.setAttribute("open", "");
    }

    function cerrarSolicitud() {
      if (typeof dialogoCarrito.close === "function") dialogoCarrito.close();
      else dialogoCarrito.removeAttribute("open");
    }

    [...new Set(opcionesPortafolio.map((opcion) => opcion.categoria))].forEach((categoria) => {
      const boton = crearBoton(categoria, "portafolio-filtro", () => {
        filtroPortafolio = categoria;
        actualizarFiltros();
        dibujarProductos();
      });
      boton.dataset.categoria = categoria;
      filtrosPortafolio.appendChild(boton);
    });

    const botonTodos = crearBoton("Todos", "portafolio-filtro", () => {
      filtroPortafolio = "Todos";
      actualizarFiltros();
      dibujarProductos();
    });
    botonTodos.dataset.categoria = "Todos";
    filtrosPortafolio.prepend(botonTodos);

    function actualizarFiltros() {
      filtrosPortafolio.querySelectorAll("button").forEach((boton) => {
        boton.setAttribute("aria-pressed", String(boton.dataset.categoria === filtroPortafolio));
      });
    }

    campoPortafolio.addEventListener("input", dibujarProductos);
    ordenPortafolio.addEventListener("change", dibujarProductos);
    botonAbrirCarrito.addEventListener("click", abrirSolicitud);
    botonCerrarCarrito.addEventListener("click", cerrarSolicitud);
    botonCerrarDetalle.addEventListener("click", cerrarDetalle);
    botonAgregarDesdeDetalle.addEventListener("click", () => {
      if (!opcionDetalle) return;
      agregarOpcion(opcionDetalle);
      cerrarDetalle();
    });
    dialogoDetalle.addEventListener("click", (evento) => {
      if (evento.target === dialogoDetalle) cerrarDetalle();
    });
    dialogoDetalle.addEventListener("cancel", (evento) => {
      evento.preventDefault();
      cerrarDetalle();
    });
    dialogoDetalle.addEventListener("close", () => {
      if (disparadorDetalle && disparadorDetalle.isConnected) disparadorDetalle.focus();
    });
    dialogoCarrito.addEventListener("cancel", (evento) => {
      evento.preventDefault();
      cerrarSolicitud();
    });
    dialogoCarrito.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape" && dialogoCarrito.open) {
        evento.preventDefault();
        cerrarSolicitud();
      }
    });
    dialogoCarrito.addEventListener("close", () => botonAbrirCarrito.focus());
    dialogoCarrito.addEventListener("click", (evento) => {
      if (evento.target === dialogoCarrito) cerrarSolicitud();
    });
    dialogoDetalle.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape" && dialogoDetalle.open) {
        evento.preventDefault();
        cerrarDetalle();
      }
    });
    actualizarFiltros();
    dibujarProductos();
    dibujarCarrito();
  }

  // Filtra municipios por zona y centra Leaflet en la selección.
  const mapaElemento = document.querySelector("#map");
  if (mapaElemento) {
    const municipios = [
      { nombre: "Medellín", zona: "aburra", coordenadas: [6.2442, -75.5812] },
      { nombre: "Itagüí", zona: "aburra", coordenadas: [6.1710, -75.6114] },
      { nombre: "Envigado", zona: "aburra", coordenadas: [6.1704, -75.5866] },
      { nombre: "Sabaneta", zona: "aburra", coordenadas: [6.1515, -75.6167] },
      { nombre: "La Estrella", zona: "aburra", coordenadas: [6.1570, -75.6432] },
      { nombre: "Caldas", zona: "aburra", coordenadas: [6.0914, -75.6357] },
      { nombre: "La Unión", zona: "valle", coordenadas: [4.5322, -76.1045] },
      { nombre: "La Victoria", zona: "valle", coordenadas: [4.5248, -76.0393] },
      { nombre: "Roldanillo", zona: "valle", coordenadas: [4.4126, -76.1547] },
      { nombre: "Versalles", zona: "valle", coordenadas: [4.5746, -76.1960] },
      { nombre: "Bolívar", zona: "valle", coordenadas: [4.3383, -76.1833] },
      { nombre: "Zarzal", zona: "valle", coordenadas: [4.3946, -76.0715] },
    ];
    const zonas = [
      { id: "aburra", nombre: "Medellín y sur del Valle de Aburrá" },
      { id: "valle", nombre: "Norte del Valle del Cauca" },
    ];
    const filtrosZona = document.querySelector("#filtros-zona");
    const listaMunicipios = document.querySelector("#lista-municipios");
    const tituloMunicipios = document.querySelector("#municipios-titulo");
    let zonaActiva = "aburra";
    let mapa = null;
    const marcadores = new Map();

    if (window.L) {
      mapaElemento.replaceChildren();
      mapa = window.L.map(mapaElemento).setView([6.1846, -75.5991], 11);
      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(mapa);
      municipios.forEach((municipio) => {
        const marcador = window.L.circleMarker(municipio.coordenadas, {
          radius: 7,
          color: "#1D2940",
          weight: 2,
          fillColor: "#00B0DF",
          fillOpacity: .92,
        }).addTo(mapa);
        marcador.bindPopup(municipio.nombre);
        marcadores.set(municipio.nombre, marcador);
      });
    } else {
      console.error("No se pudo cargar Leaflet para mostrar el mapa interactivo.");
      mapaElemento.textContent = "Mapa no disponible. Comprueba tu conexión a Internet.";
      mapaElemento.classList.add("mapa-sin-conexion");
    }

    function mostrarZona(zona) {
      zonaActiva = zona;
      const zonaElegida = zonas.find((elemento) => elemento.id === zonaActiva);
      tituloMunicipios.textContent = zonaElegida.nombre;
      filtrosZona.querySelectorAll("button").forEach((boton) => {
        boton.setAttribute("aria-pressed", String(boton.dataset.zona === zonaActiva));
      });
      listaMunicipios.replaceChildren(...municipios
        .filter((municipio) => municipio.zona === zonaActiva)
        .map((municipio) => {
          const boton = document.createElement("button");
          boton.type = "button";
          boton.className = "municipio-boton";
          boton.textContent = municipio.nombre;
          boton.addEventListener("click", () => {
            const marcador = marcadores.get(municipio.nombre);
            if (!mapa || !marcador) return;
            mapa.setView(municipio.coordenadas, 13);
            marcador.openPopup();
          });
          return boton;
        }));

      if (mapa) {
        const puntos = municipios
          .filter((municipio) => municipio.zona === zonaActiva)
          .map((municipio) => municipio.coordenadas);
        mapa.fitBounds(puntos, { padding: [24, 24] });
      }
    }

    zonas.forEach((zona) => {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "filtro-zona";
      boton.dataset.zona = zona.id;
      boton.textContent = zona.nombre;
      boton.setAttribute("aria-pressed", "false");
      boton.addEventListener("click", () => mostrarZona(zona.id));
      filtrosZona.appendChild(boton);
    });
    mostrarZona(zonaActiva);
  }

  // Renderiza marcadores editoriales de ejemplo y permite buscarlos y filtrarlos.
  const blogLista = document.querySelector("#blog-lista");
  if (blogLista) {
    const articulosBlog = [
      {
        titulo: "[EJEMPLO] Planeación estratégica",
        categoria: "Estrategia",
        resumen: "[MARCADOR DE EJEMPLO: reemplazar por una sinopsis revisada y aprobada.]",
      },
      {
        titulo: "[EJEMPLO] Marketing y comunicación",
        categoria: "Marketing",
        resumen: "[MARCADOR DE EJEMPLO: reemplazar por una sinopsis revisada y aprobada.]",
      },
      {
        titulo: "[EJEMPLO] Transformación digital",
        categoria: "Tecnología",
        resumen: "[MARCADOR DE EJEMPLO: reemplazar por una sinopsis revisada y aprobada.]",
      },
      {
        titulo: "[EJEMPLO] Estrategia de logística digital",
        categoria: "Estrategia",
        resumen: "[MARCADOR DE EJEMPLO: reemplazar por una sinopsis revisada y aprobada.]",
        destacado: true,
        imagen: "../img/Brief-Branding-20261230T012551Z-1-001/Brief-Branding/Recursos%20CEO/ICE%20nodo-Digital-Estrategia%20Logistica.jpeg",
      },
    ];
    const campoBusqueda = document.querySelector("#blog-busqueda");
    const filtroCategoria = document.querySelector("#blog-categoria");
    const botonLimpiar = document.querySelector("#blog-limpiar");
    const destacado = document.querySelector("#blog-destacado");
    const sinResultados = document.querySelector("#blog-sin-resultados");
    const categoriasBlog = [...new Set(articulosBlog.map((articulo) => articulo.categoria))];

    categoriasBlog.forEach((categoria) => {
      const opcion = document.createElement("option");
      opcion.value = categoria;
      opcion.textContent = `[EJEMPLO] ${categoria}`;
      filtroCategoria.appendChild(opcion);
    });

    function crearTarjetaBlog(articulo, esDestacado = false) {
      const tarjeta = document.createElement("article");
      tarjeta.className = esDestacado ? "blog-destacado" : "blog-tarjeta";
      if (articulo.imagen) {
        const figura = document.createElement("figure");
        const imagen = document.createElement("img");
        imagen.className = "blog-ilustracion";
        imagen.src = articulo.imagen;
        imagen.alt = "Recurso visual de ejemplo del material corporativo; no representa un artículo publicado.";
        imagen.loading = "lazy";
        imagen.decoding = "async";
        figura.appendChild(imagen);
        tarjeta.appendChild(figura);
      }
      const etiqueta = document.createElement("p");
      etiqueta.className = "blog-categoria";
      etiqueta.textContent = `[EJEMPLO] ${articulo.categoria}`;
      const titulo = document.createElement("h3");
      titulo.textContent = articulo.titulo;
      const resumen = document.createElement("p");
      resumen.textContent = articulo.resumen;
      tarjeta.append(etiqueta, titulo, resumen);
      return tarjeta;
    }

    function filtrarArticulos() {
      const consulta = campoBusqueda.value.trim().toLocaleLowerCase("es");
      const categoria = filtroCategoria.value;
      const visibles = articulosBlog.filter((articulo) => {
        const coincideCategoria = categoria === "todas" || articulo.categoria === categoria;
        const texto = `${articulo.titulo} ${articulo.categoria} ${articulo.resumen}`.toLocaleLowerCase("es");
        return coincideCategoria && texto.includes(consulta);
      });
      const articuloDestacado = visibles.find((articulo) => articulo.destacado);
      destacado.replaceChildren(...(articuloDestacado ? [crearTarjetaBlog(articuloDestacado, true)] : []));
      blogLista.replaceChildren(...visibles
        .filter((articulo) => !articulo.destacado)
        .map((articulo) => crearTarjetaBlog(articulo)));
      sinResultados.hidden = visibles.length > 0;
    }

    campoBusqueda.addEventListener("input", filtrarArticulos);
    filtroCategoria.addEventListener("change", filtrarArticulos);
    botonLimpiar.addEventListener("click", () => {
      campoBusqueda.value = "";
      filtroCategoria.value = "todas";
      filtrarArticulos();
      campoBusqueda.focus();
    });
    filtrarArticulos();
  }

  // Carrusel sencillo que no presenta citas ni atribuciones inventadas.
  const carrusel = document.querySelector("#carrusel-testimonios");
  if (carrusel) {
    const casos = [
      { nombre: "CEIPA Solvers Lab", texto: "[PENDIENTE: testimonio real y autorización de publicación.]" },
      { nombre: "TdeA", texto: "[PENDIENTE: testimonio real y autorización de publicación.]" },
      { nombre: "Uniremington", texto: "[PENDIENTE: testimonio real y autorización de publicación.]" },
    ];
    const diapositivas = carrusel.querySelector(".testimonios-diapositivas");
    const botonAnterior = carrusel.querySelector("[data-anterior]");
    const botonSiguiente = carrusel.querySelector("[data-siguiente]");
    const botonPausa = carrusel.querySelector("[data-pausa]");
    let indiceActual = 0;
    let temporizador = 0;
    let pausado = movimientoReducido;
    let focoActivo = false;
    let punteroEncima = false;

    casos.forEach((caso, indice) => {
      const diapositiva = document.createElement("article");
      diapositiva.className = "testimonio-diapositiva";
      diapositiva.setAttribute("role", "group");
      diapositiva.setAttribute("aria-roledescription", "diapositiva");
      diapositiva.setAttribute("aria-label", `${indice + 1} de ${casos.length}`);
      diapositiva.hidden = indice !== 0;
      diapositiva.innerHTML = `<p>${caso.texto}</p><h3>${caso.nombre}</h3>`;
      diapositivas.appendChild(diapositiva);
    });

    function mostrarDiapositiva(indice, cambioManual = false) {
      indiceActual = (indice + casos.length) % casos.length;
      diapositivas.querySelectorAll(".testimonio-diapositiva").forEach((diapositiva, posicion) => {
        diapositiva.hidden = posicion !== indiceActual;
      });
      diapositivas.setAttribute("aria-live", cambioManual ? "polite" : "off");
    }

    function actualizarPausa() {
      botonPausa.textContent = pausado ? "Reanudar carrusel" : "Pausar carrusel";
      botonPausa.setAttribute("aria-pressed", String(pausado));
      if (temporizador) window.clearInterval(temporizador);
      temporizador = pausado || focoActivo || punteroEncima
        ? 0
        : window.setInterval(() => mostrarDiapositiva(indiceActual + 1), 7000);
    }

    botonAnterior.addEventListener("click", () => mostrarDiapositiva(indiceActual - 1, true));
    botonSiguiente.addEventListener("click", () => mostrarDiapositiva(indiceActual + 1, true));
    botonPausa.addEventListener("click", () => {
      pausado = !pausado;
      actualizarPausa();
    });
    carrusel.addEventListener("keydown", (evento) => {
      if (evento.key === "ArrowLeft") mostrarDiapositiva(indiceActual - 1, true);
      if (evento.key === "ArrowRight") mostrarDiapositiva(indiceActual + 1, true);
    });
    carrusel.addEventListener("mouseenter", () => {
      punteroEncima = true;
      actualizarPausa();
    });
    carrusel.addEventListener("mouseleave", () => {
      punteroEncima = false;
      actualizarPausa();
    });
    carrusel.addEventListener("focusin", () => {
      focoActivo = true;
      actualizarPausa();
    });
    carrusel.addEventListener("focusout", (evento) => {
      if (evento.relatedTarget && carrusel.contains(evento.relatedTarget)) return;
      focoActivo = false;
      actualizarPausa();
    });
    actualizarPausa();
  }

  // Valida y compone el mensaje para abrir la conversación en WhatsApp.
  const formulario = document.querySelector("#formulario-contacto");
  if (formulario) {
    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      if (!formulario.reportValidity()) return;

      const datos = new FormData(formulario);
      const mensaje = [
        "Hola, ISTMO Empresarial. Quiero conversar sobre un proyecto.",
        `Nombre: ${datos.get("nombre")}`,
        `Correo: ${datos.get("correo")}`,
        `Teléfono: ${datos.get("telefono")}`,
        `Servicio de interés: ${datos.get("area")}`,
        `Mensaje: ${datos.get("mensaje")}`,
        "Autorización de tratamiento de datos: Sí.",
      ].join("\n");
      window.location.assign(`https://wa.me/573169853362?text=${encodeURIComponent(mensaje)}`);
    });
    const servicioSeleccionado = new URLSearchParams(window.location.search).get("servicio");
    const selectorServicio = formulario.querySelector("#contacto-area");
    if (servicioSeleccionado && Array.from(selectorServicio.options).some((opcion) => opcion.value === servicioSeleccionado)) {
      selectorServicio.value = servicioSeleccionado;
    }
  }
})();
