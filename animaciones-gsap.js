/* =========================================================
   animaciones-gsap.js · Solo animación (GSAP). Se enchufa a Juego.hooks
   ========================================================= */
(() => {
  const COLORES = ['#e63946', '#1d70f5', '#ffd23f', '#9b4dff'];
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Promesa que se resuelve al terminar el tween (evita devolver el tween directo)
  const fin = (fn) => new Promise((ok) => fn(ok));

  /* ---------- Entrada de la pantalla de inicio ---------- */
  function entradaInicio() {
    if (quieto) return;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('#pantalla-inicio', { opacity: 0, y: 40, duration: 0.8 })
      .from('#pantalla-inicio .etiqueta', { opacity: 0, letterSpacing: '0.8em', duration: 0.8 }, '<')
      .from('#pantalla-inicio .aviso', { opacity: 0, y: 15, duration: 0.5 }, '-=0.3')
      .from('#btn-empezar', { opacity: 0, scale: 0.8, duration: 0.5, ease: 'back.out(2)' }, '-=0.2');
    // Pulso suave del botón para llamar la atención
    gsap.to('#btn-empezar', { scale: 1.05, duration: 0.9, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.5 });
  }

  /* ---------- Confeti con la paleta ---------- */
  function confeti(cantidad = 90) {
    for (let n = 0; n < cantidad; n++) {
      const p = document.createElement('div');
      document.body.appendChild(p);
      gsap.set(p, {
        position: 'fixed', top: '35%', left: '50%', zIndex: 9999, pointerEvents: 'none',
        width: gsap.utils.random(6, 12), height: gsap.utils.random(10, 18),
        background: gsap.utils.random(COLORES), borderRadius: 2,
      });
      gsap.to(p, {
        x: gsap.utils.random(-500, 500),
        y: gsap.utils.random(-300, 500),
        rotation: gsap.utils.random(-720, 720),
        opacity: 0,
        duration: gsap.utils.random(1.6, 2.8),
        ease: 'power2.out',
        onComplete: () => p.remove(),
      });
    }
  }

  /* ---------- Conexión a los ganchos ---------- */
  function conectar() {
    const h = Juego.hooks;
    const alertaFallar = h.alFallar;
    const alertaGanar = h.alGanar;

    h.alEmpezar = () => {
      gsap.killTweensOf('#btn-empezar');
      if (quieto) return;
      return fin((ok) =>
        gsap.from('#pantalla-juego', { opacity: 0, y: 30, duration: 0.5, ease: 'power2.out', onComplete: ok })
      );
    };

    h.alNuevaRonda = () => {
      if (quieto) return;
      gsap.fromTo('#ronda', { scale: 1.8, color: '#ffd23f' },
        { scale: 1, color: '#f4f1ff', duration: 0.5, ease: 'back.out(2)' });
    };

    // Fallo: sacudida del tablero + destello rojo, sin esperar a la alerta
    h.alFallar = (estado) => {
      if (!quieto) {
        gsap.fromTo('#tablero', { x: -14 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.15)' });
        gsap.fromTo('body', { backgroundColor: '#3a0f16' },
          { backgroundColor: '#14111f', duration: 0.8, clearProps: 'backgroundColor' });
      }
      return alertaFallar(estado);
    };

    // Victoria: tarjeta con rebote, foto girando y confeti
    h.alGanar = (estado) => {
      if (!quieto) {
        const tl = gsap.timeline();
        tl.from('#tarjeta-final', { opacity: 0, scale: 0.6, y: 60, duration: 0.8, ease: 'back.out(1.7)' })
          .from('#tarjeta-final .foto', { rotation: -360, scale: 0, duration: 0.9, ease: 'back.out(2)' }, '-=0.4')
          .from('#tarjeta-final .mensaje, #tarjeta-final .firma', { opacity: 0, y: 20, stagger: 0.25, duration: 0.5 }, '-=0.3');
        confeti();
        setTimeout(() => confeti(60), 900);
      }
      return alertaGanar(estado);
    };
  }

  entradaInicio();
  // Espera a que todos los scripts carguen para envolver los ganchos de las alertas
  window.addEventListener('load', conectar);
})();