/* =========================================================
   alertas-sweetalert.js · SweetAlert2 con la paleta del proyecto
   ========================================================= */
(() => {
  const Alerta = Swal.mixin({
    background: "#1f1a31",
    color: "#f4f1ff",
    confirmButtonColor: "#9b4dff",
    iconColor: "#ffd23f",
    backdrop: "rgba(20, 17, 31, 0.8)",
    customClass: { popup: "swal-experimento" },
  });

  const elegir = (lista) => lista[Math.floor(Math.random() * lista.length)];

  /* ---------- FALLO: se cierra solo para no frenar el juego ---------- */
  const mensajesFallo = [
    "Tu memoria murió joven. Reencarnando…",
    "Las neuronas pidieron vacaciones. Sin goce de sueldo.",
    "Se registra el deceso del hilo de pensamiento.",
    "Ni el 97 % lo habría salvado. Nueva secuencia.",
    "La ciencia lo lamenta. La ciencia también se ríe.",
  ];

  Juego.hooks.alFallar = async (estado) => {
    const r = await Alerta.fire({
      icon: "error",
      iconColor: "#e63946",
      title: `Fallo en la ronda ${estado.ronda}`,
      html: `${elegir(mensajesFallo)}<br><br><strong>¿Te rindes?</strong>`,
      showDenyButton: true,
      confirmButtonText: "No, otra vez",
      denyButtonText: "Sí, me rindo",
      denyButtonColor: "#e63946",
      allowOutsideClick: false,
    });
    if (r.isDenied)
      await Alerta.fire({
        icon: "warning",
        title: "Me rindo",
        text: elegir(mensajesRendicion),
        confirmButtonText: "Reencarnar",
        confirmButtonColor: "#e63946",
        allowOutsideClick: false,
      });
  };

  /* ---------- ME RINDO ---------- */
  const mensajesRendicion = [
    "Sujeto abandona el experimento. Se le declara cerebro sin Wifi para efectos científicos.",
    "Bandera blanca detectada. La ciencia no juzga, solo anota.",
    "Rendirse también es una forma de memoria: recuerdas que duele.",
  ];

  Juego.hooks.alRendirse = () =>
    Alerta.fire({
      icon: "warning",
      title: "Me rindo",
      text: elegir(mensajesRendicion),
      confirmButtonText: "Pedir Solidaridad",
      confirmButtonColor: "#e63946",
      allowOutsideClick: false,
    });

  /* ---------- VICTORIA: aviso discreto para no tapar la tarjeta ---------- */
  Juego.hooks.alGanar = (estado) =>
    Alerta.fire({
      toast: true,
      position: "top",
      icon: "success",
      iconColor: "#ffd23f",
      title: `Experimento superado en ${estado.intentos} intento(s)`,
      showConfirmButton: true,
      confirmButtonText: "Cerrar",
    });
})();
