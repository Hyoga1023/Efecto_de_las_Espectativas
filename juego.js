/* =========================================================
   juego.js · Lógica + sonido (Web Audio). Sin GSAP ni SweetAlert2.
   ========================================================= */
window.Juego = (() => {
  const META = 10;
  const NOTAS = [261.63, 329.63, 392.0, 523.25]; // rojo, azul, amarillo, violeta

  const $ = (id) => document.getElementById(id);
  const pads = [...document.querySelectorAll('.pad')];
  const tablero = $('tablero');
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  const estado = {
    secuencia: [], paso: 0, ronda: 0, intentos: 1,
    aceptaEntrada: false, activo: false, token: 0,
  };

  // Ganchos: animaciones-gsap.js y alertas-sweetalert.js los reemplazan
  const vacio = async () => {};
  const hooks = {
    alEmpezar: vacio, alNuevaRonda: vacio,
    alFallar: vacio, alRendirse: vacio, alGanar: vacio,
  };

  /* ---------- AUDIO ---------- */
  let ctx;
  const audio = () => ctx || (ctx = new (window.AudioContext || window.webkitAudioContext)());

  function tono(freq, dur = 0.3, tipo = 'sine', vol = 0.25) {
    const c = audio();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = tipo;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
  }

  /* ---------- TABLERO ---------- */
  async function destello(i, ms) {
    pads[i].classList.add('encendido');
    tono(NOTAS[i], ms / 1000 + 0.05);
    await espera(ms);
    pads[i].classList.remove('encendido');
  }

  function actualizarHud() {
    $('ronda').textContent = estado.ronda;
    $('meta').textContent = META;
    $('intentos').textContent = estado.intentos;
  }

  async function reproducir() {
    const mio = ++estado.token; // si cambia, esta reproducción se cancela
    estado.aceptaEntrada = false;
    tablero.classList.add('bloqueado');
    $('estado').textContent = 'Mira la secuencia…';
    await espera(700);
    const ms = Math.max(280, 600 - estado.ronda * 30);
    for (const i of estado.secuencia) {
      if (mio !== estado.token) return;
      await destello(i, ms);
      await espera(180);
    }
    if (mio !== estado.token) return;
    estado.paso = 0;
    estado.aceptaEntrada = true;
    tablero.classList.remove('bloqueado');
    $('estado').textContent = 'Tu turno';
  }

  /* ---------- FLUJO ---------- */
  async function nuevaRonda() {
    estado.secuencia.push(Math.floor(Math.random() * 4));
    estado.ronda = estado.secuencia.length;
    actualizarHud();
    await hooks.alNuevaRonda(estado);
    await reproducir();
  }

  function reiniciar() {
    estado.secuencia = [];
    estado.intentos++;
    nuevaRonda(); // secuencia nueva al azar
  }

  async function pulsar(i) {
    if (!estado.aceptaEntrada) return;
    destello(i, 180);
    if (i !== estado.secuencia[estado.paso]) return fallar();
    estado.paso++;
    if (estado.paso === estado.secuencia.length) {
      estado.aceptaEntrada = false;
      if (estado.ronda === META) return ganar();
      await espera(600);
      nuevaRonda();
    }
  }

  async function fallar() {
    estado.aceptaEntrada = false;
    tono(110, 0.6, 'sawtooth');
    await hooks.alFallar(estado);
    reiniciar();
  }

  async function rendirse() {
    if (!estado.activo) return;
    estado.token++; // corta la reproducción si estaba en curso
    estado.aceptaEntrada = false;
    await hooks.alRendirse(estado);
    reiniciar();
  }

  async function ganar() {
    estado.activo = false;
    NOTAS.forEach((f, k) => setTimeout(() => tono(f, 0.5), k * 160));
    $('pantalla-juego').classList.add('oculto');
    $('tarjeta-final').classList.remove('oculto');
    await hooks.alGanar(estado);
  }

  /* ---------- EVENTOS ---------- */
  $('btn-empezar').addEventListener('click', async () => {
    audio().resume(); // el navegador exige un clic para activar el audio
    estado.activo = true;
    $('pantalla-inicio').classList.add('oculto');
    $('pantalla-juego').classList.remove('oculto');
    await hooks.alEmpezar(estado);
    nuevaRonda();
  });

  pads.forEach((p) => p.addEventListener('click', () => pulsar(+p.dataset.i)));
  $('btn-rendirse').addEventListener('click', rendirse);

  document.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '4') pulsar(+e.key - 1);
  });

  return { hooks, estado, META };
})();