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
            ruta: ['silencio', 'respiracion', 'jardin', 'cierre']
        },
        inquieta: {
            nombre: 'Inquieta', destino: 'respiracion', versiculoId: 'filipenses-4-6-7',
            bienvenida: 'Ven, respira. Primero el aire, después el agua: la mente se aquieta sola.',
            ruta: ['respiracion', 'estanque', 'jardin', 'silencio', 'cierre']
        },
        agradecida: {
            nombre: 'Agradecida', destino: 'faroles', versiculoId: 'salmo-103-1-2',
            bienvenida: 'Qué bonito llegar así. Enciende tu farol y deja tu gratitud flotando.',
            ruta: ['faroles', 'jardin', 'respiracion', 'cierre']
        }
    };
    function puerta(clave) { return PUERTAS[clave] || null; }
    function rutaPuerta(clave) {
        const p = PUERTAS[clave];
        return p ? p.ruta.slice() : ['umbral', 'respiracion', 'estanque', 'jardin', 'faroles', 'silencio', 'cierre'];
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
        { id: 'mateo-11-28', referencia: 'Mateo 11:28', tema: 'descanso',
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
        { id: 'lamentaciones-3-22-23', referencia: 'Lamentaciones 3:22-23', tema: 'misericordia nueva',
          texto: 'Es por la misericordia de Jehová que no somos consumidos, porque nunca decayeron sus misericordias. Nuevas son cada mañana; grande es tu fidelidad.',
          pregunta: '¿Qué misericordia nueva te ha alcanzado esta mañana, aunque sea pequeña?',
          inhala: 'nunca decayeron sus misericordias', exhala: 'Nuevas son cada mañana; grande es tu fidelidad',
          oracion: 'Grande es tu fidelidad, Señor: gracias por tu misericordia de hoy.' },
        { id: 'juan-14-27', referencia: 'Juan 14:27', tema: 'paz de Cristo',
          texto: 'La paz os dejo, mi paz os doy: no como el mundo la da, yo os la doy. No se turbe vuestro corazón, ni tenga miedo.',
          pregunta: '¿Qué turbación de tu corazón quieres entregar a esta paz que no es como la del mundo?',
          inhala: 'La paz os dejo, mi paz os doy', exhala: 'No se turbe vuestro corazón, ni tenga miedo',
          oracion: 'Jesús, recibo tu paz: que mi corazón no se turbe ni tema.' },
        { id: 'salmo-19-1', referencia: 'Salmo 19:1', tema: 'creación',
          texto: 'Los cielos cuentan la gloria de Dios, y la expansión denuncia la obra de sus manos.',
          pregunta: 'Mira el jardín o el cielo un momento: ¿qué obra de sus manos te habla hoy sin palabras?',
          inhala: 'Los cielos cuentan la gloria de Dios', exhala: 'la expansión denuncia la obra de sus manos',
          oracion: 'Creador, que tu obra me enseñe a mirarte con asombro y respeto.' },
        { id: '1-tesalonicenses-5-18', referencia: '1 Tesalonicenses 5:18', tema: 'gracias en todo',
          texto: 'Dad gracias en todo; porque esta es la voluntad de Dios para con vosotros en Cristo Jesús.',
          pregunta: '¿Por qué cosa sencilla, incluso en medio de lo difícil, puedes dar gracias ahora?',
          inhala: 'Dad gracias en todo', exhala: 'esta es la voluntad de Dios para con vosotros en Cristo Jesús',
          oracion: 'En todo te doy gracias, Dios, en Cristo Jesús.' }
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
    const VERSICULO_ESTACION = {
        umbral: 'salmo-46-10', respiracion: 'genesis-2-7', estanque: 'salmo-23-2-3',
        jardin: 'eclesiastes-3-1', faroles: 'salmo-27-1', silencio: 'mateo-11-28',
        cierre: 'numeros-6-24-26'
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

    const api = {
        PALABRAS, ESTACIONES, RITMOS, MAX_FAROLES, MAX_TEXTO,
        estacionPorFecha, palabraDelDia, claveFecha,
        duracionCiclo, faseEn, sanearFaroles, encenderFarol, apagarFarol,
        MAX_FIRMA, codificarRegalo, decodificarRegalo,
        PUERTAS, puerta, rutaPuerta, ESCALA_MIYAKO, frecuenciaNota, INTENSIDADES, intensidadValida,
        VERSICULOS, versiculoPorId, versiculoDelDia, VERSICULO_ESTACION, versiculoEstacion,
        clausulasVersiculo, sanearFavoritos, alternarFavorito,
        MAX_DIARIO, MAX_RESPUESTA, sanearDiario, agregarDiario, borrarDiario
    };

    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    global.Santuario = api;
})(typeof window !== 'undefined' ? window : globalThis);
