// app.js — La habitación cálida que respira.
// Todo generado en el navegador: luz, brasas, agua y sonido sin archivos.
// Las ilustraciones anime se intuyen bajo la penumbra; manda la habitación.
(function () {
    'use strict';
    const S = window.Santuario;
    const $ = (id) => document.getElementById(id);
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ahora = new Date();
    // Ritmo vivo: cero esperas obligadas. La calma se ofrece, nunca se impone.
    const VACIO = S.RITMO.vacioMs;
    const espera = (ms) => new Promise((r) => setTimeout(r, reducido ? Math.min(ms, 300) : ms));

    // ---------- Memoria local: solo en este dispositivo ----------
    const memoria = {};
    function leer(clave, defecto) {
        try {
            const v = localStorage.getItem('calidez-' + clave);
            return v === null ? defecto : JSON.parse(v);
        } catch (e) { return clave in memoria ? memoria[clave] : defecto; }
    }
    function guardar(clave, valor) {
        memoria[clave] = valor;
        try { localStorage.setItem('calidez-' + clave, JSON.stringify(valor)); } catch (e) { /* memoria basta */ }
    }

    let faroles = S.sanearFaroles(leer('faroles', []));
    let favoritos = S.sanearFavoritos(leer('favoritos', []));
    let diario = S.sanearDiario(leer('diario', []));
    let sellos = S.sanearSellos(leer('sellos', []));
    const ultimaVisita = leer('ultima-visita', null);
    const saludo = S.saludoRegreso(ultimaVisita, ahora);
    if (saludo) { const el = $('saludo-regreso'); el.textContent = saludo; el.hidden = false; }

    // ---------- Temperatura de la luz según la hora real ----------
    const luz = S.temperaturaLuz(ahora);
    document.documentElement.style.setProperty('--foco', luz.foco);
    document.documentElement.style.setProperty('--foco-brasa', luz.brasa);

    // ---------- Fondos anime atenuados por estación ----------
    const FONDOS = {
        umbral: 'umbral-torii', luz: 'umbral-torii', agua: 'estanque-koi',
        fuego: 'faroles-noche', silencio: 'faroles-noche',
        palabra: 'jardin-invierno', sello: 'umbral-torii'
    };
    const movil = window.matchMedia('(max-width: 700px)').matches;
    function ponerFondo(clave) {
        const base = FONDOS[clave] || 'umbral-torii';
        $('fondo-anime').style.backgroundImage =
            'url(assets/' + base + (movil ? '-movil' : '') + '.webp)';
    }
    // Parallax de luz 0.3 al hacer scroll (la habitación se desplaza con inercia)
    let scrollSuave = 0;
    window.addEventListener('scroll', () => {
        if (reducido) return;
        const destino = window.scrollY * 0.3;
        const paso = () => {
            scrollSuave += (destino - scrollSuave) * 0.06;
            $('fondo-anime').style.transform = 'translateY(' + (-scrollSuave * 0.2) + 'px)';
            if (Math.abs(destino - scrollSuave) > 0.5) requestAnimationFrame(paso);
        };
        requestAnimationFrame(paso);
    }, { passive: true });

    // ---------- Vela virtual: sigue la mano con inercia ----------
    const vela = $('vela');
    let velaX = innerWidth / 2, velaY = innerHeight / 2, manoX = velaX, manoY = velaY;
    window.addEventListener('pointermove', (e) => { manoX = e.clientX; manoY = e.clientY; }, { passive: true });
    (function seguirVela() {
        velaX += (manoX - velaX) * 0.08; // lerp: la llama llega un poco después
        velaY += (manoY - velaY) * 0.08;
        vela.style.transform = 'translate(' + (velaX - 7) + 'px,' + (velaY - 7) + 'px)';
        requestAnimationFrame(seguirVela);
    })();

    // ---------- Brasas flotantes: máximo 25, muy lentas ----------
    const lienzoBrasas = $('brasas');
    const ctxB = lienzoBrasas.getContext('2d');
    let brasas = [];
    function dimensionarBrasas() {
        lienzoBrasas.width = innerWidth; lienzoBrasas.height = innerHeight;
        const total = reducido ? 0 : 25;
        brasas = Array.from({ length: total }, () => ({
            x: Math.random() * innerWidth, y: Math.random() * innerHeight,
            r: 0.8 + Math.random() * 1.8, v: 0.12 + Math.random() * 0.16, // ~0.2 px/frame
            deriva: (Math.random() - 0.5) * 0.08, vida: Math.random()
        }));
    }
    dimensionarBrasas();
    window.addEventListener('resize', dimensionarBrasas);
    (function animarBrasas() {
        requestAnimationFrame(animarBrasas);
        if (reducido || document.hidden || !document.body.classList.contains('encendido')) return;
        ctxB.clearRect(0, 0, lienzoBrasas.width, lienzoBrasas.height);
        for (const b of brasas) {
            b.y -= b.v; b.x += b.deriva; b.vida += 0.002;
            if (b.y < -6) { b.y = innerHeight + 6; b.x = Math.random() * innerWidth; }
            const alfa = 0.25 + 0.45 * Math.abs(Math.sin(b.vida * Math.PI));
            ctxB.beginPath(); ctxB.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctxB.fillStyle = 'rgba(255,180,105,' + alfa.toFixed(3) + ')'; ctxB.fill();
        }
    })();

    // ---------- Audio: pad cálido, aire de habitación, fuego, koto susurro ----------
    let audio = null, master = null, fuegoGain = null, kotoTimer = null, sonidoActivo = false;
    function ruidoBuffer(ctx, marron) {
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
        const datos = buffer.getChannelData(0);
        let ultimo = 0;
        for (let i = 0; i < datos.length; i++) {
            const blanco = Math.random() * 2 - 1;
            if (marron) { ultimo = (ultimo + 0.02 * blanco) / 1.02; datos[i] = ultimo * 3.2; }
            else datos[i] = blanco;
        }
        return buffer;
    }
    function crearAudio() {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain(); master.gain.value = 0; // sube despacio a ~0.04
        const comp = ctx.createDynamicsCompressor();
        master.connect(comp); comp.connect(ctx.destination);
        // Reverberación de habitación sagrada, generada
        const reverb = ctx.createConvolver();
        const impulso = ctx.createBuffer(2, ctx.sampleRate * 3.8, ctx.sampleRate);
        for (let c = 0; c < 2; c++) {
            const d = impulso.getChannelData(c);
            for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.6);
        }
        reverb.buffer = impulso;
        const reverbGain = ctx.createGain(); reverbGain.gain.value = 0.5;
        reverb.connect(reverbGain); reverbGain.connect(master);
        // Pad senoidal desafinado: 110 / 110.6 / 165 Hz + paso bajo
        const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 520;
        filtro.connect(master); filtro.connect(reverb);
        [110, 110.6, 165].forEach((f, i) => {
            const osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = f;
            const g = ctx.createGain(); g.gain.value = i === 2 ? 0.16 : 0.3;
            const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05 + i * 0.017;
            const lfoG = ctx.createGain(); lfoG.gain.value = 0.08;
            lfo.connect(lfoG); lfoG.connect(g.gain);
            osc.connect(g); g.connect(filtro); osc.start(); lfo.start();
        });
        // Aire de habitación: ruido marrón filtrado a 400 Hz
        const aire = ctx.createBufferSource(); aire.buffer = ruidoBuffer(ctx, true); aire.loop = true;
        const aireFiltro = ctx.createBiquadFilter(); aireFiltro.type = 'lowpass'; aireFiltro.frequency.value = 400;
        const aireGain = ctx.createGain(); aireGain.gain.value = 0.5;
        aire.connect(aireFiltro); aireFiltro.connect(aireGain); aireGain.connect(master); aire.start();
        // Fuego lejano: crepitación suave, solo en la estación de la noche
        const fuego = ctx.createBufferSource(); fuego.buffer = ruidoBuffer(ctx, false); fuego.loop = true;
        const fuegoFiltro = ctx.createBiquadFilter(); fuegoFiltro.type = 'lowpass'; fuegoFiltro.frequency.value = 900;
        fuegoGain = ctx.createGain(); fuegoGain.gain.value = 0;
        fuego.connect(fuegoFiltro); fuegoFiltro.connect(fuegoGain); fuegoGain.connect(master); fuego.start();
        return { ctx, reverb };
    }
    function notaKoto(grado, volumen) {
        if (!audio || !sonidoActivo) return;
        const { ctx, reverb } = audio;
        const freq = S.frecuenciaNota(grado, 0);
        const dur = 2.4, buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
        const d = buffer.getChannelData(0);
        const periodo = Math.round(ctx.sampleRate / freq);
        for (let i = 0; i < periodo; i++) d[i] = Math.random() * 2 - 1;
        for (let i = periodo; i < d.length; i++) d[i] = 0.996 * 0.5 * (d[i - periodo] + d[i - periodo + 1]);
        const fuente = ctx.createBufferSource(); fuente.buffer = buffer;
        const g = ctx.createGain(); g.gain.value = volumen || 0.10; // susurro, no concierto
        fuente.connect(g); g.connect(master); g.connect(reverb); fuente.start();
    }
    function campana(freq, volumen, duracion) {
        if (!audio || !sonidoActivo) return;
        const { ctx, reverb } = audio;
        [1, 2.76, 5.4].forEach((mult, i) => {
            const osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = (freq || 196) * mult;
            const g = ctx.createGain();
            g.gain.setValueAtTime((volumen || 0.16) / (i + 1), ctx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (duracion || 5));
            osc.connect(g); g.connect(master); g.connect(reverb);
            osc.start(); osc.stop(ctx.currentTime + (duracion || 5));
        });
    }
    function susurroPapel() {
        if (!audio || !sonidoActivo) return;
        const { ctx } = audio;
        const fuente = ctx.createBufferSource(); fuente.buffer = ruidoBuffer(ctx, false);
        const filtro = ctx.createBiquadFilter(); filtro.type = 'bandpass'; filtro.frequency.value = 2600;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12); // 120 ms
        fuente.connect(filtro); filtro.connect(g); g.connect(master);
        fuente.start(); fuente.stop(ctx.currentTime + 0.14);
    }
    function golpeSello() {
        if (!audio || !sonidoActivo) return;
        const { ctx, reverb } = audio;
        const osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = 82;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.5, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
        osc.connect(g); g.connect(master); g.connect(reverb);
        osc.start(); osc.stop(ctx.currentTime + 0.75);
    }
    let gradoKoto = 4;
    function programarKoto() {
        clearTimeout(kotoTimer);
        if (!sonidoActivo) return;
        kotoTimer = setTimeout(() => {
            gradoKoto = Math.max(0, Math.min(9, gradoKoto + [ -2, -1, 1, 2 ][Math.floor(Math.random() * 4)]));
            notaKoto(gradoKoto, 0.07);
            programarKoto();
        }, 5000 + Math.random() * 6000); // notas que acompañan sin dormirse
    }
    function fijarSonido(activo) {
        sonidoActivo = activo;
        $('btn-sonido').textContent = activo ? '🔊' : '🔇';
        $('btn-sonido').setAttribute('aria-pressed', String(activo));
        if (audio) {
            audio.ctx.resume();
            master.gain.cancelScheduledValues(audio.ctx.currentTime);
            master.gain.linearRampToValueAtTime(activo ? 0.04 : 0, audio.ctx.currentTime + 0.8);
        }
        if (fuegoGain && audio) {
            fuegoGain.gain.linearRampToValueAtTime(
                actual === 'fuego' && activo ? 0.05 : 0, audio.ctx.currentTime + 1);
        }
        programarKoto();
    }
    $('btn-sonido').addEventListener('click', () => {
        if (!audio) audio = crearAudio();
        fijarSonido(!sonidoActivo);
    });
    document.addEventListener('visibilitychange', () => {
        if (!audio) return;
        if (document.hidden) audio.ctx.suspend(); else if (sonidoActivo) audio.ctx.resume();
    });

    // ---------- Typewriter respiratorio ----------
    async function escribir(el, texto) {
        if (reducido) { el.textContent = texto; return; }
        el.textContent = '';
        let completar = false;
        const alTocar = () => { completar = true; };
        el.addEventListener('pointerdown', alTocar, { once: true });
        el.title = 'Toca para verlo completo';
        for (const caracter of texto) {
            if (completar) break;
            el.textContent += caracter;
            let pausa = S.RITMO.typewriterMs + Math.random() * 8; // ágil, como una mano viva
            if (caracter === ',' || caracter === ';') pausa = 90;
            if (caracter === '.' || caracter === ':') pausa = 140;
            await espera(pausa);
        }
        el.textContent = texto;
        el.removeEventListener('pointerdown', alTocar);
    }

    // ---------- Estaciones: fade cruzado, nunca cortes ----------
    const CLAVES = S.ESTACIONES_RITO.map((e) => e.clave);
    let actual = 'umbral';
    let rutaActual = CLAVES.slice(); // cambia según puerta o carga escuchada
    const puntos = document.querySelector('.puntos');
    CLAVES.forEach((clave) => {
        const b = document.createElement('button');
        b.type = 'button'; b.dataset.clave = clave;
        b.textContent = S.ESTACIONES_RITO.find((e) => e.clave === clave).nombre.replace('El ', '').replace('La ', '');
        if (sellos.includes(clave)) b.classList.add('sellado');
        b.addEventListener('click', () => irA(clave));
        puntos.appendChild(b);
    });
    function marcarPuntos() {
        puntos.querySelectorAll('button').forEach((b) => {
            b.setAttribute('aria-current', String(b.dataset.clave === actual));
            b.classList.toggle('sellado', sellos.includes(b.dataset.clave));
        });
        $('btn-sello').classList.toggle('sellado', sellos.includes(actual));
        $('btn-siguiente').textContent =
            actual === 'sello' ? 'volver al umbral' : 'seguir →';
        const progreso = S.progresoEstaciones(sellos, actual);
        $('progreso-relleno').style.width = progreso.porcentaje + '%';
        $('progreso-texto').textContent = progreso.hechas + ' de ' + progreso.total +
            ' estaciones selladas · ' + S.ESTACIONES_RITO.find((e) => e.clave === actual).gesto;
        if (fuegoGain && audio) {
            fuegoGain.gain.linearRampToValueAtTime(
                actual === 'fuego' && sonidoActivo ? 0.05 : 0, audio.ctx.currentTime + 1);
        }
    }
    async function irA(clave) {
        if (clave === actual || !CLAVES.includes(clave)) return;
        const saliente = document.querySelector('.estacion[data-clave="' + actual + '"]');
        const entrante = document.querySelector('.estacion[data-clave="' + clave + '"]');
        saliente.classList.add('saliendo');
        susurroPapel();
        await espera(reducido ? 250 : S.RITMO.transicionMs);
        saliente.hidden = true; saliente.classList.remove('saliendo', 'activa');
        entrante.hidden = false; entrante.classList.add('activa', 'saliendo');
        actual = clave; ponerFondo(clave); marcarPuntos();
        requestAnimationFrame(() => entrante.classList.remove('saliendo'));
        window.scrollTo({ top: 0, behavior: reducido ? 'auto' : 'smooth' });
        prepararEstacion(clave);
        if (clave === 'fuego') pintarFaroles();
        if (clave === 'palabra') pintarDiario();
        if (clave === 'sello') $('frase-salida').textContent = S.fraseSalida(new Date());
    }
    $('btn-siguiente').addEventListener('click', () => {
        const i = rutaActual.indexOf(actual);
        irA(rutaActual[(i + 1) % rutaActual.length]);
    });

    // ---------- El sello: un gesto, sin recompensa ----------
    $('btn-sello').addEventListener('click', () => {
        const btn = $('btn-sello');
        btn.classList.add('presionado');
        if (navigator.vibrate) navigator.vibrate([15]);
        golpeSello();
        sellos = S.presionarSello(sellos, actual);
        guardar('sellos', sellos);
        setTimeout(() => { btn.classList.remove('presionado'); marcarPuntos(); }, 380);
    });

    // ---------- Introspección completa: solo en «Cuéntale tu carga» ----------
    // Leer → respirar → pregunta → oración, en versión ágil: todo visible
    // de una vez, sin vacíos obligados. Las estaciones tienen su propio
    // gesto y no repiten este método.
    async function pintarIntrospeccion(caja, v) {
        const token = (caja._token = (caja._token || 0) + 1);
        caja.innerHTML = '';
        const texto = document.createElement('blockquote'); texto.className = 'versiculo';
        const ref = document.createElement('p'); ref.className = 'referencia'; ref.textContent = v.referencia;
        const respiro = document.createElement('p'); respiro.className = 'pregunta';
        respiro.textContent = 'inhala… «' + v.inhala + '» · exhala… «' + v.exhala + '»';
        const pq = document.createElement('p'); pq.className = 'pregunta'; pq.textContent = v.pregunta;
        const area = document.createElement('textarea');
        area.className = 'respuesta'; area.maxLength = S.MAX_RESPUESTA;
        area.placeholder = 'Si quieres, escríbelo aquí. Solo tú lo verás.';
        area.setAttribute('aria-label', 'Tu reflexión privada');
        const btnGuardar = document.createElement('button');
        btnGuardar.type = 'button'; btnGuardar.className = 'sereno'; btnGuardar.textContent = 'guardar en mi diario';
        const aviso = document.createElement('p'); aviso.className = 'nota'; aviso.setAttribute('aria-live', 'polite');
        btnGuardar.addEventListener('click', () => {
            if (!area.value.trim()) { aviso.textContent = 'El silencio también es respuesta.'; return; }
            diario = S.agregarDiario(diario, v.id, area.value, new Date().toISOString());
            guardar('diario', diario); area.value = '';
            aviso.textContent = 'Guardado en tu diario del alma.';
            pintarDiario();
        });
        const po = document.createElement('p'); po.className = 'oracion'; po.textContent = v.oracion;
        const btnFav = document.createElement('button');
        btnFav.type = 'button'; btnFav.className = 'sereno';
        const pintarFav = () => {
            btnFav.textContent = favoritos.includes(v.id) ? '♥ guardado' : '♡ guardar este versículo';
            btnFav.setAttribute('aria-pressed', String(favoritos.includes(v.id)));
        };
        btnFav.addEventListener('click', () => {
            favoritos = S.alternarFavorito(favoritos, v.id);
            guardar('favoritos', favoritos); pintarFav(); pintarDiario();
            notaKoto(8, 0.07);
        });
        pintarFav();
        caja.append(texto, ref, respiro, pq, area, btnGuardar, aviso, po, btnFav);
        await escribir(texto, v.texto); // ágil y completable al tocar
        if (caja._token !== token) return;
    }

    // ---------- Cada estación, su propio gesto ----------
    const preparadas = new Set();
    function prepararEstacion(clave) {
        if (clave === 'luz') prepararLuz();
        if (clave === 'agua') prepararAgua();
        if (clave === 'fuego') prepararFuego();
        if (clave === 'palabra') prepararPalabra();
        if (clave === 'sello' && !preparadas.has('sello')) {
            preparadas.add('sello');
            const v = S.versiculoEstacion('sello');
            $('sello-texto').textContent = v.texto;
            $('sello-referencia').textContent = v.referencia;
            $('sello-pregunta').textContent = v.pregunta;
        }
    }

    // La Luz: tocar el amanecer abre rayos y revela frases del salmo.
    let rayosAbiertos = 0;
    function prepararLuz() {
        if (preparadas.has('luz')) return;
        preparadas.add('luz');
        const v = S.versiculoEstacion('luz');
        const frases = S.frasesAmanecer(v);
        $('luz-referencia').textContent = v.referencia;
        $('luz-pregunta').textContent = v.pregunta;
        $('sol-amanecer').addEventListener('click', () => {
            if (rayosAbiertos >= frases.length) { notaKoto(9, 0.08); return; }
            const frase = document.createElement('p');
            frase.className = 'frase-amanecer';
            frase.textContent = frases[rayosAbiertos];
            $('frases-amanecer').appendChild(frase);
            rayosAbiertos += 1;
            $('rayos-luz').style.setProperty('--rayos', rayosAbiertos);
            $('sol-amanecer').style.setProperty('--amanecer', rayosAbiertos / frases.length);
            notaKoto(3 + rayosAbiertos * 2, 0.1); // cada rayo, una nota más alta
            if (navigator.vibrate) navigator.vibrate([10]);
            if (rayosAbiertos >= frases.length) {
                $('sol-amanecer').classList.add('amanecido');
                $('sol-amanecer').querySelector('.sol-texto').textContent = 'ya amaneció ☀';
                $('luz-referencia').hidden = false;
                $('luz-pregunta').hidden = false;
                campana(392, 0.1, 4);
            }
        });
    }

    // El Agua: arrastrar crea corriente, los koi se reúnen en el centro.
    let koi = [], corriente = null, aguaRevelada = false;
    function prepararAgua() {
        if (preparadas.has('agua')) return;
        preparadas.add('agua');
        dimensionarEstanque();
        const v = S.versiculoEstacion('agua');
        $('agua-texto').textContent = v.texto;
        $('agua-referencia').textContent = v.referencia;
        $('agua-pregunta').textContent = v.pregunta;
        const revelar = () => {
            if (aguaRevelada) return;
            aguaRevelada = true;
            $('versiculo-agua').hidden = false;
            $('btn-mostrar-agua').hidden = true;
            $('nota-agua').textContent = 'Los koi se reunieron. El agua guarda la palabra.';
            campana(329.63, 0.1, 4);
        };
        $('btn-mostrar-agua').addEventListener('click', revelar);
        lienzo._revelarAgua = revelar;
    }

    // El Fuego: faroles apagados con palabras del salmo de la noche.
    function prepararFuego() {
        if (preparadas.has('fuego')) return;
        preparadas.add('fuego');
        const v = S.versiculoEstacion('fuego');
        const palabras = S.palabrasFaroles(v);
        const caja = $('faroles-palabra');
        let encendidos = 0;
        palabras.forEach((palabra, i) => {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'farol-palabra';
            b.innerHTML = '<span class="luz" aria-hidden="true"></span><small></small>';
            b.querySelector('small').textContent = palabra;
            b.setAttribute('aria-label', 'Encender el farol de la palabra ' + palabra);
            b.addEventListener('click', () => {
                if (b.classList.contains('encendido')) { notaKoto(5 + i, 0.06); return; }
                b.classList.add('encendido');
                encendidos += 1;
                notaKoto(4 + encendidos, 0.09);
                if (navigator.vibrate) navigator.vibrate([10]);
                if (encendidos >= palabras.length) {
                    $('fuego-texto').textContent = v.texto;
                    $('fuego-texto').hidden = false;
                    $('fuego-referencia').textContent = v.referencia + ' · ' + v.pregunta;
                    $('fuego-referencia').hidden = false;
                    campana(261.63, 0.12, 5);
                }
            });
            caja.appendChild(b);
        });
    }

    // La Palabra: completar el versículo y ver florecer el jardín.
    function prepararPalabra() {
        if (preparadas.has('palabra')) return;
        preparadas.add('palabra');
        const v = S.versiculoEstacion('palabra');
        $('palabra-referencia').textContent = v.referencia;
        const ejercicio = S.ejercicioMemoria(v);
        const palabras = v.texto.split(/\s+/);
        let paso = 0, flores = 0;
        const jardin = $('jardin-palabra');
        const florecer = () => {
            flores += 1;
            const flor = document.createElement('span');
            flor.className = 'flor';
            flor.textContent = ['🌸', '🌼', '🌷', '🪷'][flores % 4];
            flor.style.left = (8 + (flores * 23) % 84) + '%';
            flor.style.bottom = (flores % 3) * 14 + 'px';
            jardin.appendChild(flor);
        };
        const pintarMemoria = () => {
            const ocultos = new Set(ejercicio.slice(paso).map((e) => e.indice));
            $('memoria-texto').textContent = palabras
                .map((palabra, i) => ocultos.has(i) ? '＿＿＿' : palabra).join(' ');
            const opciones = $('memoria-opciones');
            opciones.innerHTML = '';
            if (paso >= ejercicio.length) {
                const fin = document.createElement('p');
                fin.className = 'pregunta';
                fin.textContent = 'Lo llevas en el alma. ' + v.pregunta;
                opciones.appendChild(fin);
                return;
            }
            ejercicio[paso].opciones.forEach((opcion) => {
                const b = document.createElement('button');
                b.type = 'button'; b.textContent = opcion;
                b.addEventListener('click', () => {
                    if (opcion === ejercicio[paso].respuesta) {
                        paso += 1; florecer(); notaKoto(6 + paso * 2, 0.09);
                        if (navigator.vibrate) navigator.vibrate([10]);
                        pintarMemoria();
                    } else {
                        b.classList.add('no-es');
                        notaKoto(1, 0.05);
                        $('aviso-palabra').textContent = 'Esa no es, pero casi: prueba otra, sin prisa.';
                    }
                });
                opciones.appendChild(b);
            });
        };
        pintarMemoria();
        // Escribir también florece: palabras de luz en la reflexión.
        let floresEscritas = 0;
        $('reflexion-palabra').addEventListener('input', (e) => {
            const encontradas = S.floresDeReflexion(e.target.value).length;
            while (floresEscritas < encontradas) { floresEscritas += 1; florecer(); notaKoto(7, 0.05); }
        });
        $('btn-guardar-reflexion').addEventListener('click', () => {
            const texto = $('reflexion-palabra').value.trim();
            if (!texto) { $('aviso-palabra').textContent = 'El silencio también es respuesta.'; return; }
            diario = S.agregarDiario(diario, v.id, texto, new Date().toISOString());
            guardar('diario', diario);
            $('reflexion-palabra').value = '';
            $('aviso-palabra').textContent = 'Guardado en tu diario del alma.';
            pintarDiario();
        });
    }

    // ---------- Versículo de hoy: según la hora y la estación ----------
    let desplazamiento = 0;
    let versiculoHoy = S.versiculoSegunMomento(ahora, 0);
    function pintarVersiculoDia() {
        versiculoHoy = S.versiculoSegunMomento(new Date(), desplazamiento);
        $('vd-texto').textContent = versiculoHoy.texto;
        $('vd-referencia').textContent = versiculoHoy.referencia;
        $('vd-pregunta').textContent = versiculoHoy.pregunta;
        const fav = favoritos.includes(versiculoHoy.id);
        $('btn-favorito-dia').textContent = fav ? '♥ Guardado' : '♡ Guardar';
        $('btn-favorito-dia').setAttribute('aria-pressed', String(fav));
    }
    $('btn-otro-versiculo').addEventListener('click', () => { desplazamiento += 1; pintarVersiculoDia(); notaKoto(6, 0.06); });
    $('btn-favorito-dia').addEventListener('click', () => {
        favoritos = S.alternarFavorito(favoritos, versiculoHoy.id);
        guardar('favoritos', favoritos); pintarVersiculoDia();
    });

    // ---------- Puertas: entrar según cómo se llega, sin esperas ----------
    document.querySelectorAll('[data-puerta]').forEach((b) => {
        b.addEventListener('click', () => {
            const puertaElegida = S.puerta(b.dataset.puerta);
            if (!puertaElegida) return;
            rutaActual = S.ordenSegunPuerta(b.dataset.puerta);
            notaKoto(4, 0.08);
            if (b.dataset.puerta === 'contarlo') {
                $('puerta-mensaje').textContent = puertaElegida.bienvenida;
                $('texto-carga').focus();
                $('form-carga').scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'center' });
                return;
            }
            const v = S.versiculoPorId(puertaElegida.versiculoId);
            $('puerta-mensaje').textContent = puertaElegida.bienvenida + ' «' + v.texto + '» — ' + v.referencia;
            irA(puertaElegida.destino); // ya, sin cuenta atrás
        });
    });

    // ---------- «Cuéntale tu carga»: escuchar primero ----------
    // Todo local: el texto no se envía ni se guarda salvo que la
    // persona toque «Guardarlo en mi diario».
    let cargaActual = null; // { texto, resultado, desplazamiento }
    let versiculoCargaTarjeta = null;
    const ejemplosCaja = $('ejemplos-carga');
    S.EJEMPLOS_CARGA.forEach((ejemplo) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = ejemplo;
        b.addEventListener('click', () => {
            $('texto-carga').value = ejemplo;
            traerPalabra(ejemplo);
        });
        ejemplosCaja.appendChild(b);
    });
    // Botones de sentimiento para cuando el texto no se reconoce:
    // nunca un error frío, siempre una puerta suave.
    const NOMBRES_SENTIMIENTO = {
        cansancio: 'cansancio', miedo: 'miedo', tristeza: 'tristeza', soledad: 'soledad',
        decision: 'una decisión', culpa: 'culpa', enfermedad: 'preocupación por alguien',
        gratitud: 'gratitud', enojo: 'enojo', esperanza: 'esperanza', provision: 'una necesidad'
    };
    const botonesSentimientos = $('botones-sentimientos');
    Object.keys(NOMBRES_SENTIMIENTO).forEach((clave) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = NOMBRES_SENTIMIENTO[clave];
        b.addEventListener('click', () => {
            const texto = $('texto-carga').value.trim();
            mostrarRespuestaCarga(texto, S.escucharNecesidad(clave, texto, new Date(), 0, null), 0);
        });
        botonesSentimientos.appendChild(b);
    });
    function mostrarRespuestaCarga(texto, resultado, desplazamiento) {
        cargaActual = { texto, resultado, desplazamiento };
        if (resultado.necesidad) rutaActual = S.ordenSegunNecesidad(resultado.necesidad);
        const caja = $('respuesta-carga');
        caja.hidden = false;
        $('acogida-carga').textContent = resultado.acogida;
        $('aviso-carga').textContent = '';
        notaKoto(4, 0.07);
        if (resultado.versiculo) {
            $('sentimientos-carga').hidden = true;
            $('acciones-carga').hidden = false;
            pintarIntrospeccion($('introspeccion-carga'), resultado.versiculo);
        } else {
            // No se reconoció: la palabra de hoy, y botones para nombrar
            $('introspeccion-carga').innerHTML = '';
            $('acciones-carga').hidden = true;
            $('sentimientos-carga').hidden = false;
            pintarIntrospeccion($('introspeccion-carga'), versiculoHoy);
        }
        caja.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
    }
    function traerPalabra(texto) {
        const limpio = String(texto || '').trim();
        if (!limpio) {
            $('respuesta-carga').hidden = false;
            $('acogida-carga').textContent = 'Escríbelo como te salga, aunque sea una sola palabra. Aquí te escuchamos.';
            $('sentimientos-carga').hidden = false;
            $('acciones-carga').hidden = true;
            $('introspeccion-carga').innerHTML = '';
            $('texto-carga').focus();
            return;
        }
        mostrarRespuestaCarga(limpio, S.escucharCarga(limpio, new Date(), 0, null), 0);
    }
    $('form-carga').addEventListener('submit', (e) => {
        e.preventDefault();
        traerPalabra($('texto-carga').value);
    });
    $('btn-otra-palabra').addEventListener('click', () => {
        if (!cargaActual || !cargaActual.resultado.necesidad) return;
        const desplazamiento = cargaActual.desplazamiento + 1;
        const anterior = cargaActual.resultado.versiculo && cargaActual.resultado.versiculo.id;
        const resultado = S.escucharNecesidad(
            cargaActual.resultado.necesidad, cargaActual.texto, new Date(), desplazamiento, anterior);
        // En crisis se conserva la acogida cuidadosa
        if (cargaActual.resultado.crisis) resultado.acogida = cargaActual.resultado.acogida;
        resultado.crisis = cargaActual.resultado.crisis;
        mostrarRespuestaCarga(cargaActual.texto, resultado, desplazamiento);
    });
    $('btn-farol-carga').addEventListener('click', async () => {
        if (!cargaActual || !cargaActual.resultado.versiculo) return;
        $('texto-farol').value = cargaActual.texto.slice(0, S.MAX_TEXTO);
        selectorFarol.value = cargaActual.resultado.versiculo.id;
        await irA('fuego');
        $('aviso-regalar').textContent = 'Tu carga ya está escrita en el farol, con su versículo. Enciéndelo cuando quieras.';
        $('texto-farol').focus();
    });
    $('btn-diario-carga').addEventListener('click', () => {
        if (!cargaActual || !cargaActual.resultado.versiculo) return;
        diario = S.agregarDiario(diario, cargaActual.resultado.versiculo.id,
            cargaActual.texto, new Date().toISOString());
        guardar('diario', diario); pintarDiario();
        $('aviso-carga').textContent = 'Guardado en tu diario del alma. Solo tú lo ves.';
    });
    $('btn-tarjeta-carga').addEventListener('click', async () => {
        if (!cargaActual || !cargaActual.resultado.versiculo) return;
        versiculoCargaTarjeta = cargaActual.resultado.versiculo;
        $('tarjeta-favorito').checked = false;
        await irA('sello');
        $('aviso-cierre').textContent = 'Tu tarjeta llevará la palabra que te trajimos: ' +
            versiculoCargaTarjeta.referencia + '.';
    });

    // ---------- Umbral: una respiración de bienvenida, saltable ----------
    let respiracionSaltada = false;
    $('circulo-umbral').addEventListener('click', () => {
        respiracionSaltada = true;
        $('circulo-umbral').classList.remove('inhalando');
        $('fase-umbral').textContent = 'Cuéntanos tu carga, o elige tu puerta.';
        $('texto-carga').focus();
        notaKoto(6, 0.07);
    });
    async function respirarUmbral() {
        const circulo = $('circulo-umbral'), fase = $('fase-umbral');
        pintarVersiculoDia();
        // La carga manda desde el primer segundo; respirar acompaña, no bloquea.
        fase.textContent = 'inhala… (toca el círculo para seguir)';
        circulo.classList.add('inhalando');
        await espera(3200);
        if (respiracionSaltada) return;
        fase.textContent = 'exhala… y cuéntanos tu carga';
        circulo.classList.remove('inhalando');
        await espera(3200);
        if (!respiracionSaltada) fase.textContent = 'Cuéntanos tu carga, o elige tu puerta.';
    }
    $('btn-encender').addEventListener('click', async () => {
        if (navigator.vibrate) navigator.vibrate([15]);
        if (!audio) audio = crearAudio();
        fijarSonido(true); // el gesto enciende luz y sonido a la vez
        guardar('ultima-visita', new Date().toISOString());
        const umbral = $('umbral-inicial');
        umbral.classList.add('apagandose');
        $('habitacion').hidden = false;
        document.body.classList.add('encendido');
        ponerFondo('umbral'); marcarPuntos();
        setTimeout(() => { umbral.hidden = true; }, reducido ? 300 : 650);
        respirarUmbral();
        programarMicroEvento();
    });

    // ---------- Estanque: corriente, ondas y koi que se reúnen ----------
    const lienzo = $('lienzo-estanque');
    const ctxE = lienzo.getContext('2d');
    let ondas = [];
    function dimensionarEstanque() {
        const r = lienzo.getBoundingClientRect();
        lienzo.width = Math.max(280, r.width); lienzo.height = 300;
        if (!koi.length) {
            koi = Array.from({ length: 5 }, (_, i) => ({
                x: 50 + (i * 97) % Math.max(120, lienzo.width - 90),
                y: 45 + (i * 61) % 210,
                angulo: i, tono: i % 2 ? '#f3e2c7' : '#e8834f'
            }));
        }
    }
    dimensionarEstanque(); window.addEventListener('resize', dimensionarEstanque);
    function puntoEstanque(e) {
        const r = lienzo.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    lienzo.addEventListener('pointerdown', (e) => {
        corriente = puntoEstanque(e);
        ondas.push({ x: corriente.x, y: corriente.y, inicio: performance.now() });
        notaKoto(7, 0.05);
    });
    lienzo.addEventListener('pointermove', (e) => {
        if (e.buttons || e.pointerType === 'touch') corriente = puntoEstanque(e);
    });
    lienzo.addEventListener('pointerup', () => { corriente = null; });
    lienzo.addEventListener('pointerleave', () => { corriente = null; });
    function dibujarKoi(k, t) {
        const cola = Math.sin(t / 180 + k.x * 0.05) * 0.45;
        ctxE.save();
        ctxE.translate(k.x, k.y); ctxE.rotate(k.angulo || 0);
        ctxE.fillStyle = k.tono;
        ctxE.beginPath(); ctxE.ellipse(0, 0, 17, 7, 0, 0, Math.PI * 2); ctxE.fill();
        ctxE.rotate(cola);
        ctxE.beginPath();
        ctxE.moveTo(-15, 0); ctxE.lineTo(-27, -8); ctxE.lineTo(-27, 8); ctxE.closePath();
        ctxE.fillStyle = 'rgba(243,226,199,0.75)'; ctxE.fill();
        ctxE.restore();
    }
    (function animarEstanque() {
        requestAnimationFrame(animarEstanque);
        if (actual !== 'agua' || document.hidden) return;
        ctxE.clearRect(0, 0, lienzo.width, lienzo.height);
        const t = performance.now();
        ondas = ondas.filter((o) => t - o.inicio < 6000);
        for (const o of ondas) {
            const edad = (t - o.inicio) / 1000;
            for (let anillo = 0; anillo < 3; anillo++) {
                const radio = 8 + edad * 34 - anillo * 16;
                if (radio < 2) continue;
                ctxE.beginPath(); ctxE.arc(o.x, o.y, radio, 0, Math.PI * 2);
                ctxE.strokeStyle = 'rgba(232,220,200,' + Math.max(0, 0.4 - edad * 0.07 - anillo * 0.1).toFixed(3) + ')';
                ctxE.lineWidth = 1.4; ctxE.stroke();
            }
        }
        const centro = { x: lienzo.width / 2, y: lienzo.height / 2 };
        koi = koi.map((k, i) => {
            const destino = corriente
                ? { x: corriente.x + Math.cos(i * 1.26) * 34, y: corriente.y + Math.sin(i * 1.26) * 24 }
                : { x: k.x + Math.sin(t / 2400 + i * 2) * 0.35, y: k.y + Math.cos(t / 2900 + i) * 0.25 };
            const paso = S.pasoKoi(k, destino, corriente ? 0.055 : 0.2);
            return { ...k, ...paso };
        });
        koi.forEach((k) => dibujarKoi(k, t));
        if (corriente && S.koiReunidos(koi, centro, 105) && lienzo._revelarAgua) lienzo._revelarAgua();
    })();

    // ---------- Faroles de oración y regalo ----------
    const selectorFarol = $('versiculo-farol');
    S.VERSICULOS.forEach((v) => {
        const op = document.createElement('option');
        op.value = v.id; op.textContent = v.referencia + ' · ' + v.tema;
        selectorFarol.appendChild(op);
    });
    selectorFarol.value = 'salmo-27-1';
    function pintarFaroles() {
        const cielo = $('cielo-faroles'); cielo.innerHTML = '';
        faroles.slice(-14).forEach((f, i) => {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'farol';
            b.style.left = (10 + (i * 37) % 80) + '%';
            b.style.top = (8 + (i * 53) % 58) + '%';
            b.style.animationDelay = (i * 0.7) + 's';
            b.setAttribute('aria-label', 'Apagar farol: ' + f.texto);
            const luzEl = document.createElement('span'); luzEl.className = 'luz';
            const txt = document.createElement('small'); txt.textContent = f.texto;
            b.append(luzEl, txt);
            b.addEventListener('click', () => {
                faroles = S.apagarFarol(faroles, f.id);
                guardar('faroles', faroles); pintarFaroles();
            });
            cielo.appendChild(b);
        });
    }
    $('form-farol').addEventListener('submit', (e) => {
        e.preventDefault();
        const texto = $('texto-farol').value;
        if (!texto.trim()) return;
        faroles = S.encenderFarol(faroles, texto, new Date().toISOString(), selectorFarol.value);
        guardar('faroles', faroles);
        $('texto-farol').value = '';
        pintarFaroles(); campana(329.63, 0.12, 4); notaKoto(8, 0.08);
    });
    $('btn-regalar').addEventListener('click', async () => {
        const texto = $('texto-farol').value.trim() ||
            (faroles.length ? faroles[faroles.length - 1].texto : '');
        if (!texto) { $('aviso-regalar').textContent = 'Escribe primero tu oración, y luego regálala.'; return; }
        const codigo = S.codificarRegalo(texto, $('firma-farol').value, selectorFarol.value);
        const enlace = location.origin + location.pathname + '#regalo=' + codigo;
        try {
            if (navigator.share) await navigator.share({ title: 'Un farol para ti', text: 'Alguien encendió este farol por ti', url: enlace });
            else { await navigator.clipboard.writeText(enlace); $('aviso-regalar').textContent = 'Enlace copiado: envíaselo a esa persona.'; }
        } catch (err) { $('aviso-regalar').textContent = 'El enlace es: ' + enlace; }
    });
    // Farol recibido por enlace: se ve en el umbral, encendido
    (function recibirRegalo() {
        const m = location.hash.match(/regalo=([A-Za-z0-9_-]+)/);
        if (!m) return;
        const regalo = S.decodificarRegalo(m[1]);
        if (!regalo) return;
        const v = S.versiculoPorId(regalo.versiculoId);
        $('regalo-texto').textContent = '«' + regalo.texto + '»';
        $('regalo-versiculo').textContent = v.texto;
        $('regalo-referencia').textContent = v.referencia;
        $('regalo-firma').textContent = regalo.firma ? '— ' + regalo.firma : '';
        $('regalo-recibido').hidden = false;
        $('btn-guardar-regalo').addEventListener('click', () => {
            faroles = S.encenderFarol(faroles, regalo.texto, new Date().toISOString(), regalo.versiculoId);
            guardar('faroles', faroles);
            $('aviso-regalo').textContent = 'Guardado en tu cielo. Lo verás en El Fuego.';
        });
    })();

    // ---------- Silencio: 20 segundos sugeridos, salir cuando quiera ----------
    let silencioTimer = null;
    function terminarSilencio() {
        clearInterval(silencioTimer); silencioTimer = null;
        $('circulo-silencio').classList.remove('inhalando');
        $('fase-silencio').textContent = '';
        $('btn-silencio').hidden = false;
        $('btn-terminar-silencio').hidden = true;
        $('btn-mostrar-silencio').hidden = true;
        $('nota-silencio').hidden = false;
        $('nota-silencio').textContent = 'El silencio también te espera.';
        const v = S.versiculoEstacion('silencio');
        $('silencio-texto').textContent = v.texto;
        $('silencio-referencia').textContent = v.referencia;
        $('silencio-pregunta').textContent = v.pregunta;
        $('versiculo-silencio').hidden = false;
        campana(196, 0.12, 5);
    }
    $('btn-silencio').addEventListener('click', () => {
        const circulo = $('circulo-silencio'), fase = $('fase-silencio');
        $('btn-silencio').hidden = true;
        $('btn-mostrar-silencio').hidden = true;
        $('btn-terminar-silencio').hidden = false;
        $('nota-silencio').hidden = true;
        const fin = Date.now() + S.RITMO.silencioSegundos * 1000;
        let inhalando = false;
        const latir = () => {
            inhalando = !inhalando;
            circulo.classList.toggle('inhalando', inhalando);
            fase.textContent = inhalando ? 'inhala…' : 'exhala…';
        };
        latir();
        silencioTimer = setInterval(() => {
            if (Date.now() >= fin) terminarSilencio();
            else latir();
        }, 3200);
    });
    $('btn-terminar-silencio').addEventListener('click', terminarSilencio);
    $('btn-mostrar-silencio').addEventListener('click', terminarSilencio);

    // ---------- Diario del alma y favoritos ----------
    function pintarDiario() {
        const lf = $('lista-favoritos'), ld = $('lista-diario');
        if (!lf || !ld) return;
        lf.innerHTML = ''; ld.innerHTML = '';
        favoritos.forEach((id) => {
            const v = S.versiculoPorId(id);
            const div = document.createElement('div'); div.className = 'entrada';
            div.innerHTML = '<p></p><span class="referencia"></span> ';
            div.querySelector('p').textContent = '«' + v.texto + '»';
            div.querySelector('.referencia').textContent = v.referencia;
            const b = document.createElement('button'); b.type = 'button'; b.textContent = 'quitar';
            b.addEventListener('click', () => {
                favoritos = S.alternarFavorito(favoritos, id);
                guardar('favoritos', favoritos); pintarDiario(); pintarVersiculoDia();
            });
            div.appendChild(b); lf.appendChild(div);
        });
        diario.slice().reverse().forEach((e) => {
            const v = S.versiculoPorId(e.versiculoId);
            const div = document.createElement('div'); div.className = 'entrada';
            div.innerHTML = '<span class="referencia"></span><p></p> ';
            div.querySelector('.referencia').textContent = v.referencia;
            div.querySelector('p').textContent = e.respuesta;
            const b = document.createElement('button'); b.type = 'button'; b.textContent = 'borrar';
            b.addEventListener('click', () => {
                diario = S.borrarDiario(diario, e.id);
                guardar('diario', diario); pintarDiario();
            });
            div.appendChild(b); ld.appendChild(div);
        });
        if (!favoritos.length && !diario.length) {
            ld.innerHTML = '<p class="nota">Aún está en blanco, como una página que espera sin prisa.</p>';
        }
    }

    // ---------- Tarjeta de hoy ----------
    function versiculoTarjeta() {
        if ($('tarjeta-favorito').checked && favoritos.length) return S.versiculoPorId(favoritos[favoritos.length - 1]);
        if (versiculoCargaTarjeta) return versiculoCargaTarjeta;
        return versiculoHoy;
    }
    async function crearTarjeta() {
        const v = versiculoTarjeta();
        const c = document.createElement('canvas'); c.width = 1200; c.height = 1500;
        const x = c.getContext('2d');
        const grad = x.createLinearGradient(0, 0, 0, 1500);
        grad.addColorStop(0, '#1a120c'); grad.addColorStop(1, '#0d0a08');
        x.fillStyle = grad; x.fillRect(0, 0, 1200, 1500);
        const foco = x.createRadialGradient(600, 420, 60, 600, 420, 720);
        foco.addColorStop(0, 'rgba(255,190,110,0.5)'); foco.addColorStop(1, 'rgba(255,150,70,0)');
        x.fillStyle = foco; x.fillRect(0, 0, 1200, 1500);
        x.textAlign = 'center'; x.fillStyle = '#c9a06a';
        x.font = '300 34px Manrope, sans-serif';
        x.fillText('S A N T U A R I O   D E   L A   C A L I D E Z', 600, 190);
        x.fillStyle = '#e8dcc8'; x.font = 'italic 500 58px "Cormorant Garamond", Georgia, serif';
        const palabras = v.texto.split(' '); let linea = '', y = 430;
        for (const palabra of palabras) {
            if ((linea + ' ' + palabra).length > 34) { x.fillText(linea.trim(), 600, y); y += 84; linea = ''; }
            linea += ' ' + palabra;
        }
        if (linea.trim()) { x.fillText(linea.trim(), 600, y); y += 84; }
        x.fillStyle = '#c9a06a'; x.font = '300 38px Manrope, sans-serif';
        x.fillText(v.referencia, 600, y + 50);
        if ($('incluir-farol').checked && faroles.length) {
            x.fillStyle = '#e8dcc8'; x.font = 'italic 500 44px "Cormorant Garamond", Georgia, serif';
            x.fillText('🏮 «' + faroles[faroles.length - 1].texto + '»', 600, Math.max(y + 190, 1180));
        }
        x.fillStyle = '#cbb99e'; x.font = 'italic 500 40px "Cormorant Garamond", Georgia, serif';
        x.fillText(S.fraseSalida(new Date()), 600, 1380);
        return new Promise((r) => c.toBlob(r, 'image/png'));
    }
    $('btn-tarjeta').addEventListener('click', async () => {
        const blob = await crearTarjeta();
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'santuario-de-la-calidez.png'; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        $('aviso-cierre').textContent = 'Tarjeta guardada. Lleva la calidez contigo.';
    });
    $('btn-compartir').addEventListener('click', async () => {
        const v = versiculoTarjeta();
        const texto = '«' + v.texto + '» — ' + v.referencia;
        try {
            const blob = await crearTarjeta();
            const archivo = new File([blob], 'santuario-de-la-calidez.png', { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
                await navigator.share({ files: [archivo], text: texto });
            } else if (navigator.share) {
                await navigator.share({ title: 'Santuario de la Calidez', text: texto, url: location.href });
            } else {
                await navigator.clipboard.writeText(texto + ' ' + location.href);
                $('aviso-cierre').textContent = 'Copiado para compartir.';
            }
        } catch (e) { /* compartir cancelado: silencio amable */ }
    });

    // ---------- Reflexión, solo versículo, salir ----------
    $('btn-reflexion').addEventListener('click', () => {
        const activo = document.body.classList.toggle('reflexion');
        $('btn-reflexion').setAttribute('aria-pressed', String(activo));
        if (activo && audio && sonidoActivo) {
            // Silencio salvo el versículo: el pad baja a casi nada
            master.gain.linearRampToValueAtTime(0.012, audio.ctx.currentTime + 2);
        } else if (audio && sonidoActivo) {
            master.gain.linearRampToValueAtTime(0.04, audio.ctx.currentTime + 2);
        }
    });
    $('btn-solo-versiculo').addEventListener('click', () => {
        const v = S.versiculoEstacion(actual) || versiculoHoy;
        $('solo-texto').textContent = v.texto;
        $('solo-referencia').textContent = v.referencia;
        $('solo-versiculo').hidden = false;
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(() => {});
        }
    });
    $('btn-cerrar-solo').addEventListener('click', () => {
        $('solo-versiculo').hidden = true;
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    });
    function salir() {
        $('despedida-frase').textContent = S.fraseSalida(new Date());
        $('despedida').hidden = false;
        if (audio) master.gain.linearRampToValueAtTime(0, audio.ctx.currentTime + 3);
    }
    $('btn-salir').addEventListener('click', salir);
    $('btn-volver-cuando').addEventListener('click', salir);
    $('btn-quedarme').addEventListener('click', () => {
        $('despedida').hidden = true;
        if (audio && sonidoActivo) master.gain.linearRampToValueAtTime(0.04, audio.ctx.currentTime + 2.5);
    });

    // ---------- Sorpresa suave: micro-eventos y respuesta al toque ----------
    // Nada interrumpe: una luciérnaga, una campana, un pétalo, un koi.
    let microTimer = null, visitas = leer('visitas', 0);
    function programarMicroEvento() {
        clearTimeout(microTimer);
        microTimer = setTimeout(() => {
            if (document.hidden || !document.body.classList.contains('encendido')) {
                programarMicroEvento(); return;
            }
            const evento = S.microEvento(Math.random());
            const caja = $('micro-evento');
            caja.className = 'micro-' + evento.clave;
            caja.textContent = { luciernaga: '✦', campana: '♪', petalo: '🌸', koi: '🐠', brasa: '·' }[evento.clave];
            caja.style.left = (12 + Math.random() * 76) + 'vw';
            caja.style.top = (18 + Math.random() * 55) + 'vh';
            if (evento.clave === 'campana') campana(523.25, 0.05, 3);
            if (evento.clave === 'koi' && actual === 'agua') notaKoto(9, 0.05);
            const frase = $('micro-frase');
            frase.textContent = evento.frase + ' ' + S.microFrase(new Date(), visitas);
            frase.hidden = false;
            setTimeout(() => { frase.hidden = true; caja.className = ''; caja.textContent = ''; }, reducido ? 1200 : 3600);
            programarMicroEvento();
        }, 16000 + Math.random() * 18000);
    }
    visitas = (typeof visitas === 'number' ? visitas : 0) + 1;
    guardar('visitas', visitas);
    // Cada toque responde con luz: un pulso cálido donde tocó la mano.
    window.addEventListener('pointerdown', (e) => {
        if (reducido || !document.body.classList.contains('encendido')) return;
        const pulso = document.createElement('span');
        pulso.className = 'pulso-toque';
        pulso.style.left = e.clientX + 'px';
        pulso.style.top = e.clientY + 'px';
        document.body.appendChild(pulso);
        setTimeout(() => pulso.remove(), 750);
    }, { passive: true });
    $('btn-sigo-aqui').addEventListener('click', () => { $('pausa-sagrada').hidden = true; });

    ponerFondo('umbral'); marcarPuntos();
    marcarPuntos();
})();
