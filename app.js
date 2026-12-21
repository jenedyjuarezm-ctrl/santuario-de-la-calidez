// app.js — Cableado del Santuario de la Calidez.
// Todo generado: canvas y WebAudio. Sin red, sin assets externos.
(function () {
    'use strict';
    const S = window.Santuario;
    const $ = (id) => document.getElementById(id);
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let tranquilo = reducido;
    if (tranquilo) document.body.classList.add('tranquilo');

    const hoy = new Date();
    const estacion = S.estacionPorFecha(hoy);

    // ---------- Jardín (el haiku acompaña al versículo) ----------
    $('jardin-kanji').textContent = S.ESTACIONES[estacion].kanji;
    $('jardin-estacion').textContent = S.ESTACIONES[estacion].nombre + ' de hoy';
    $('jardin-haiku').textContent = S.ESTACIONES[estacion].haiku;

    // ---------- Almacenamiento local (favoritos y diario del alma) ----------
    function cargarLocal(clave, sanear) {
        try {
            const crudo = localStorage.getItem(clave);
            return sanear(crudo ? JSON.parse(crudo) : []);
        } catch (e) { return sanear([]); }
    }
    function guardarLocal(clave, valor) {
        try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { /* memoria de sesión */ }
    }
    let favoritos = cargarLocal('santuario-favoritos-v1', S.sanearFavoritos);
    let diario = cargarLocal('santuario-diario-v1', S.sanearDiario);

    // ---------- Versículo de hoy ----------
    let desplazamientoVersiculo = 0;
    let versiculoHoy = S.versiculoDelDia(hoy, 0);
    function pintarVersiculoDia() {
        $('vd-tema').textContent = versiculoHoy.tema;
        $('vd-texto').textContent = '«' + versiculoHoy.texto + '»';
        $('vd-referencia').textContent = versiculoHoy.referencia + ' · Reina-Valera 1909';
        $('vd-pregunta').textContent = versiculoHoy.pregunta;
        const esFav = favoritos.includes(versiculoHoy.id);
        $('btn-favorito-dia').textContent = esFav ? '♥ Favorito guardado' : '♡ Guardar favorito';
        $('btn-favorito-dia').setAttribute('aria-pressed', String(esFav));
    }
    $('btn-otro-versiculo').addEventListener('click', () => {
        desplazamientoVersiculo++;
        versiculoHoy = S.versiculoDelDia(hoy, desplazamientoVersiculo);
        pintarVersiculoDia();
        if (sonidoActivo) koto(gradoActual + 2, 0.16);
    });
    $('btn-favorito-dia').addEventListener('click', () => {
        favoritos = S.alternarFavorito(favoritos, versiculoHoy.id);
        guardarLocal('santuario-favoritos-v1', favoritos);
        pintarVersiculoDia();
        pintarDiario();
    });
    pintarVersiculoDia();

    // ---------- Diario del alma y favoritos (cierre) ----------
    function pintarDiario() {
        const listaFav = $('lista-favoritos');
        listaFav.innerHTML = '';
        if (favoritos.length) {
            const titulo = document.createElement('p');
            titulo.className = 'diario-titulo';
            titulo.textContent = 'Versículos favoritos';
            listaFav.appendChild(titulo);
            favoritos.forEach((id) => {
                const v = S.versiculoPorId(id);
                const fila = document.createElement('div');
                fila.className = 'diario-entrada';
                const texto = document.createElement('p');
                texto.textContent = '«' + v.texto + '» — ' + v.referencia;
                const borrar = document.createElement('button');
                borrar.type = 'button';
                borrar.className = 'secundario mini';
                borrar.textContent = 'Quitar';
                borrar.setAttribute('aria-label', 'Quitar de favoritos ' + v.referencia);
                borrar.addEventListener('click', () => {
                    favoritos = S.alternarFavorito(favoritos, id);
                    guardarLocal('santuario-favoritos-v1', favoritos);
                    pintarVersiculoDia();
                    pintarDiario();
                });
                fila.append(texto, borrar);
                listaFav.appendChild(fila);
            });
        }
        const lista = $('lista-diario');
        lista.innerHTML = '';
        if (!diario.length) {
            const p = document.createElement('p');
            p.className = 'nota';
            p.textContent = 'Aún no hay respuestas guardadas. En cada estación, la pregunta al alma puede quedar aquí, solo para ti.';
            lista.appendChild(p);
            return;
        }
        const titulo = document.createElement('p');
        titulo.className = 'diario-titulo';
        titulo.textContent = 'Tus respuestas';
        lista.appendChild(titulo);
        [...diario].reverse().forEach((entrada) => {
            const v = S.versiculoPorId(entrada.versiculoId);
            const fila = document.createElement('div');
            fila.className = 'diario-entrada';
            const texto = document.createElement('p');
            texto.textContent = entrada.respuesta;
            const meta = document.createElement('p');
            meta.className = 'referencia';
            meta.textContent = v.referencia + (entrada.fecha ? ' · ' + new Date(entrada.fecha).toLocaleDateString('es-ES') : '');
            const borrar = document.createElement('button');
            borrar.type = 'button';
            borrar.className = 'secundario mini';
            borrar.textContent = 'Borrar';
            borrar.setAttribute('aria-label', 'Borrar esta respuesta del diario');
            borrar.addEventListener('click', () => {
                diario = S.borrarDiario(diario, entrada.id);
                guardarLocal('santuario-diario-v1', diario);
                pintarDiario();
            });
            fila.append(texto, meta, borrar);
            lista.appendChild(fila);
        });
    }
    pintarDiario();

    // ---------- Introspección guiada en cada estación ----------
    // Leer despacio → Respirar con el versículo → Pregunta al alma → Oración.
    document.querySelectorAll('[data-introspeccion]').forEach((caja) => {
        const versiculo = S.versiculoEstacion(caja.dataset.introspeccion);
        if (!versiculo) return;
        const titulo = document.createElement('p');
        titulo.className = 'etiqueta';
        titulo.textContent = 'Introspección · ' + versiculo.tema;
        const cita = document.createElement('blockquote');
        cita.className = 'versiculo-estacion';
        cita.setAttribute('aria-live', 'polite');
        const clausulas = S.clausulasVersiculo(versiculo.texto);
        const spans = clausulas.map((clausula, i) => {
            const span = document.createElement('span');
            span.className = 'clausula' + (i === 0 ? ' visible' : '');
            span.textContent = (i === 0 ? '«' : '') + clausula + (i === clausulas.length - 1 ? '»' : ' ');
            cita.appendChild(span);
            return span;
        });
        const referencia = document.createElement('p');
        referencia.className = 'referencia';
        referencia.textContent = versiculo.referencia + ' · Reina-Valera 1909';
        const pasos = document.createElement('ol');
        pasos.className = 'pasos-introspeccion';

        // 1 · Leer
        let reveladas = 1;
        const btnLeer = document.createElement('button');
        btnLeer.type = 'button';
        btnLeer.className = 'secundario';
        btnLeer.textContent = clausulas.length > 1 ? 'Leer despacio: siguiente frase' : 'Leer despacio';
        btnLeer.addEventListener('click', () => {
            if (reveladas < spans.length) {
                spans[reveladas].classList.add('visible');
                reveladas++;
                if (sonidoActivo) koto(gradoActual + reveladas, 0.12);
            }
            if (reveladas >= spans.length) btnLeer.textContent = 'Ya lo leíste entero. Respira con él.';
        });
        const pasoLeer = document.createElement('li');
        pasoLeer.innerHTML = '<strong>Leer.</strong> Toca y deja que el versículo aparezca frase a frase.';
        pasoLeer.appendChild(btnLeer);

        // 2 · Respirar con el versículo
        const luzRespira = document.createElement('div');
        luzRespira.className = 'luz-respira';
        luzRespira.setAttribute('aria-hidden', 'true');
        const fraseRespira = document.createElement('p');
        fraseRespira.className = 'frase-respira';
        fraseRespira.setAttribute('aria-live', 'polite');
        fraseRespira.textContent = 'Inhala: «' + versiculo.inhala + '» · Exhala: «' + versiculo.exhala + '»';
        const btnRespirarVerso = document.createElement('button');
        btnRespirarVerso.type = 'button';
        btnRespirarVerso.className = 'secundario';
        btnRespirarVerso.textContent = 'Respirar con el versículo';
        let timerRespira = null;
        btnRespirarVerso.addEventListener('click', () => {
            if (timerRespira) {
                clearTimeout(timerRespira);
                timerRespira = null;
                luzRespira.classList.remove('inhalando');
                btnRespirarVerso.textContent = 'Respirar con el versículo';
                fraseRespira.textContent = 'Inhala: «' + versiculo.inhala + '» · Exhala: «' + versiculo.exhala + '»';
                return;
            }
            btnRespirarVerso.textContent = 'Detener la respiración';
            let inhalando = true;
            const ciclo = () => {
                luzRespira.classList.toggle('inhalando', inhalando);
                fraseRespira.textContent = (inhalando ? 'Inhala… «' : 'Exhala… «') +
                    (inhalando ? versiculo.inhala : versiculo.exhala) + '»';
                if (sonidoActivo) koto(gradoActual + (inhalando ? 4 : 0), 0.14);
                timerRespira = setTimeout(ciclo, tranquilo ? 2500 : (inhalando ? 4000 : 6000));
                inhalando = !inhalando;
            };
            ciclo();
        });
        const pasoRespirar = document.createElement('li');
        pasoRespirar.innerHTML = '<strong>Respirar.</strong> Una frase al inhalar, la otra al exhalar.';
        pasoRespirar.append(luzRespira, fraseRespira, btnRespirarVerso);

        // 3 · Pregunta al alma
        const pregunta = document.createElement('p');
        pregunta.className = 'pregunta-alma';
        pregunta.textContent = versiculo.pregunta;
        const respuesta = document.createElement('textarea');
        respuesta.className = 'respuesta-alma';
        respuesta.maxLength = S.MAX_RESPUESTA;
        respuesta.rows = 3;
        respuesta.placeholder = 'Tu respuesta, solo para ti… (opcional)';
        respuesta.setAttribute('aria-label', 'Tu respuesta a la pregunta: ' + versiculo.pregunta);
        const btnGuardar = document.createElement('button');
        btnGuardar.type = 'button';
        btnGuardar.className = 'secundario';
        btnGuardar.textContent = 'Guardar en mi diario';
        const avisoDiario = document.createElement('p');
        avisoDiario.className = 'nota';
        avisoDiario.setAttribute('aria-live', 'polite');
        btnGuardar.addEventListener('click', () => {
            if (!respuesta.value.trim()) {
                avisoDiario.textContent = 'Escribe algo breve, o deja la pregunta respirando sin respuesta. También está bien.';
                return;
            }
            diario = S.agregarDiario(diario, versiculo.id, respuesta.value, new Date().toISOString());
            guardarLocal('santuario-diario-v1', diario);
            respuesta.value = '';
            avisoDiario.textContent = 'Guardado en tu diario del alma, solo en este dispositivo. 🔒';
            pintarDiario();
        });
        const pasoPregunta = document.createElement('li');
        pasoPregunta.innerHTML = '<strong>Pregunta al alma.</strong>';
        pasoPregunta.append(pregunta, respuesta, btnGuardar, avisoDiario);

        // 4 · Oración breve o silencio
        const oracion = document.createElement('p');
        oracion.className = 'oracion-sugerida';
        oracion.textContent = '🙏 ' + versiculo.oracion;
        const btnSilencioBreve = document.createElement('button');
        btnSilencioBreve.type = 'button';
        btnSilencioBreve.className = 'secundario';
        btnSilencioBreve.textContent = 'Quedarme 30 segundos en silencio';
        let timerSilencio = null;
        btnSilencioBreve.addEventListener('click', () => {
            if (timerSilencio) return;
            let quedan = 30;
            btnSilencioBreve.disabled = true;
            btnSilencioBreve.textContent = 'Silencio… ' + quedan + ' s';
            timerSilencio = setInterval(() => {
                quedan--;
                if (quedan <= 0) {
                    clearInterval(timerSilencio);
                    timerSilencio = null;
                    btnSilencioBreve.disabled = false;
                    btnSilencioBreve.textContent = 'Amén. Otro silencio de 30 segundos';
                    if (sonidoActivo) campana(0.1);
                } else {
                    btnSilencioBreve.textContent = 'Silencio… ' + quedan + ' s';
                }
            }, 1000);
        });
        const pasoOracion = document.createElement('li');
        pasoOracion.innerHTML = '<strong>Oración.</strong> Dila con tus palabras, o quédate en silencio.';
        pasoOracion.append(oracion, btnSilencioBreve);

        pasos.append(pasoLeer, pasoRespirar, pasoPregunta, pasoOracion);
        caja.append(titulo, cita, referencia, pasos);
    });

    // ---------- Partículas de estación ----------
    const lienzo = $('particulas');
    const ctxP = lienzo.getContext('2d');
    let particulas = [];
    function dimensionar() {
        lienzo.width = window.innerWidth;
        lienzo.height = window.innerHeight;
    }
    dimensionar();
    window.addEventListener('resize', dimensionar);
    const COLORES = { petalo: 'rgba(232,180,184,0.75)', luciernaga: 'rgba(249,200,110,0.9)', hoja: 'rgba(201,122,58,0.7)', nieve: 'rgba(255,255,255,0.9)' };
    function crearParticulas() {
        const n = tranquilo ? 0 : 42;
        particulas = Array.from({ length: n }, () => ({
            x: Math.random() * lienzo.width,
            y: Math.random() * lienzo.height,
            r: 1.5 + Math.random() * 3.2,
            vx: (Math.random() - 0.5) * 0.35,
            vy: estacion === 'verano' ? (Math.random() - 0.5) * 0.3 : 0.25 + Math.random() * 0.55,
            fase: Math.random() * Math.PI * 2
        }));
    }
    crearParticulas();
    let ultimoFrame = 0;
    function animarParticulas(t) {
        requestAnimationFrame(animarParticulas);
        if (document.hidden || t - ultimoFrame < 33) return;
        ultimoFrame = t;
        ctxP.clearRect(0, 0, lienzo.width, lienzo.height);
        ctxP.fillStyle = COLORES[S.ESTACIONES[estacion].particula];
        for (const p of particulas) {
            p.x += p.vx + Math.sin(t / 1600 + p.fase) * 0.25;
            p.y += p.vy;
            if (p.y > lienzo.height + 8) { p.y = -8; p.x = Math.random() * lienzo.width; }
            if (p.x < -8) p.x = lienzo.width + 8;
            if (p.x > lienzo.width + 8) p.x = -8;
            const brillo = estacion === 'verano' ? 0.45 + 0.55 * Math.abs(Math.sin(t / 900 + p.fase)) : 1;
            ctxP.globalAlpha = brillo;
            ctxP.beginPath();
            ctxP.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctxP.fill();
        }
        ctxP.globalAlpha = 1;
    }
    requestAnimationFrame(animarParticulas);

    // ---------- Música de otra dimensión (solo tras gesto) ----------
    // Todo generado con WebAudio: koto (Karplus-Strong), flauta tipo
    // shakuhachi, campana de templo, agua/viento y reverberación por
    // convolución. Escala miyako-bushi. Sin archivos de audio.
    let audio = null;
    let intensidad = 'silencio';
    let sonidoActivo = false;
    let campanaTimer = null;
    let musicaTimer = null;
    let gradoActual = 4;
    const buffersKoto = new Map();

    function impulsoReverb(ctx, segundos) {
        const len = Math.floor(ctx.sampleRate * segundos);
        const buffer = ctx.createBuffer(2, len, ctx.sampleRate);
        for (let canal = 0; canal < 2; canal++) {
            const datos = buffer.getChannelData(canal);
            for (let i = 0; i < len; i++) {
                datos[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
            }
        }
        return buffer;
    }

    function crearAudio() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        const ctx = new AC();
        const compresor = ctx.createDynamicsCompressor();
        compresor.threshold.value = -24;
        compresor.connect(ctx.destination);
        const maestro = ctx.createGain();
        maestro.gain.value = 0.0;
        maestro.connect(compresor);
        // Reverberación de templo/montaña.
        const reverb = ctx.createConvolver();
        reverb.buffer = impulsoReverb(ctx, 3.8);
        const gananciaReverb = ctx.createGain();
        gananciaReverb.gain.value = 0.5;
        reverb.connect(gananciaReverb).connect(maestro);
        const seco = ctx.createGain();
        seco.gain.value = 0.85;
        seco.connect(maestro);

        // Agua/viento: ruido marrón filtrado que respira despacio.
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
        const datos = buffer.getChannelData(0);
        let ultimo = 0;
        for (let i = 0; i < datos.length; i++) {
            const blanco = Math.random() * 2 - 1;
            ultimo = (ultimo + 0.03 * blanco) / 1.03;
            datos[i] = ultimo * 3.2;
        }
        const fuente = ctx.createBufferSource();
        fuente.buffer = buffer;
        fuente.loop = true;
        const filtro = ctx.createBiquadFilter();
        filtro.type = 'lowpass';
        filtro.frequency.value = 460;
        const gananciaAgua = ctx.createGain();
        gananciaAgua.gain.value = 0.13;
        fuente.connect(filtro).connect(gananciaAgua).connect(seco);
        fuente.start();
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.06;
        const lfoGan = ctx.createGain();
        lfoGan.gain.value = 150;
        lfo.connect(lfoGan).connect(filtro.frequency);
        lfo.start();

        return { ctx, maestro, seco, reverb };
    }

    function conectar(destino, ganancia) {
        ganancia.connect(audio.seco);
        ganancia.connect(audio.reverb);
        return ganancia;
    }

    // Koto: cuerda pulsada por Karplus-Strong renderizada a buffer.
    function bufferKoto(freq) {
        const clave = Math.round(freq * 10);
        if (buffersKoto.has(clave)) return buffersKoto.get(clave);
        const ctx = audio.ctx;
        const duracion = 3.2;
        const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duracion), ctx.sampleRate);
        const datos = buffer.getChannelData(0);
        const periodo = Math.max(2, Math.round(ctx.sampleRate / freq));
        const linea = new Float32Array(periodo);
        for (let i = 0; i < periodo; i++) linea[i] = Math.random() * 2 - 1;
        let idx = 0;
        for (let i = 0; i < datos.length; i++) {
            const actual = linea[idx];
            const siguiente = linea[(idx + 1) % periodo];
            const nuevo = 0.996 * 0.5 * (actual + siguiente);
            linea[idx] = nuevo;
            datos[i] = actual * Math.exp(-i / (ctx.sampleRate * 1.7));
            idx = (idx + 1) % periodo;
        }
        buffersKoto.set(clave, buffer);
        return buffer;
    }
    function koto(grado, volumen, cuando) {
        if (!audio) return;
        const ctx = audio.ctx;
        const t = cuando || ctx.currentTime;
        const fuente = ctx.createBufferSource();
        fuente.buffer = bufferKoto(S.frecuenciaNota(grado));
        const g = ctx.createGain();
        g.gain.value = volumen || 0.32;
        fuente.connect(conectar(null, g));
        fuente.start(t);
    }

    // Flauta tipo shakuhachi: seno con vibrato y aire filtrado.
    function flauta(grado, volumen) {
        if (!audio) return;
        const ctx = audio.ctx;
        const t = ctx.currentTime;
        const freq = S.frecuenciaNota(grado, 1);
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * 0.985, t);
        osc.frequency.exponentialRampToValueAtTime(freq, t + 0.7);
        const vibrato = ctx.createOscillator();
        vibrato.frequency.value = 4.6;
        const vibGan = ctx.createGain();
        vibGan.gain.setValueAtTime(0, t);
        vibGan.gain.linearRampToValueAtTime(freq * 0.006, t + 1.4);
        vibrato.connect(vibGan).connect(osc.frequency);
        const g = ctx.createGain();
        const v = volumen || 0.11;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v, t + 0.9);
        g.gain.setValueAtTime(v, t + 2.6);
        g.gain.linearRampToValueAtTime(0, t + 4.2);
        osc.connect(conectar(null, g));
        // Aire: ruido con paso banda en la frecuencia de la nota.
        const len = Math.floor(ctx.sampleRate * 4.2);
        const bufAire = ctx.createBuffer(1, len, ctx.sampleRate);
        const dAire = bufAire.getChannelData(0);
        for (let i = 0; i < len; i++) dAire[i] = Math.random() * 2 - 1;
        const aire = ctx.createBufferSource();
        aire.buffer = bufAire;
        const banda = ctx.createBiquadFilter();
        banda.type = 'bandpass';
        banda.frequency.value = freq * 2;
        banda.Q.value = 7;
        const gAire = ctx.createGain();
        gAire.gain.setValueAtTime(0, t);
        gAire.gain.linearRampToValueAtTime(v * 0.35, t + 0.9);
        gAire.gain.linearRampToValueAtTime(0, t + 4.2);
        aire.connect(banda).connect(conectar(null, gAire));
        osc.start(t); vibrato.start(t); aire.start(t);
        osc.stop(t + 4.3); vibrato.stop(t + 4.3); aire.stop(t + 4.3);
    }

    function campana(volumen) {
        if (!audio || !sonidoActivo) return;
        const { ctx } = audio;
        const t = ctx.currentTime;
        [196, 294, 392, 587.33].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = freq;
            const g = ctx.createGain();
            const v = (volumen || 0.1) / (i + 1);
            g.gain.setValueAtTime(0, t);
            g.gain.linearRampToValueAtTime(v, t + 0.03);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 6);
            osc.connect(conectar(null, g));
            osc.start(t);
            osc.stop(t + 6.1);
        });
    }

    // Composición lenta: paseo aleatorio sereno por la escala.
    let pasosMusica = 0;
    function pasoMusica() {
        if (!audio || !sonidoActivo || document.hidden) return;
        pasosMusica++;
        const salto = [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)];
        gradoActual = Math.max(0, Math.min(9, gradoActual + salto));
        const vol = intensidad === 'inmersivo' ? 0.36 : 0.26;
        koto(gradoActual, vol);
        if (intensidad === 'inmersivo' && Math.random() < 0.4) {
            koto(gradoActual - 5, vol * 0.55, audio.ctx.currentTime + 0.9);
        }
        if (pasosMusica % 6 === 0) flauta(gradoActual, intensidad === 'inmersivo' ? 0.12 : 0.09);
    }

    function fijarIntensidad(nombre) {
        if (!S.intensidadValida(nombre)) nombre = 'silencio';
        intensidad = nombre;
        sonidoActivo = nombre !== 'silencio';
        $('intensidad').value = nombre;
        const btn = $('btn-sonido');
        btn.setAttribute('aria-pressed', String(sonidoActivo));
        btn.textContent = sonidoActivo ? '🔊 Sonido' : '🔇 Sonido';
        clearInterval(campanaTimer);
        clearInterval(musicaTimer);
        if (!sonidoActivo) {
            if (audio) {
                audio.maestro.gain.cancelScheduledValues(audio.ctx.currentTime);
                audio.maestro.gain.linearRampToValueAtTime(0.0, audio.ctx.currentTime + 1.2);
            }
            return;
        }
        if (!audio) audio = crearAudio();
        if (!audio) return;
        audio.ctx.resume();
        audio.maestro.gain.cancelScheduledValues(audio.ctx.currentTime);
        audio.maestro.gain.linearRampToValueAtTime(S.INTENSIDADES[nombre], audio.ctx.currentTime + 2.2);
        campana(0.09);
        pasoMusica();
        musicaTimer = setInterval(pasoMusica, intensidad === 'inmersivo' ? 2600 : 3400);
        campanaTimer = setInterval(() => { if (!document.hidden) campana(0.06); }, 45000);
    }
    function fijarSonido(activo) { fijarIntensidad(activo ? 'suave' : 'silencio'); }
    $('btn-sonido').addEventListener('click', () => fijarSonido(!sonidoActivo));
    $('intensidad').addEventListener('change', (e) => fijarIntensidad(e.target.value));
    document.addEventListener('visibilitychange', () => {
        if (!audio) return;
        if (document.hidden) audio.ctx.suspend();
        else if (sonidoActivo) audio.ctx.resume();
    });

    // ---------- Modo tranquilo ----------
    const btnCalma = $('btn-calma');
    function fijarCalma(activo) {
        tranquilo = activo;
        document.body.classList.toggle('tranquilo', activo);
        btnCalma.setAttribute('aria-pressed', String(activo));
        crearParticulas();
    }
    btnCalma.addEventListener('click', () => fijarCalma(!tranquilo));
    if (tranquilo) fijarCalma(true);
    let destinoPuerta = 'respiracion';
    $('entrar-sonido').addEventListener('click', () => {
        fijarIntensidad('inmersivo');
        document.getElementById(destinoPuerta).scrollIntoView({ behavior: tranquilo ? 'auto' : 'smooth' });
    });

    // ---------- Respiración ----------
    let respirando = false;
    let inicioRespiro = 0;
    let respiraciones = 0;
    let faseAnterior = '';
    let rafRespiro = null;
    const circulo = $('circulo-luz');
    const faseEl = $('fase-respiracion');

    function pasoRespiro(t) {
        if (!respirando) return;
        const ritmo = $('ritmo').value;
        const transcurrido = (t - inicioRespiro) / 1000;
        const fase = S.faseEn(ritmo, transcurrido);
        if (fase.nombre !== faseAnterior) {
            if (fase.nombre === 'inhala' && faseAnterior) {
                respiraciones++;
                $('contador-respiraciones').textContent = respiraciones;
            }
            faseAnterior = fase.nombre;
            faseEl.textContent = fase.nombre + '…';
            const dur = fase.total;
            circulo.style.transitionDuration = tranquilo ? '0s' : dur + 's';
            circulo.style.transform = fase.nombre === 'inhala'
                ? 'scale(1.25)'
                : fase.nombre === 'sostén' ? 'scale(1.25)' : 'scale(0.72)';
            if (fase.nombre === 'sostén') circulo.style.transform = 'scale(1.25)';
        }
        rafRespiro = requestAnimationFrame(pasoRespiro);
    }
    $('btn-respirar').addEventListener('click', () => {
        respirando = !respirando;
        $('btn-respirar').textContent = respirando ? 'Descansar' : 'Empezar a respirar';
        if (respirando) {
            inicioRespiro = performance.now();
            faseAnterior = '';
            rafRespiro = requestAnimationFrame(pasoRespiro);
        } else {
            cancelAnimationFrame(rafRespiro);
            faseEl.textContent = 'descansa…';
            circulo.style.transitionDuration = tranquilo ? '0s' : '2s';
            circulo.style.transform = 'scale(0.9)';
        }
    });

    // ---------- Estanque ----------
    const estanque = $('lienzo-estanque');
    const ctxE = estanque.getContext('2d');
    let ondas = [];
    let objetivoKoi = null;
    const kois = Array.from({ length: 5 }, (_, i) => ({
        x: 0.2 + i * 0.15, y: 0.3 + (i % 3) * 0.2, angulo: i * 1.3,
        velocidad: 0.00035 + i * 0.00006, color: ['#e8833a', '#f3ede0', '#d95f43', '#f0b35e', '#e8e2d4'][i],
        mancha: i % 2 === 0, fase: i * 2.1
    }));
    let hojas = Array.from({ length: 7 }, () => ({
        x: Math.random(), y: Math.random(), r: 5 + Math.random() * 7, fase: Math.random() * 6
    }));
    function dimensionarEstanque() {
        const rect = estanque.getBoundingClientRect();
        estanque.width = rect.width * devicePixelRatio;
        estanque.height = rect.height * devicePixelRatio;
    }
    dimensionarEstanque();
    window.addEventListener('resize', dimensionarEstanque);
    estanque.addEventListener('pointerdown', (e) => {
        const rect = estanque.getBoundingClientRect();
        ondas.push({
            x: (e.clientX - rect.left) * devicePixelRatio,
            y: (e.clientY - rect.top) * devicePixelRatio,
            r: 4, alfa: tranquilo ? 0.35 : 0.65
        });
        objetivoKoi = { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height };
        if (sonidoActivo) koto(gradoActual + 2, 0.18);
    });
    function animarEstanque(t) {
        requestAnimationFrame(animarEstanque);
        if (document.hidden) return;
        const w = estanque.width, h = estanque.height;
        ctxE.clearRect(0, 0, w, h);
        // Hojas que flotan
        for (const hoja of hojas) {
            const x = hoja.x * w + Math.sin(t / 2400 + hoja.fase) * 8 * devicePixelRatio;
            const y = hoja.y * h + Math.cos(t / 3000 + hoja.fase) * 5 * devicePixelRatio;
            ctxE.fillStyle = 'rgba(107,127,94,0.55)';
            ctxE.beginPath();
            ctxE.ellipse(x, y, hoja.r * devicePixelRatio, hoja.r * 0.55 * devicePixelRatio, hoja.fase, 0, Math.PI * 2);
            ctxE.fill();
        }
        // Koi que nadan y se acercan al toque
        for (const koi of kois) {
            const meta = objetivoKoi || { x: 0.5 + Math.sin(t / 9000 + koi.fase) * 0.32, y: 0.5 + Math.cos(t / 11000 + koi.fase) * 0.3 };
            const dx = meta.x - koi.x, dy = meta.y - koi.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0.035) {
                const deseado = Math.atan2(dy, dx);
                let giro = deseado - koi.angulo;
                while (giro > Math.PI) giro -= Math.PI * 2;
                while (giro < -Math.PI) giro += Math.PI * 2;
                koi.angulo += giro * 0.03;
                const paso = (tranquilo ? 0.35 : 1) * koi.velocidad * Math.min(1, dist * 4);
                koi.x += Math.cos(koi.angulo) * paso;
                koi.y += Math.sin(koi.angulo) * paso;
            }
            const kx = koi.x * w, ky = koi.y * h;
            const largo = 34 * devicePixelRatio;
            ctxE.save();
            ctxE.translate(kx, ky);
            ctxE.rotate(koi.angulo);
            ctxE.fillStyle = koi.color;
            ctxE.globalAlpha = 0.92;
            ctxE.beginPath();
            ctxE.ellipse(0, 0, largo / 2, largo / 5.2, 0, 0, Math.PI * 2);
            ctxE.fill();
            const ondulacion = Math.sin(t / 180 + koi.fase) * 0.35;
            ctxE.beginPath();
            ctxE.moveTo(-largo / 2, 0);
            ctxE.lineTo(-largo * 0.78, -largo * 0.22 + ondulacion * largo * 0.2);
            ctxE.lineTo(-largo * 0.78, largo * 0.22 + ondulacion * largo * 0.2);
            ctxE.closePath();
            ctxE.fill();
            if (koi.mancha) {
                ctxE.fillStyle = 'rgba(217,95,67,0.85)';
                ctxE.beginPath();
                ctxE.ellipse(largo * 0.12, -largo * 0.05, largo * 0.16, largo * 0.1, 0.4, 0, Math.PI * 2);
                ctxE.fill();
            }
            ctxE.restore();
            ctxE.globalAlpha = 1;
        }
        // Ondas que se aquietan
        ondas = ondas.filter((o) => o.alfa > 0.01);
        for (const o of ondas) {
            o.r += (tranquilo ? 0.5 : 1.15) * devicePixelRatio;
            o.alfa *= 0.986;
            for (let i = 0; i < 3; i++) {
                ctxE.strokeStyle = 'rgba(255,253,248,' + (o.alfa * (1 - i * 0.3)) + ')';
                ctxE.lineWidth = 1.6 * devicePixelRatio;
                ctxE.beginPath();
                ctxE.arc(o.x, o.y, Math.max(o.r - i * 14 * devicePixelRatio, 1), 0, Math.PI * 2);
                ctxE.stroke();
            }
        }
    }
    requestAnimationFrame(animarEstanque);

    // ---------- Faroles (solo en este dispositivo) ----------
    const CLAVE = 'santuario-faroles-v1';
    let memoria = [];
    function cargarFaroles() {
        try {
            const crudo = localStorage.getItem(CLAVE);
            return S.sanearFaroles(crudo ? JSON.parse(crudo) : []);
        } catch (e) { return memoria; }
    }
    function guardarFaroles(faroles) {
        memoria = faroles;
        try { localStorage.setItem(CLAVE, JSON.stringify(faroles)); } catch (e) { /* memoria */ }
    }
    let faroles = cargarFaroles();
    const selectorVersiculoFarol = $('versiculo-farol');
    S.VERSICULOS.forEach((v) => {
        const opcion = document.createElement('option');
        opcion.value = v.id;
        opcion.textContent = v.referencia + ' · ' + v.tema;
        selectorVersiculoFarol.appendChild(opcion);
    });
    selectorVersiculoFarol.value = 'salmo-27-1';

    let farolRecienSoltado = null;
    function pintarFaroles() {
        const cielo = $('cielo-faroles');
        cielo.innerHTML = '';
        if (!faroles.length) {
            const p = document.createElement('p');
            p.className = 'cielo-vacio';
            p.textContent = 'El cielo espera tu primera luz.';
            cielo.appendChild(p);
            return;
        }
        faroles.forEach((farol, i) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'farol' + (farol.id === farolRecienSoltado ? ' soltando' : '');
            btn.title = 'Tocar para apagar este farol';
            btn.setAttribute('aria-label', 'Farol de oración: ' + farol.texto + ' (' + (S.versiculoPorId(farol.versiculoId) || {}).referencia + '). Tocar para apagarlo.');
            // Posición estable derivada del índice: cielo ordenado, sin solapes graves.
            const cols = 5;
            const col = i % cols;
            const fila = Math.floor(i / cols) % 3;
            btn.style.left = (6 + col * 18 + (fila % 2) * 5) + '%';
            btn.style.top = (12 + fila * 30) + '%';
            btn.style.animationDelay = (i * 0.7) + 's';
            const luz = document.createElement('span');
            luz.className = 'luz';
            const texto = document.createElement('span');
            texto.className = 'texto';
            texto.textContent = farol.texto;
            btn.append(luz, texto);
            btn.addEventListener('click', () => {
                faroles = S.apagarFarol(faroles, farol.id);
                guardarFaroles(faroles);
                pintarFaroles();
            });
            cielo.appendChild(btn);
        });
    }
    pintarFaroles();
    $('form-farol').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = $('texto-farol');
        if (!input.value.trim()) return;
        faroles = S.encenderFarol(faroles, input.value, new Date().toISOString(), selectorVersiculoFarol.value);
        farolRecienSoltado = faroles.length ? faroles[faroles.length - 1].id : null;
        guardarFaroles(faroles);
        input.value = '';
        pintarFaroles();
        if (sonidoActivo) { campana(0.09); koto(gradoActual + 5, 0.24); }
    });

    // Regalar un farol: el texto viaja en el propio enlace, sin servidor.
    $('btn-regalar').addEventListener('click', async () => {
        const escrito = $('texto-farol').value.trim();
        const texto = escrito || (faroles.length ? faroles[faroles.length - 1].texto : '');
        if (!texto) {
            $('aviso-regalar').textContent = 'Escribe primero tu oración o enciende un farol, y luego regálalo. 🏮';
            $('texto-farol').focus();
            return;
        }
        const versiculoRegalo = escrito ? selectorVersiculoFarol.value
            : (faroles.length ? faroles[faroles.length - 1].versiculoId : selectorVersiculoFarol.value);
        const codigo = S.codificarRegalo(texto, $('firma-farol').value, versiculoRegalo);
        const enlace = location.origin + location.pathname + '#regalo=' + codigo;
        const mensaje = '🏮 Encendí este farol de oración por ti en el Santuario de la Calidez, con un versículo para contemplar despacio:';
        try {
            if (navigator.share) {
                await navigator.share({ title: 'Un farol para ti 🏮', text: mensaje, url: enlace });
                $('aviso-regalar').textContent = 'Farol regalado. Que su luz llegue. 🌸';
            } else {
                await navigator.clipboard.writeText(mensaje + ' ' + enlace);
                $('aviso-regalar').textContent = 'Enlace copiado: pégalo donde quieras regalarlo. 💌';
            }
        } catch (e) {
            if (e && e.name !== 'AbortError') $('aviso-regalar').textContent = 'No se pudo compartir; inténtalo otra vez.';
        }
    });

    // Farol recibido: lo primero que ve quien llega con un regalo.
    (function recibirRegalo() {
        const coincidencia = location.hash.match(/^#regalo=([A-Za-z0-9_-]+)$/);
        if (!coincidencia) return;
        const regalo = S.decodificarRegalo(coincidencia[1]);
        if (!regalo) return;
        $('regalo-texto').textContent = '«' + regalo.texto + '»';
        const versiculoRecibido = S.versiculoPorId(regalo.versiculoId);
        $('regalo-versiculo').textContent = versiculoRecibido ? '«' + versiculoRecibido.texto + '»' : '';
        $('regalo-referencia').textContent = versiculoRecibido ? versiculoRecibido.referencia + ' · Reina-Valera 1909' : '';
        $('regalo-firma').textContent = regalo.firma ? '— ' + regalo.firma : '';
        $('regalo-recibido').hidden = false;
        $('btn-guardar-regalo').addEventListener('click', () => {
            faroles = S.encenderFarol(faroles, regalo.texto, new Date().toISOString(), regalo.versiculoId);
            guardarFaroles(faroles);
            pintarFaroles();
            $('aviso-regalo').textContent = 'Guardado en tu cielo de faroles. 🏮 Puedes verlo en la estación de los faroles.';
            $('btn-guardar-regalo').disabled = true;
        });
    })();

    // ---------- Sala del silencio ----------
    let silencioTimer = null;
    let silencioFin = 0;
    function terminarSilencio(completado) {
        clearInterval(silencioTimer);
        silencioTimer = null;
        $('btn-salir-silencio').hidden = true;
        document.querySelectorAll('.btn-silencio').forEach((b) => { b.hidden = false; });
        $('reloj-silencio').textContent = completado
            ? 'Gracias por este silencio. 🌸'
            : 'Saliste cuando lo necesitaste. Está bien.';
        if (completado && sonidoActivo) campana(0.14);
    }
    document.querySelectorAll('.btn-silencio').forEach((btn) => {
        btn.addEventListener('click', () => {
            const minutos = Number(btn.dataset.minutos);
            silencioFin = Date.now() + minutos * 60000;
            document.querySelectorAll('.btn-silencio').forEach((b) => { b.hidden = true; });
            $('btn-salir-silencio').hidden = false;
            const tick = () => {
                const restante = Math.max(0, silencioFin - Date.now());
                const m = Math.floor(restante / 60000);
                const s = Math.floor((restante % 60000) / 1000);
                $('reloj-silencio').textContent = m + ':' + String(s).padStart(2, '0') + ' de silencio';
                if (restante <= 0) terminarSilencio(true);
            };
            tick();
            silencioTimer = setInterval(tick, 500);
        });
    });
    $('btn-salir-silencio').addEventListener('click', () => terminarSilencio(false));

    // ---------- Tarjeta de cierre ----------
    function dibujarTarjeta() {
        const c = document.createElement('canvas');
        c.width = 1200; c.height = 1500;
        const x = c.getContext('2d');
        const grad = x.createLinearGradient(0, 0, 0, 1500);
        grad.addColorStop(0, '#fdfaf3');
        grad.addColorStop(0.6, '#f7eedd');
        grad.addColorStop(1, '#eef0e4');
        x.fillStyle = grad;
        x.fillRect(0, 0, 1200, 1500);
        // Sol cálido
        const sol = x.createRadialGradient(600, 430, 40, 600, 430, 320);
        sol.addColorStop(0, 'rgba(255,248,230,1)');
        sol.addColorStop(0.45, 'rgba(246,217,168,0.9)');
        sol.addColorStop(1, 'rgba(217,154,61,0)');
        x.fillStyle = sol;
        x.beginPath(); x.arc(600, 430, 320, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#d99a3d';
        x.font = '150px Georgia, serif';
        x.textAlign = 'center';
        x.fillText('温', 600, 490);
        x.fillStyle = '#3d3830';
        x.font = '58px Georgia, serif';
        x.fillText('Santuario de la Calidez', 600, 700);
        const versiculoTarjeta = ($('tarjeta-favorito').checked && favoritos.length)
            ? S.versiculoPorId(favoritos[favoritos.length - 1]) : versiculoHoy;
        x.fillStyle = '#6b7f5e';
        x.font = '34px Georgia, serif';
        x.fillText('VERSÍCULO PARA CONTEMPLAR', 600, 790);
        x.fillStyle = '#3d3830';
        x.font = 'italic 46px Georgia, serif';
        const palabras = ('«' + versiculoTarjeta.texto + '»').split(' ');
        const lineas = [];
        let linea = '';
        palabras.forEach((palabraSuelta) => {
            if ((linea + ' ' + palabraSuelta).trim().length > 38) { lineas.push(linea.trim()); linea = palabraSuelta; }
            else linea += ' ' + palabraSuelta;
        });
        if (linea.trim()) lineas.push(linea.trim());
        lineas.slice(0, 6).forEach((l, i) => x.fillText(l, 600, 870 + i * 62));
        x.fillStyle = '#9a6414';
        x.font = '40px Georgia, serif';
        x.fillText(versiculoTarjeta.referencia + ' · Reina-Valera 1909', 600, 870 + Math.min(lineas.length, 6) * 62 + 20);
        let y = 870 + Math.min(lineas.length, 6) * 62 + 110;
        if ($('incluir-farol').checked && faroles.length) {
            x.fillStyle = '#3d3830';
            x.font = 'italic 42px Georgia, serif';
            const texto = '🏮 «' + faroles[faroles.length - 1].texto + '»';
            x.fillText(texto.length > 52 ? texto.slice(0, 52) + '…' : texto, 600, y);
            y += 90;
        }
        x.fillStyle = '#7a7264';
        x.font = '34px Georgia, serif';
        x.fillText(S.ESTACIONES[estacion].nombre + ' · ' + hoy.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }), 600, y + 60);
        x.font = 'italic 36px Georgia, serif';
        x.fillText('Que la calidez te acompañe. 🌸', 600, 1400);
        return c;
    }
    $('btn-tarjeta').addEventListener('click', () => {
        dibujarTarjeta().toBlob((blob) => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'santuario-calidez-' + S.claveFecha(hoy) + '.png';
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 4000);
            $('aviso-cierre').textContent = 'Tarjeta guardada. Llévala contigo.';
        });
    });
    $('btn-compartir').addEventListener('click', async () => {
        const texto = 'Santuario de la Calidez 🌸 «' + versiculoHoy.texto + '» — ' + versiculoHoy.referencia;
        try {
            const blob = await new Promise((res) => dibujarTarjeta().toBlob(res));
            const archivo = new File([blob], 'santuario-calidez.png', { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
                await navigator.share({ files: [archivo], text: texto });
            } else if (navigator.share) {
                await navigator.share({ text: texto });
            } else {
                await navigator.clipboard.writeText(texto);
                $('aviso-cierre').textContent = 'Texto copiado para compartir.';
            }
        } catch (e) {
            if (e && e.name !== 'AbortError') $('aviso-cierre').textContent = 'No se pudo compartir; descarga la tarjeta.';
        }
    });

    // ---------- Parallax vivo y estela de luz ----------
    const fondos = document.querySelectorAll('.estacion');
    if (!tranquilo) {
        let tickParallax = false;
        window.addEventListener('scroll', () => {
            if (tickParallax) return;
            tickParallax = true;
            requestAnimationFrame(() => {
                tickParallax = false;
                if (tranquilo) return;
                fondos.forEach((sec) => {
                    const r = sec.getBoundingClientRect();
                    if (r.bottom < 0 || r.top > window.innerHeight) return;
                    const avance = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
                    sec.style.setProperty('--py', (avance * -26).toFixed(1) + 'px');
                });
            });
        }, { passive: true });
        fondos.forEach((sec) => {
            sec.addEventListener('pointermove', (e) => {
                if (tranquilo) return;
                const r = sec.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - 0.5;
                const y = (e.clientY - r.top) / r.height - 0.5;
                sec.style.setProperty('--px', (x * -16).toFixed(1) + 'px');
            }, { passive: true });
        });
    }

    const lienzoEstela = $('estela');
    const ctxEstela = lienzoEstela.getContext('2d');
    let estela = [];
    function dimensionarEstela() {
        lienzoEstela.width = window.innerWidth;
        lienzoEstela.height = window.innerHeight;
    }
    dimensionarEstela();
    window.addEventListener('resize', dimensionarEstela);
    function sembrarLuz(x, y, cantidad) {
        if (tranquilo) return;
        for (let i = 0; i < (cantidad || 3); i++) {
            estela.push({
                x: x + (Math.random() - 0.5) * 26,
                y: y + (Math.random() - 0.5) * 26,
                r: 2 + Math.random() * 4.5,
                vx: (Math.random() - 0.5) * 0.7,
                vy: estacion === 'verano' ? -0.25 - Math.random() * 0.5 : 0.3 + Math.random() * 0.6,
                vida: 1,
                giro: Math.random() * Math.PI
            });
        }
        if (estela.length > 240) estela = estela.slice(-240);
    }
    let ultimoToque = 0;
    window.addEventListener('pointermove', (e) => {
        const ahora = performance.now();
        if (ahora - ultimoToque < 40) return;
        ultimoToque = ahora;
        sembrarLuz(e.clientX, e.clientY, 2);
    }, { passive: true });
    window.addEventListener('pointerdown', (e) => sembrarLuz(e.clientX, e.clientY, 10), { passive: true });
    function animarEstela() {
        requestAnimationFrame(animarEstela);
        if (document.hidden) return;
        ctxEstela.clearRect(0, 0, lienzoEstela.width, lienzoEstela.height);
        estela = estela.filter((p) => p.vida > 0.02);
        for (const p of estela) {
            p.x += p.vx + Math.sin(p.giro) * 0.4;
            p.y += p.vy;
            p.giro += 0.03;
            p.vida *= 0.965;
            ctxEstela.globalAlpha = p.vida * 0.85;
            ctxEstela.fillStyle = COLORES[S.ESTACIONES[estacion].particula];
            ctxEstela.beginPath();
            ctxEstela.ellipse(p.x, p.y, p.r, p.r * 0.55, p.giro, 0, Math.PI * 2);
            ctxEstela.fill();
            ctxEstela.globalAlpha = p.vida * 0.35;
            ctxEstela.fillStyle = '#f9c86e';
            ctxEstela.beginPath();
            ctxEstela.arc(p.x, p.y, p.r * 1.9, 0, Math.PI * 2);
            ctxEstela.fill();
        }
        ctxEstela.globalAlpha = 1;
    }
    requestAnimationFrame(animarEstela);
    // El jardín responde al tacto con una lluvia breve de su estación.
    $('jardin').addEventListener('pointerdown', (e) => sembrarLuz(e.clientX, e.clientY, 26));

    // ---------- Tres puertas ----------
    document.querySelectorAll('.puerta').forEach((btn) => {
        btn.addEventListener('click', () => {
            const datos = S.puerta(btn.dataset.puerta);
            if (!datos) return;
            document.querySelectorAll('.puerta').forEach((b) => b.classList.toggle('elegida', b === btn));
            destinoPuerta = datos.destino;
            const versiculoPuerta = S.versiculoPorId(datos.versiculoId);
            $('puerta-mensaje').textContent = datos.bienvenida + (versiculoPuerta
                ? ' «' + versiculoPuerta.texto + '» — ' + versiculoPuerta.referencia : '');
            const destino = document.getElementById(datos.destino);
            setTimeout(() => {
                destino.scrollIntoView({ behavior: tranquilo ? 'auto' : 'smooth' });
                if (btn.dataset.puerta === 'inquieta' && !respirando) $('btn-respirar').click();
                if (btn.dataset.puerta === 'agradecida') setTimeout(() => $('texto-farol').focus({ preventScroll: true }), tranquilo ? 50 : 700);
            }, tranquilo ? 60 : 650);
        });
    });

    // ---------- Respiración manteniendo el dedo ----------
    const zonaCirculo = document.querySelector('.circulo-zona');
    let manteniendo = false;
    zonaCirculo.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        manteniendo = true;
        circulo.classList.add('manteniendo');
        circulo.style.transitionDuration = tranquilo ? '0s' : '4s';
        circulo.style.transform = 'scale(1.28)';
        faseEl.textContent = 'inhala…';
    });
    const soltarCirculo = () => {
        if (!manteniendo) return;
        manteniendo = false;
        circulo.classList.remove('manteniendo');
        circulo.style.transitionDuration = tranquilo ? '0s' : '6s';
        circulo.style.transform = 'scale(0.72)';
        faseEl.textContent = 'suelta…';
        respiraciones++;
        $('contador-respiraciones').textContent = respiraciones;
        if (sonidoActivo) koto(gradoActual, 0.2);
    };
    zonaCirculo.addEventListener('pointerup', soltarCirculo);
    zonaCirculo.addEventListener('pointerleave', soltarCirculo);
    zonaCirculo.addEventListener('pointercancel', soltarCirculo);

    // ---------- Llama que se inclina ----------
    const llama = document.querySelector('.llama');
    $('silencio').addEventListener('pointermove', (e) => {
        if (tranquilo) return;
        const r = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        llama.style.setProperty('--inclinacion', (x * 16).toFixed(1) + 'deg');
    }, { passive: true });

    // ---------- Progreso del recorrido ----------
    const visitadas = new Set();
    const enlaces = document.querySelectorAll('.ruta a[data-estacion]');
    function marcar(id) {
        visitadas.add(id);
        enlaces.forEach((a) => {
            a.classList.toggle('visitada', visitadas.has(a.dataset.estacion));
            a.classList.toggle('actual', a.dataset.estacion === id);
        });
        $('progreso').textContent = visitadas.size + ' de 7 estaciones';
    }
    if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entradas) => {
            entradas.forEach((e) => { if (e.isIntersecting) marcar(e.target.id); });
        }, { rootMargin: '-35% 0px -50% 0px' });
        document.querySelectorAll('.estacion').forEach((s) => obs.observe(s));
    } else {
        marcar('umbral');
    }
})();
