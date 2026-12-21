// santuario.js — Lógica pura del Santuario de la Calidez.
// Sin DOM: estación por fecha, palabra del día, respiración y faroles.
(function (global) {
    'use strict';

    const PALABRAS = [
        { palabra: 'gratitud', frase: 'Gracias por lo que ya está.' },
        { palabra: 'presencia', frase: 'Estar aquí, sin prisa, ya es suficiente.' },
        { palabra: 'ternura', frase: 'Lo suave también sostiene.' },
        { palabra: 'paciencia', frase: 'Cada cosa florece a su tiempo.' },
        { palabra: 'calidez', frase: 'Que tu luz abrigue sin quemar.' },
        { palabra: 'respeto', frase: 'Todo lo que existe merece ser mirado con cuidado.' },
        { palabra: 'silencio', frase: 'En el vacío también habla el alma.' },
        { palabra: 'compasión', frase: 'Nadie carga su peso del todo solo.' },
        { palabra: 'humildad', frase: 'La taza vacía puede recibir.' },
        { palabra: 'esperanza', frase: 'Aun en invierno, la raíz trabaja.' },
        { palabra: 'serenidad', frase: 'El agua quieta refleja el cielo.' },
        { palabra: 'cuidado', frase: 'Atender lo pequeño es una forma de oración.' }
    ];

    const ESTACIONES = {
        primavera: {
            nombre: 'Primavera', kanji: '春', particula: 'petalo',
            haiku: 'Pétalo que cae\nsin pedir permiso al viento:\nla tierra lo acoge.'
        },
        verano: {
            nombre: 'Verano', kanji: '夏', particula: 'luciernaga',
            haiku: 'Luciérnaga breve\nenciende su pequeña fe\nen la hierba oscura.'
        },
        otono: {
            nombre: 'Otoño', kanji: '秋', particula: 'hoja',
            haiku: 'Hoja que se suelta\nno ha perdido su color:\nlo entrega al suelo.'
        },
        invierno: {
            nombre: 'Invierno', kanji: '冬', particula: 'nieve',
            haiku: 'Nieve sobre el tejado:\nel mundo baja la voz\ny escucha su alma.'
        }
    };

    // Hemisferio norte, como referencia suave del ciclo natural.
    function estacionPorFecha(fecha) {
        const mes = fecha.getMonth() + 1;
        const dia = fecha.getDate();
        const valor = mes * 100 + dia;
        if (valor >= 320 && valor < 621) return 'primavera';
        if (valor >= 621 && valor < 923) return 'verano';
        if (valor >= 923 && valor < 1221) return 'otono';
        return 'invierno';
    }

    function claveFecha(fecha) {
        return fecha.getFullYear() + '-' + (fecha.getMonth() + 1) + '-' + fecha.getDate();
    }

    // Determinista: la misma palabra para todas las personas ese día.
    function palabraDelDia(fecha) {
        const clave = claveFecha(fecha);
        let hash = 0;
        for (let i = 0; i < clave.length; i++) {
            hash = ((hash << 5) - hash + clave.charCodeAt(i)) | 0;
        }
        return PALABRAS[Math.abs(hash) % PALABRAS.length];
    }

    // Ritmo de respiración: fases con duración en segundos.
    const RITMOS = {
        sereno: [
            { nombre: 'inhala', segundos: 4 },
            { nombre: 'sostén', segundos: 4 },
            { nombre: 'suelta', segundos: 6 }
        ],
        suave: [
            { nombre: 'inhala', segundos: 3 },
            { nombre: 'suelta', segundos: 4 }
        ],
        profundo: [
            { nombre: 'inhala', segundos: 5 },
            { nombre: 'sostén', segundos: 5 },
            { nombre: 'suelta', segundos: 8 }
        ]
    };

    function duracionCiclo(ritmo) {
        return (RITMOS[ritmo] || RITMOS.sereno).reduce((s, f) => s + f.segundos, 0);
    }

    // En qué fase estamos tras `segundos` desde el inicio del ciclo.
    function faseEn(ritmo, segundos) {
        const fases = RITMOS[ritmo] || RITMOS.sereno;
        let t = segundos % duracionCiclo(ritmo);
        for (const fase of fases) {
            if (t < fase.segundos) return { nombre: fase.nombre, restante: fase.segundos - t, total: fase.segundos };
            t -= fase.segundos;
        }
        return { nombre: fases[0].nombre, restante: fases[0].segundos, total: fases[0].segundos };
    }

    // Faroles de intención: solo viven en el dispositivo de la persona.
    const MAX_FAROLES = 60;
    const MAX_TEXTO = 140;

    function sanearFaroles(valor) {
        if (!Array.isArray(valor)) return [];
        return valor
            .filter((f) => f && typeof f.texto === 'string' && f.texto.trim())
            .map((f) => ({
                id: typeof f.id === 'string' ? f.id : String(f.fecha || Math.random()),
                texto: f.texto.trim().slice(0, MAX_TEXTO),
                fecha: typeof f.fecha === 'string' ? f.fecha : '',
                versiculoId: versiculoPorId(f.versiculoId) ? f.versiculoId : 'salmo-27-1'
            }))
            .slice(-MAX_FAROLES);
    }

    function encenderFarol(faroles, texto, fechaISO, versiculoId) {
        const limpio = String(texto || '').trim().slice(0, MAX_TEXTO);
        if (!limpio) return sanearFaroles(faroles);
        const nuevo = { id: fechaISO + '-' + limpio.length, texto: limpio, fecha: fechaISO,
            versiculoId: versiculoPorId(versiculoId) ? versiculoId : 'salmo-27-1' };
        return sanearFaroles([...sanearFaroles(faroles), nuevo]);
    }

    function apagarFarol(faroles, id) {
        return sanearFaroles(faroles).filter((f) => f.id !== id);
    }

    // Farol de regalo: viaja dentro del enlace (#regalo=…), sin servidor.
    // Solo se comparte si la persona toca «Regalar este farol».
    const MAX_FIRMA = 40;
    function codificarRegalo(texto, firma, versiculoId) {
        const limpio = String(texto || '').trim().slice(0, MAX_TEXTO);
        if (!limpio) return '';
        const datos = { t: limpio, d: String(firma || '').trim().slice(0, MAX_FIRMA), v: versiculoPorId(versiculoId) ? versiculoId : 'salmo-27-1' };
        const binario = unescape(encodeURIComponent(JSON.stringify(datos)));
        return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    function decodificarRegalo(codigo) {
        try {
            const base64 = String(codigo || '').replace(/-/g, '+').replace(/_/g, '/');
            if (!base64 || base64.length > 2000) return null;
            const datos = JSON.parse(decodeURIComponent(escape(atob(base64))));
            const texto = String((datos && datos.t) || '').trim().slice(0, MAX_TEXTO);
            if (!texto) return null;
            return { texto, firma: String((datos && datos.d) || '').trim().slice(0, MAX_FIRMA), versiculoId: versiculoPorId(datos && datos.v) ? datos.v : 'salmo-27-1' };
        } catch (e) { return null; }
    }


    // Tres puertas del umbral: cada persona entra según cómo llega.
    // La ruta es sugerida; nunca bloquea el recorrido completo.
    const PUERTAS = {
        cansada: {
            nombre: 'Cansada', destino: 'silencio', versiculoId: 'mateo-11-28',
            bienvenida: 'Ven, descansa. No tienes que hacer nada: solo estar con la luz un rato.',
            ruta: ['silencio', 'luz', 'sello']
        },
        inquieta: {
            nombre: 'Inquieta', destino: 'agua', versiculoId: 'filipenses-4-6-7',
            bienvenida: 'Ven, respira. Primero el aire, después el agua: la mente se aquieta sola.',
            ruta: ['agua', 'silencio', 'sello']
        },
        agradecida: {
            nombre: 'Agradecida', destino: 'fuego', versiculoId: 'salmo-103-1-2',
            bienvenida: 'Qué bonito llegar así. Enciende tu farol y deja tu gratitud flotando.',
            ruta: ['fuego', 'palabra', 'sello']
        }
    };
    function puerta(clave) { return PUERTAS[clave] || null; }
    function rutaPuerta(clave) {
        const p = PUERTAS[clave];
        return p ? p.ruta.slice() : ESTACIONES_RITO.map((e) => e.clave);
    }

    // Música generada: escala miyako-bushi (in) sobre Re.
    // Semitonos desde la tónica: 0, 1, 5, 7, 8.
    const ESCALA_MIYAKO = [0, 1, 5, 7, 8];
    const TONICA = 293.66; // Re4
    function frecuenciaNota(grado, octava) {
        const oct = octava || 0;
        const indice = ((grado % ESCALA_MIYAKO.length) + ESCALA_MIYAKO.length) % ESCALA_MIYAKO.length;
        const vueltas = Math.floor(grado / ESCALA_MIYAKO.length);
        const semitonos = ESCALA_MIYAKO[indice] + 12 * (vueltas + oct);
        return TONICA * Math.pow(2, semitonos / 12);
    }
    const INTENSIDADES = { silencio: 0, suave: 0.35, inmersivo: 0.6 };
    function intensidadValida(nombre) { return Object.prototype.hasOwnProperty.call(INTENSIDADES, nombre); }


    // ---------- Versículos: el corazón del santuario ----------
    // Texto Reina-Valera 1909 (dominio público), verificado contra la
    // edición RVR1909; solo se modernizan tildes arcaicas (á→a, fué→fue).
    const VERSICULOS = [
        { id: 'salmo-46-10', referencia: 'Salmo 46:10', tema: 'quietud',
          texto: 'Estad quietos, y conoced que yo soy Dios: ensalzado he de ser entre las gentes, ensalzado seré en la tierra.',
          pregunta: '¿Qué ruido de tu día necesita aquietarse para que puedas conocer a Dios en la quietud?',
          inhala: 'Estad quietos', exhala: 'y conoced que yo soy Dios',
          oracion: 'Señor, aquieta mi alma y enséñame a conocerte en el silencio.' },
        { id: 'genesis-2-7', referencia: 'Génesis 2:7', tema: 'aliento',
          texto: 'Formó, pues, Jehová Dios al hombre del polvo de la tierra, y alentó en su nariz soplo de vida; y fue el hombre en alma viviente.',
          pregunta: 'Cada respiración es un soplo recibido: ¿qué parte de tu vida quieres volver a sentir viva hoy?',
          inhala: 'alentó en su nariz soplo de vida', exhala: 'y fue el hombre en alma viviente',
          oracion: 'Gracias, Dios, por tu soplo en mí. Renueva mi alma viviente.' },
        { id: 'salmo-23-2-3', referencia: 'Salmo 23:2-3', tema: 'reposo',
          texto: 'En lugares de delicados pastos me hará yacer: junto a aguas de reposo me pastoreará. Confortará mi alma; guiaráme por sendas de justicia por amor de su nombre.',
          pregunta: '¿Junto a qué aguas de reposo necesita yacer tu alma hoy, sin empujar nada?',
          inhala: 'junto a aguas de reposo me pastoreará', exhala: 'Confortará mi alma',
          oracion: 'Pastor mío, llévame a tus aguas de reposo y conforta mi alma.' },
        { id: 'eclesiastes-3-1', referencia: 'Eclesiastés 3:1', tema: 'tiempo',
          texto: 'Para todas las cosas hay sazón, y todo lo que se quiere debajo del cielo, tiene su tiempo:',
          pregunta: '¿Qué tiempo estás viviendo hoy, y qué te pide aceptar en vez de apresurar?',
          inhala: 'Para todas las cosas hay sazón', exhala: 'todo lo que se quiere debajo del cielo, tiene su tiempo',
          oracion: 'Señor del tiempo, enséñame a habitar mi sazón con paz.' },
        { id: 'salmo-27-1', referencia: 'Salmo 27:1', tema: 'luz',
          texto: 'JEHOVÁ es mi luz y mi salvación: ¿de quién temeré? Jehová es la fortaleza de mi vida: ¿de quién he de atemorizarme?',
          pregunta: '¿Qué temor quieres poner hoy bajo la luz de Dios, como un farol encendido?',
          inhala: 'JEHOVÁ es mi luz y mi salvación', exhala: '¿de quién temeré?',
          oracion: 'Tú eres mi luz, Señor: enciende mi oración y aparta mi temor.' },
        { id: 'mateo-11-28', referencia: 'Mateo 11:28', tema: 'descanso', momento: 'noche',
          texto: 'Venid a mí todos los que estáis trabajados y cargados, que yo os haré descansar.',
          pregunta: '¿Qué carga traes hoy que podrías soltar, aunque sea por este minuto, en sus manos?',
          inhala: 'Venid a mí todos los que estáis trabajados y cargados', exhala: 'que yo os haré descansar',
          oracion: 'Jesús, vengo cargada: hazme descansar en ti.' },
        { id: 'numeros-6-24-26', referencia: 'Números 6:24-26', tema: 'bendición',
          texto: 'Jehová te bendiga, y te guarde: Haga resplandecer Jehová su rostro sobre ti, y haya de ti misericordia: Jehová alce a ti su rostro, y ponga en ti paz.',
          pregunta: '¿Sobre quién quieres pronunciar hoy esta bendición, en voz alta o en silencio?',
          inhala: 'Jehová te bendiga, y te guarde', exhala: 'y ponga en ti paz',
          oracion: 'Bendíceme y guárdame, Señor, y pon en mí tu paz.' },
        { id: 'filipenses-4-6-7', referencia: 'Filipenses 4:6-7', tema: 'paz',
          texto: 'Por nada estéis afanosos; sino sean notorias vuestras peticiones delante de Dios en toda oración y ruego, con hacimiento de gracias. Y la paz de Dios, que sobrepuja todo entendimiento, guardará vuestros corazones y vuestros entendimientos en Cristo Jesús.',
          pregunta: '¿Qué afán quieres convertir hoy en oración con gracias, en vez de cargarlo sola?',
          inhala: 'Por nada estéis afanosos', exhala: 'la paz de Dios guardará vuestros corazones',
          oracion: 'Dios de paz, guarda mi corazón y mi entendimiento en Cristo Jesús.' },
        { id: 'salmo-103-1-2', referencia: 'Salmo 103:1-2', tema: 'gratitud',
          texto: 'BENDICE, alma mía, a Jehová; y bendigan todas mis entrañas su santo nombre. Bendice, alma mía a Jehová, y no olvides ninguno de sus beneficios.',
          pregunta: '¿Qué beneficio de Dios no quieres olvidar hoy? ¿Puedes nombrarlo despacio?',
          inhala: 'Bendice, alma mía, a Jehová', exhala: 'y no olvides ninguno de sus beneficios',
          oracion: 'Te bendigo, Señor, con todo mi ser: gracias por tus beneficios.' },
        { id: 'isaias-40-31', referencia: 'Isaías 40:31', tema: 'fuerzas nuevas',
          texto: 'Mas los que esperan a Jehová tendrán nuevas fuerzas; levantarán las alas como águilas; correrán, y no se cansarán; caminarán, y no se fatigarán.',
          pregunta: '¿En qué espera necesitas hoy fuerzas nuevas, sin correr todavía?',
          inhala: 'los que esperan a Jehová tendrán nuevas fuerzas', exhala: 'levantarán las alas como águilas',
          oracion: 'Espero en ti, Señor: renueva mis fuerzas como las del águila.' },
        { id: 'isaias-41-10', referencia: 'Isaías 41:10', tema: 'compañía',
          texto: 'No temas, que yo soy contigo; no desmayes, que yo soy tu Dios que te esfuerzo: siempre te ayudaré, siempre te sustentaré con la diestra de mi justicia.',
          pregunta: '¿Dónde necesitas escuchar hoy, como si fuera solo para ti: «yo soy contigo»?',
          inhala: 'No temas, que yo soy contigo', exhala: 'siempre te sustentaré',
          oracion: 'No desmayo, Dios mío: susténtame con tu diestra.' },
        { id: 'lamentaciones-3-22-23', referencia: 'Lamentaciones 3:22-23', tema: 'misericordia nueva', momento: 'manana',
          texto: 'Es por la misericordia de Jehová que no somos consumidos, porque nunca decayeron sus misericordias. Nuevas son cada mañana; grande es tu fidelidad.',
          pregunta: '¿Qué misericordia nueva te ha alcanzado esta mañana, aunque sea pequeña?',
          inhala: 'nunca decayeron sus misericordias', exhala: 'Nuevas son cada mañana; grande es tu fidelidad',
          oracion: 'Grande es tu fidelidad, Señor: gracias por tu misericordia de hoy.' },
        { id: 'juan-14-27', referencia: 'Juan 14:27', tema: 'paz de Cristo',
          texto: 'La paz os dejo, mi paz os doy: no como el mundo la da, yo os la doy. No se turbe vuestro corazón, ni tenga miedo.',
          pregunta: '¿Qué turbación de tu corazón quieres entregar a esta paz que no es como la del mundo?',
          inhala: 'La paz os dejo, mi paz os doy', exhala: 'No se turbe vuestro corazón, ni tenga miedo',
          oracion: 'Jesús, recibo tu paz: que mi corazón no se turbe ni tema.' },
        { id: 'salmo-19-1', referencia: 'Salmo 19:1', tema: 'creación', momento: 'tarde',
          texto: 'Los cielos cuentan la gloria de Dios, y la expansión denuncia la obra de sus manos.',
          pregunta: 'Mira el jardín o el cielo un momento: ¿qué obra de sus manos te habla hoy sin palabras?',
          inhala: 'Los cielos cuentan la gloria de Dios', exhala: 'la expansión denuncia la obra de sus manos',
          oracion: 'Creador, que tu obra me enseñe a mirarte con asombro y respeto.' },
        { id: '1-tesalonicenses-5-18', referencia: '1 Tesalonicenses 5:18', tema: 'gracias en todo',
          texto: 'Dad gracias en todo; porque esta es la voluntad de Dios para con vosotros en Cristo Jesús.',
          pregunta: '¿Por qué cosa sencilla, incluso en medio de lo difícil, puedes dar gracias ahora?',
          inhala: 'Dad gracias en todo', exhala: 'esta es la voluntad de Dios para con vosotros en Cristo Jesús',
          oracion: 'En todo te doy gracias, Dios, en Cristo Jesús.' },
        { id: 'salmo-143-8', referencia: 'Salmo 143:8', tema: 'mañana', momento: 'manana',
          texto: 'Hazme oír por la mañana tu misericordia, porque en ti he confiado: hazme saber el camino por donde ande, porque a ti he alzado mi alma.',
          pregunta: '¿Qué misericordia necesitas oír hoy antes que cualquier otra voz?',
          inhala: 'Hazme oír por la mañana tu misericordia', exhala: 'porque a ti he alzado mi alma',
          oracion: 'Señor, hazme oír tu misericordia y muéstrame el camino de hoy.' },
        { id: 'juan-4-14', referencia: 'Juan 4:14', tema: 'agua viva', momento: 'tarde',
          texto: 'Mas el que bebiere del agua que yo le daré, para siempre no tendrá sed: mas el agua que yo le daré, será en él una fuente de agua que salte para vida eterna.',
          pregunta: '¿De qué sed vienes hoy, y qué fuente interior quieres dejar brotar?',
          inhala: 'el que bebiere del agua que yo le daré', exhala: 'será en él una fuente de agua que salte para vida eterna',
          oracion: 'Jesús, dame de tu agua viva y haz brotar tu fuente en mí.' },
        { id: 'salmo-4-8', referencia: 'Salmo 4:8', tema: 'noche', momento: 'noche',
          texto: 'En paz me acostaré, y asimismo dormiré; porque solo tú, Jehová, me harás estar confiado.',
          pregunta: '¿Qué puedes soltar esta noche para acostarte en paz, confiando en que Él guarda?',
          inhala: 'En paz me acostaré, y asimismo dormiré', exhala: 'solo tú, Jehová, me harás estar confiado',
          oracion: 'En paz me acuesto, Señor: solo tú me haces estar confiado.' },
        { id: 'salmo-91-1-2', referencia: 'Salmo 91:1-2', tema: 'abrigo', momento: 'noche',
          texto: 'El que habita al abrigo del Altísimo, morará bajo la sombra del Omnipotente. Diré yo a Jehová: Esperanza mía, y castillo mío; mi Dios, en él confiaré.',
          pregunta: '¿Qué significa para ti habitar, no solo visitar, el abrigo del Altísimo?',
          inhala: 'El que habita al abrigo del Altísimo', exhala: 'morará bajo la sombra del Omnipotente',
          oracion: 'Esperanza mía y castillo mío: en ti confiaré, Dios mío.' }
    ];
    function versiculoPorId(id) {
        return VERSICULOS.find((v) => v.id === id) || null;
    }
    // Determinista: el mismo versículo para todas las personas ese día.
    // `desplazamiento` permite pedir «otro versículo» sin perder el del día.
    function versiculoDelDia(fecha, desplazamiento) {
        const clave = claveFecha(fecha);
        let hash = 0;
        for (let i = 0; i < clave.length; i++) {
            hash = ((hash << 5) - hash + clave.charCodeAt(i)) | 0;
        }
        const indice = Math.abs(hash + (desplazamiento || 0)) % VERSICULOS.length;
        return VERSICULOS[indice];
    }
    // Las siete estaciones del rito (brief de la habitación cálida).
    const ESTACIONES_RITO = [
        { clave: 'umbral', nombre: 'El Umbral', gesto: 'respirar', versiculoId: 'salmo-46-10' },
        { clave: 'luz', nombre: 'La Luz', gesto: 'recibir', versiculoId: 'salmo-143-8' },
        { clave: 'agua', nombre: 'El Agua', gesto: 'tocar', versiculoId: 'juan-4-14' },
        { clave: 'fuego', nombre: 'El Fuego', gesto: 'encender', versiculoId: 'salmo-4-8' },
        { clave: 'silencio', nombre: 'El Silencio', gesto: 'estar', versiculoId: 'mateo-11-28' },
        { clave: 'palabra', nombre: 'La Palabra', gesto: 'escribir', versiculoId: 'eclesiastes-3-1' },
        { clave: 'sello', nombre: 'El Sello', gesto: 'sellar', versiculoId: 'numeros-6-24-26' }
    ];
    const VERSICULO_ESTACION = {
        umbral: 'salmo-46-10', luz: 'salmo-143-8', agua: 'juan-4-14',
        fuego: 'salmo-4-8', silencio: 'mateo-11-28', palabra: 'eclesiastes-3-1',
        sello: 'numeros-6-24-26',
        // Alias de la versión anterior, por si algo los recuerda:
        respiracion: 'genesis-2-7', estanque: 'salmo-23-2-3', jardin: 'eclesiastes-3-1',
        faroles: 'salmo-27-1', cierre: 'numeros-6-24-26'
    };
    function versiculoEstacion(clave) {
        return versiculoPorId(VERSICULO_ESTACION[clave]);
    }
    // Cláusulas para leer despacio, tocando: se parte por la puntuación.
    function clausulasVersiculo(texto) {
        return String(texto || '').split(/(?<=[;:,.])\s+/).map((c) => c.trim()).filter(Boolean);
    }

    // Favoritos y diario del alma: solo en el dispositivo.
    function sanearFavoritos(valor) {
        if (!Array.isArray(valor)) return [];
        return [...new Set(valor.filter((id) => versiculoPorId(id)))].slice(0, VERSICULOS.length);
    }
    function alternarFavorito(favoritos, id) {
        const limpios = sanearFavoritos(favoritos);
        if (!versiculoPorId(id)) return limpios;
        return limpios.includes(id) ? limpios.filter((f) => f !== id) : [...limpios, id];
    }
    const MAX_DIARIO = 120;
    const MAX_RESPUESTA = 600;
    function sanearDiario(valor) {
        if (!Array.isArray(valor)) return [];
        return valor
            .filter((e) => e && typeof e.respuesta === 'string' && e.respuesta.trim() && versiculoPorId(e.versiculoId))
            .map((e) => ({
                id: typeof e.id === 'string' ? e.id : String(e.fecha || Math.random()),
                versiculoId: e.versiculoId,
                respuesta: e.respuesta.trim().slice(0, MAX_RESPUESTA),
                fecha: typeof e.fecha === 'string' ? e.fecha : ''
            }))
            .slice(-MAX_DIARIO);
    }
    function agregarDiario(diario, versiculoId, respuesta, fechaISO) {
        const limpio = String(respuesta || '').trim().slice(0, MAX_RESPUESTA);
        if (!limpio || !versiculoPorId(versiculoId)) return sanearDiario(diario);
        return sanearDiario([...sanearDiario(diario),
            { id: fechaISO + '-' + limpio.length, versiculoId, respuesta: limpio, fecha: fechaISO }]);
    }
    function borrarDiario(diario, id) {
        return sanearDiario(diario).filter((e) => e.id !== id);
    }


    // ---------- La habitación: hora, regreso, sello y salida ----------
    // El momento del día tiñe la luz y elige el versículo.
    function momentoDelDia(fecha) {
        const h = fecha.getHours();
        if (h >= 5 && h < 12) return 'manana';
        if (h >= 12 && h < 19) return 'tarde';
        return 'noche';
    }
    // Temperatura de la luz según la hora real: amanecer dorado,
    // tarde suave, noche profunda y con más contraste.
    function temperaturaLuz(fecha) {
        const h = fecha.getHours();
        if (h >= 5 && h < 9) return { nombre: 'amanecer', foco: 'rgba(255,196,110,0.34)', brasa: 'rgba(190,90,40,0.20)' };
        if (h >= 9 && h < 17) return { nombre: 'dia', foco: 'rgba(255,214,150,0.26)', brasa: 'rgba(170,95,50,0.16)' };
        if (h >= 17 && h < 20) return { nombre: 'tarde', foco: 'rgba(255,170,95,0.30)', brasa: 'rgba(165,70,35,0.22)' };
        return { nombre: 'noche', foco: 'rgba(255,150,75,0.22)', brasa: 'rgba(150,55,25,0.28)' };
    }
    function hashTexto(clave) {
        let hash = 0;
        for (let i = 0; i < clave.length; i++) hash = ((hash << 5) - hash + clave.charCodeAt(i)) | 0;
        return Math.abs(hash);
    }
    // Versículo según la hora real y la estación del año: al volver
    // otro día (u otro momento) la palabra es distinta. Determinista.
    function versiculoSegunMomento(fecha, desplazamiento) {
        const momento = momentoDelDia(fecha);
        const estacion = estacionPorFecha(fecha);
        const preferidos = VERSICULOS.filter((v) => v.momento === momento);
        const bolsa = preferidos.length ? preferidos : VERSICULOS;
        // Día del calendario: mañana será, de verdad, otra palabra.
        const dia = Math.floor(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) / 86400000);
        const semillaEstacion = { primavera: 0, verano: 1, otono: 2, invierno: 3 }[estacion] || 0;
        const indice = Math.abs(dia + semillaEstacion + (desplazamiento || 0)) % bolsa.length;
        return bolsa[indice];
    }
    // Saludo de regreso: la habitación recuerda, sin rastrear a nadie.
    function saludoRegreso(ultimaVisitaISO, ahora) {
        if (!ultimaVisitaISO) return null;
        const antes = new Date(ultimaVisitaISO);
        if (isNaN(antes.getTime())) return null;
        if (claveFecha(antes) === claveFecha(ahora)) return null; // hoy ya estuvo: silencio amable
        return 'Volviste. La luz te estaba esperando.';
    }
    const FRASES_SALIDA = [
        'Vuelve cuando la luz esté baja.',
        'El silencio también te espera.',
        'La puerta queda abierta.'
    ];
    function fraseSalida(fecha) {
        return FRASES_SALIDA[hashTexto(claveFecha(fecha) + '|salida') % FRASES_SALIDA.length];
    }
    // El sello: un gesto, no una recompensa. No suma puntos ni insignias;
    // solo recuerda, en el dispositivo, qué estaciones fueron selladas.
    function sanearSellos(valor) {
        if (!Array.isArray(valor)) return [];
        const claves = ESTACIONES_RITO.map((e) => e.clave);
        return [...new Set(valor.filter((c) => claves.includes(c)))];
    }
    function presionarSello(sellos, clave) {
        const limpios = sanearSellos(sellos);
        if (!ESTACIONES_RITO.some((e) => e.clave === clave)) return limpios;
        return limpios.includes(clave) ? limpios : [...limpios, clave];
    }

    const api = {
        PALABRAS, ESTACIONES, RITMOS, MAX_FAROLES, MAX_TEXTO,
        estacionPorFecha, palabraDelDia, claveFecha,
        duracionCiclo, faseEn, sanearFaroles, encenderFarol, apagarFarol,
        MAX_FIRMA, codificarRegalo, decodificarRegalo,
        PUERTAS, puerta, rutaPuerta, ESCALA_MIYAKO, frecuenciaNota, INTENSIDADES, intensidadValida,
        VERSICULOS, versiculoPorId, versiculoDelDia, VERSICULO_ESTACION, versiculoEstacion,
        clausulasVersiculo, sanearFavoritos, alternarFavorito,
        MAX_DIARIO, MAX_RESPUESTA, sanearDiario, agregarDiario, borrarDiario,
        ESTACIONES_RITO, momentoDelDia, temperaturaLuz, versiculoSegunMomento,
        saludoRegreso, FRASES_SALIDA, fraseSalida, sanearSellos, presionarSello
    };

    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    global.Santuario = api;
})(typeof window !== 'undefined' ? window : globalThis);
