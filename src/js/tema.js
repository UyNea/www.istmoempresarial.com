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
