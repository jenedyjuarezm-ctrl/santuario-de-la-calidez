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
        },
        contarlo: {
            nombre: 'Quiero contarlo', destino: 'umbral', versiculoId: 'salmo-46-10',
            bienvenida: 'Cuéntalo como te salga. Aquí nadie te juzga: solo te escuchamos y te traemos una palabra.',
            ruta: ['umbral', 'fuego', 'sello']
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
        ,
        { id: 'salmo-55-22', referencia: 'Salmo 55:22', tema: 'carga entregada',
          texto: 'Echa sobre Jehová tu carga, y él te sustentará; no dejará para siempre caído al justo.',
          pregunta: '¿Qué peso concreto quieres echar hoy sobre Jehová, en vez de seguir sosteniéndolo sola?',
          inhala: 'Echa sobre Jehová tu carga', exhala: 'y él te sustentará',
          oracion: 'Señor, te entrego esta carga: susténtame tú.' },
        { id: 'salmo-34-18', referencia: 'Salmo 34:18', tema: 'cercanía en el quebranto',
          texto: 'Cercano está Jehová a los quebrantados de corazón; y salvará a los contritos de espíritu.',
          pregunta: '¿Puedes sentir, aunque sea un poco, que Dios no está lejos de tu corazón quebrantado?',
          inhala: 'Cercano está Jehová a los quebrantados de corazón', exhala: 'y salvará a los contritos de espíritu',
          oracion: 'Quédate cerca, Señor: mi corazón te necesita aquí.' },
        { id: 'mateo-5-4', referencia: 'Mateo 5:4', tema: 'consolación',
          texto: 'Bienaventurados los que lloran: porque ellos recibirán consolación.',
          pregunta: '¿Qué lágrima tuya necesita hoy permiso para caer, sin esconderla?',
          inhala: 'Bienaventurados los que lloran', exhala: 'porque ellos recibirán consolación',
          oracion: 'Consuélame, Señor, en este llanto que tú sí ves.' },
        { id: 'salmo-147-3', referencia: 'Salmo 147:3', tema: 'heridas ligadas',
          texto: 'El sana a los quebrantados de corazón, y liga sus heridas.',
          pregunta: '¿Qué herida quieres dejar hoy en las manos que saben ligarla con ternura?',
          inhala: 'El sana a los quebrantados de corazón', exhala: 'y liga sus heridas',
          oracion: 'Sana mi corazón, Dios, y liga mis heridas despacio.' },
        { id: 'proverbios-3-5-6', referencia: 'Proverbios 3:5-6', tema: 'dirección',
          texto: 'Fíate de Jehová de todo tu corazón, y no estribes en tu prudencia. Reconócelo en todos tus caminos, y él enderezará tus veredas.',
          pregunta: '¿En qué camino necesitas reconocerlo hoy, antes de decidir el siguiente paso?',
          inhala: 'Fíate de Jehová de todo tu corazón', exhala: 'y él enderezará tus veredas',
          oracion: 'Endereza mis veredas, Señor: en ti me fío.' },
        { id: 'santiago-1-5', referencia: 'Santiago 1:5', tema: 'sabiduría pedida',
          texto: 'Y si alguno de vosotros tiene falta de sabiduría, demándela a Dios, el cual da a todos abundantemente, y no zahiere; y le será dada.',
          pregunta: '¿Qué sabiduría exacta quieres pedirle hoy, sin vergüenza de no saber?',
          inhala: 'si alguno tiene falta de sabiduría, demándela a Dios', exhala: 'y le será dada',
          oracion: 'Dame tu sabiduría, Dios, abundantemente y sin reproche.' },
        { id: 'salmo-32-8', referencia: 'Salmo 32:8', tema: 'camino enseñado',
          texto: 'Te haré entender, y te enseñaré el camino en que debes andar: sobre ti fijaré mis ojos.',
          pregunta: '¿Qué paso pequeño se aclara cuando recuerdas que sus ojos están sobre ti?',
          inhala: 'te enseñaré el camino en que debes andar', exhala: 'sobre ti fijaré mis ojos',
          oracion: 'Enséñame el camino, Señor, y mírame con tu cuidado.' },
        { id: '1-juan-1-9', referencia: '1 Juan 1:9', tema: 'perdón fiel',
          texto: 'Si confesamos nuestros pecados, él es fiel y justo para que nos perdone nuestros pecados, y nos limpie de toda maldad.',
          pregunta: '¿Qué quieres confesar hoy, creyendo que Él es fiel para perdonar y limpiar?',
          inhala: 'Si confesamos nuestros pecados, él es fiel y justo', exhala: 'para que nos perdone y nos limpie de toda maldad',
          oracion: 'Te confieso mi pecado, Señor: límpiame con tu fidelidad.' },
        { id: 'salmo-51-10', referencia: 'Salmo 51:10', tema: 'corazón limpio',
          texto: 'Crea en mí, oh Dios, un corazón limpio; y renueva un espíritu recto dentro de mí.',
          pregunta: '¿Qué rincón de tu corazón quieres que Dios cree de nuevo, desde cero?',
          inhala: 'Crea en mí, oh Dios, un corazón limpio', exhala: 'y renueva un espíritu recto dentro de mí',
          oracion: 'Crea en mí un corazón limpio, oh Dios.' },
        { id: 'efesios-4-32', referencia: 'Efesios 4:32', tema: 'perdonar como perdonados',
          texto: 'Antes sed los unos con los otros benignos, misericordiosos, perdonándoos los unos a los otros, como también Dios os perdonó en Cristo.',
          pregunta: '¿A quién necesitas mirar hoy con la misericordia con que Dios te miró a ti?',
          inhala: 'sed los unos con los otros benignos, misericordiosos', exhala: 'como también Dios os perdonó en Cristo',
          oracion: 'Hazme benigna y misericordiosa, Señor, como tú conmigo.' },
        { id: 'deuteronomio-31-8', referencia: 'Deuteronomio 31:8', tema: 'nunca desamparada',
          texto: 'Y Jehová es el que va delante de ti; él será contigo, no te dejará, ni te desamparará; no temas, ni te intimides.',
          pregunta: '¿Dónde necesitas recordar hoy que Él va delante de ti, y no detrás?',
          inhala: 'Jehová es el que va delante de ti; él será contigo', exhala: 'no te dejará, ni te desamparará',
          oracion: 'Ve delante de mí, Señor, y no me desampares.' },
        { id: 'salmo-27-10', referencia: 'Salmo 27:10', tema: 'recogida por Dios',
          texto: 'Aunque mi padre y mi madre me dejaran, Jehová con todo me recogerá.',
          pregunta: '¿Qué abandono o ausencia quieres dejar hoy en los brazos que recogen?',
          inhala: 'Aunque mi padre y mi madre me dejaran', exhala: 'Jehová con todo me recogerá',
          oracion: 'Recógeme, Jehová, cuando me sienta dejada.' },
        { id: 'jeremias-17-14', referencia: 'Jeremías 17:14', tema: 'sanidad pedida',
          texto: 'Sáname, oh Jehová, y seré sano; sálvame, y seré salvo: porque tú eres mi alabanza.',
          pregunta: '¿Por quién quieres orar hoy esta frase, nombrándolo despacio delante de Dios?',
          inhala: 'Sáname, oh Jehová, y seré sano', exhala: 'porque tú eres mi alabanza',
          oracion: 'Sáname, oh Jehová, y sálvame: tú eres mi alabanza.' },
        { id: 'salmo-41-3', referencia: 'Salmo 41:3', tema: 'sostén en el lecho',
          texto: 'Jehová lo sustentará sobre el lecho del dolor: mullirás toda su cama en su enfermedad.',
          pregunta: '¿Cómo imaginas ese cuidado tierno de Dios junto a la cama de quien amas?',
          inhala: 'Jehová lo sustentará sobre el lecho del dolor', exhala: 'mullirás toda su cama en su enfermedad',
          oracion: 'Sustenta, Señor, a quien amo en su lecho de dolor.' },
        { id: 'proverbios-15-1', referencia: 'Proverbios 15:1', tema: 'respuesta blanda',
          texto: 'La blanda respuesta quita la ira: mas la palabra áspera hace subir el furor.',
          pregunta: '¿Qué respuesta blanda podrías preparar hoy, antes de que la ira hable por ti?',
          inhala: 'La blanda respuesta quita la ira', exhala: 'mas la palabra áspera hace subir el furor',
          oracion: 'Pon blandura en mi boca, Señor, y quita mi ira.' },
        { id: 'santiago-1-19-20', referencia: 'Santiago 1:19-20', tema: 'pronto para oír',
          texto: 'Por esto, mis amados hermanos, todo hombre sea pronto para oir, tardío para hablar, tardío para airarse: Porque la ira del hombre no obra la justicia de Dios.',
          pregunta: '¿Qué necesitas oír primero, antes de responder desde el enojo?',
          inhala: 'pronto para oir, tardío para hablar', exhala: 'tardío para airarse',
          oracion: 'Hazme pronta para oír, Señor, y tardía para airarme.' },
        { id: 'efesios-4-26', referencia: 'Efesios 4:26', tema: 'enojo sin pecado',
          texto: 'Airaos, y no pequéis; no se ponga el sol sobre vuestro enojo;',
          pregunta: '¿Qué enojo necesitas nombrar hoy con verdad, sin dejar que se acueste contigo?',
          inhala: 'Airaos, y no pequéis', exhala: 'no se ponga el sol sobre vuestro enojo',
          oracion: 'Señor, que el sol no se ponga sobre mi enojo: límpiame.' },
        { id: 'jeremias-29-11', referencia: 'Jeremías 29:11', tema: 'pensamientos de paz',
          texto: 'Porque yo sé los pensamientos que tengo acerca de vosotros, dice Jehová, pensamientos de paz, y no de mal, para daros el fin que esperáis.',
          pregunta: '¿Qué futuro te cuesta imaginar en paz, y quieres volver a poner en sus manos?',
          inhala: 'yo sé los pensamientos que tengo acerca de vosotros', exhala: 'pensamientos de paz, y no de mal',
          oracion: 'Tus pensamientos son de paz, Señor: dame el fin que espero.' },
        { id: 'romanos-15-13', referencia: 'Romanos 15:13', tema: 'Dios de esperanza',
          texto: 'Y el Dios de esperanza os llene de todo gozo y paz creyendo, para que abundéis en esperanza por la virtud del Espíritu Santo.',
          pregunta: '¿De qué gozo y paz necesitas ser llena hoy, creyendo despacio?',
          inhala: 'el Dios de esperanza os llene de todo gozo y paz', exhala: 'para que abundéis en esperanza',
          oracion: 'Dios de esperanza, lléname de tu gozo y tu paz.' },
        { id: 'filipenses-4-19', referencia: 'Filipenses 4:19', tema: 'provisión',
          texto: 'Mi Dios, pues, suplirá todo lo que os falta conforme a sus riquezas en gloria en Cristo Jesús.',
          pregunta: '¿Qué falta concreta quieres presentar hoy, sin vergüenza, a tu Dios que suple?',
          inhala: 'Mi Dios suplirá todo lo que os falta', exhala: 'conforme a sus riquezas en gloria en Cristo Jesús',
          oracion: 'Suple lo que me falta, mi Dios, en Cristo Jesús.' },
        { id: 'mateo-6-33', referencia: 'Mateo 6:33', tema: 'buscar primero el reino',
          texto: 'Mas buscad primeramente el reino de Dios y su justicia, y todas estas cosas os serán añadidas.',
          pregunta: '¿Qué preocupación material quieres poner hoy en segundo lugar, tras su reino?',
          inhala: 'buscad primeramente el reino de Dios y su justicia', exhala: 'y todas estas cosas os serán añadidas',
          oracion: 'Tu reino primero, Señor: añade tú lo demás.' },
        { id: 'salmo-107-1', referencia: 'Salmo 107:1', tema: 'alabanza por su bondad',
          texto: 'Alabad a Jehová, porque es bueno; porque para siempre es su misericordia.',
          pregunta: '¿Qué bondad suya quieres alabar hoy en voz alta, aunque sea bajito?',
          inhala: 'Alabad a Jehová, porque es bueno', exhala: 'porque para siempre es su misericordia',
          oracion: 'Te alabo, Jehová, porque eres bueno para siempre.' },
        { id: 'salmo-23-1', referencia: 'Salmo 23:1', tema: 'nada me faltará',
          texto: 'Jehová es mi pastor; nada me faltará.',
          pregunta: '¿Qué escasez de hoy quieres mirar desde esta frase: «nada me faltará»?',
          inhala: 'Jehová es mi pastor', exhala: 'nada me faltará',
          oracion: 'Pastor mío, en ti nada me faltará.' }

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
        { clave: 'umbral', nombre: 'El Umbral', gesto: 'contar tu carga', versiculoId: 'salmo-46-10' },
        { clave: 'luz', nombre: 'La Luz', gesto: 'tocar el amanecer', versiculoId: 'salmo-143-8' },
        { clave: 'agua', nombre: 'El Agua', gesto: 'reunir los koi', versiculoId: 'juan-4-14' },
        { clave: 'fuego', nombre: 'El Fuego', gesto: 'encender faroles', versiculoId: 'salmo-4-8' },
        { clave: 'silencio', nombre: 'El Silencio', gesto: 'estar un momento', versiculoId: 'mateo-11-28' },
        { clave: 'palabra', nombre: 'La Palabra', gesto: 'completar y florecer', versiculoId: 'eclesiastes-3-1' },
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


    // ---------- «Cuéntale tu carga»: el santuario escucha ----------
    // Motor local y humilde: diccionario de palabras y frases en español.
    // Nada se envía a ningún servidor; el texto solo se guarda si la
    // persona decide guardarlo en su diario. No diagnostica ni promete:
    // acoge y trae una palabra pertinente para contemplar.
    const NECESIDADES = {
        cansancio: {
            nombre: 'cansancio y descanso',
            acogida: 'Escucho cansancio en tus palabras. Quédate un momento: no tienes que sostenerlo todo.',
            versiculos: ['mateo-11-28', 'isaias-40-31', 'salmo-55-22', 'salmo-23-2-3'],
            senales: [['cansada',3],['cansado',3],['cansancio',3],['agotada',3],['agotado',3],['exhausta',3],['exhausto',3],
                ['no puedo mas',4],['no doy mas',4],['sin fuerzas',3],['sin energia',3],['rendida',3],['rendido',3],
                ['descansar',2],['descanso',2],['dormir',1],['sin dormir',3],['insomnio',2],['trabajo demasiado',3],
                ['quemada',3],['quemado',3],['fatiga',3],['harta de todo',3],['harto de todo',3],['carga',1],['cargada',2],['cargado',2]]
        },
        miedo: {
            nombre: 'miedo y ansiedad',
            acogida: 'Escucho temor en tus palabras. Respira: aquí nadie te apura.',
            versiculos: ['isaias-41-10', 'juan-14-27', 'salmo-27-1', 'filipenses-4-6-7'],
            senales: [['miedo',3],['temor',3],['ansiedad',3],['ansiosa',3],['ansioso',3],['panico',4],['asustada',3],['asustado',3],
                ['nerviosa',2],['nervioso',2],['preocupada',2],['preocupado',2],['inquieta',2],['inquieto',2],['angustia',3],
                ['me tiembla',3],['no puedo respirar de',3],['terror',3],['amenaza',2],['peligro',2]]
        },
        tristeza: {
            nombre: 'tristeza y duelo',
            acogida: 'Escucho tristeza en tus palabras. Llora si lo necesitas: este lugar no te pide estar bien.',
            versiculos: ['salmo-34-18', 'mateo-5-4', 'salmo-147-3', 'lamentaciones-3-22-23'],
            senales: [['triste',3],['tristeza',3],['llorar',3],['lloro',3],['lagrimas',3],['duelo',4],['murio',4],['fallecio',4],
                ['perdi a',3],['perdida',3],['extrano a',3],['extrano mucho',3],['me hace falta',2],['deprimida',3],['deprimido',3],
                ['vacio por dentro',3],['corazon roto',4],['quebrantada',3],['quebrantado',3],['dolor del alma',3]]
        },
        soledad: {
            nombre: 'soledad',
            acogida: 'Escucho soledad en tus palabras. Quédate: en esta habitación no estás sola.',
            versiculos: ['deuteronomio-31-8', 'salmo-27-10', 'isaias-41-10', 'salmo-91-1-2'],
            senales: [['sola',3],['solo',2],['soledad',4],['nadie me',3],['nadie esta',3],['abandonada',4],['abandonado',4],
                ['sin nadie',3],['me dejaron',3],['invisible',3],['nadie me entiende',4],['lejos de todos',3],['aislada',3],['aislado',3]]
        },
        decision: {
            nombre: 'decisión e incertidumbre',
            acogida: 'Escucho una decisión pesando en tus palabras. No tienes que resolverla en este minuto.',
            versiculos: ['proverbios-3-5-6', 'santiago-1-5', 'salmo-32-8', 'salmo-143-8'],
            senales: [['decision',3],['decidir',3],['no se que hacer',4],['no se que decision',4],['que camino',3],['elegir',3],
                ['duda',2],['dudas',2],['incertidumbre',3],['no se si',2],['confundida',3],['confundido',3],['perdida sin rumbo',3],
                ['perdido sin rumbo',3],['sabiduria',2],['que hago',3],['encrucijada',4]]
        },
        culpa: {
            nombre: 'culpa y perdón',
            acogida: 'Escucho culpa en tus palabras. Acércate sin esconderte: hay perdón también para ti.',
            versiculos: ['1-juan-1-9', 'salmo-51-10', 'efesios-4-32', 'mateo-11-28'],
            senales: [['culpa',4],['culpable',4],['perdon',3],['perdonar',3],['perdone',3],['me equivoque',3],['hice mal',3],
                ['pecado',3],['verguenza',3],['arrepentida',3],['arrepentido',3],['no me perdono',4],['falle',2],['lastime a',3],['heri a',3]]
        },
        enfermedad: {
            nombre: 'enfermedad y preocupación por alguien',
            acogida: 'Escucho preocupación por la salud en tus palabras. Nombremos a esa persona despacio delante de Dios.',
            versiculos: ['jeremias-17-14', 'salmo-41-3', 'salmo-147-3', 'salmo-91-1-2'],
            senales: [['enferma',3],['enfermo',3],['enfermedad',3],['hospital',3],['cancer',4],['dolor fisico',3],['me duele',2],
                ['operacion',3],['cirugia',3],['diagnostico',3],['mi mama esta mal',4],['mi papa esta mal',4],['salud',2],
                ['fiebre',2],['tratamiento',2],['quimioterapia',4],['en cama',2]]
        },
        gratitud: {
            nombre: 'gratitud y alegría',
            acogida: 'Escucho gratitud en tus palabras. Qué bonito: celebremos despacio.',
            versiculos: ['salmo-103-1-2', '1-tesalonicenses-5-18', 'salmo-107-1', 'romanos-15-13'],
            senales: [['agradecida',4],['agradecido',4],['gracias',3],['gratitud',4],['alegria',3],['alegre',3],['feliz',3],
                ['bendecida',3],['bendecido',3],['gozo',3],['contenta',2],['contento',2],['buena noticia',3],['celebrar',2]]
        },
        enojo: {
            nombre: 'enojo',
            acogida: 'Escucho enojo en tus palabras. Puedes decirlo aquí con verdad, sin herir a nadie.',
            versiculos: ['proverbios-15-1', 'santiago-1-19-20', 'efesios-4-26'],
            senales: [['enojo',4],['enojada',4],['enojado',4],['ira',3],['furia',4],['rabia',4],['molesta',2],['molesto',2],
                ['indignada',3],['indignado',3],['me hirieron',3],['injusticia',3],['odio',3],['resentida',3],['resentido',3],['gritar',2]]
        },
        esperanza: {
            nombre: 'esperanza y futuro',
            acogida: 'Escucho búsqueda de esperanza en tus palabras. Miremos el mañana con una luz pequeña.',
            versiculos: ['jeremias-29-11', 'romanos-15-13', 'lamentaciones-3-22-23', 'isaias-40-31'],
            senales: [['esperanza',4],['futuro',3],['manana',1],['sueno',2],['suenos',2],['proposito',3],['nuevo comienzo',3],
                ['empezar de nuevo',3],['fe',2],['confiar',2],['esperar',2],['promesa',2],['horizonte',2]]
        },
        provision: {
            nombre: 'provisión y necesidad material',
            acogida: 'Escucho necesidad en tus palabras. Preséntala sin vergüenza: también eso es oración.',
            versiculos: ['filipenses-4-19', 'mateo-6-33', 'salmo-23-1', 'salmo-55-22'],
            senales: [['dinero',3],['no me alcanza',4],['deuda',3],['deudas',3],['comida',2],['hambre',3],['alquiler',3],
                ['trabajo',1],['sin trabajo',4],['desempleada',3],['desempleado',3],['pagar',2],['necesito proveer',3],
                ['escasez',3],['pobreza',3],['medicinas',2],['no tengo para',3]]
        }
    };
    const EJEMPLOS_CARGA = [
        'Estoy cansada de todo', 'Tengo miedo', 'No sé qué decisión tomar',
        'Estoy agradecida', 'Extraño a alguien'
    ];
    // Señales de crisis grave: respuesta especialmente cuidadosa.
    const SENALES_CRISIS = [
        'quiero morir', 'no quiero vivir', 'quitarme la vida', 'suicid',
        'matarme', 'hacerme dano', 'acabar con todo', 'desaparecer para siempre',
        'no quiero seguir viviendo', 'mejor muerta', 'mejor muerto'
    ];
    const ACOGIDA_CRISIS = 'Gracias por decirlo aquí. Tu vida importa, y no tienes que cargar esto en silencio: ' +
        'quédate un momento con esta palabra y, por favor, cuéntaselo hoy a una persona de confianza. ' +
        'Si sientes que puedes hacerte daño, busca ayuda profesional o de emergencia en tu lugar ahora mismo. No estás sola.';
    const ACOGIDA_DESCONOCIDA = 'Te escuché, aunque no alcancé a nombrar lo que traes. ' +
        'Quédate con la palabra de hoy, o dime con un botón cómo te sientes.';

    function normalizarTexto(texto) {
        return ' ' + String(texto || '').toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    }
    // Negación simple: «no tengo miedo» no suma miedo. Las frases que ya
    // traen su negación («no puedo más», «no sé qué hacer») no se anulan.
    function estaNegada(textoNormalizado, indice, frase) {
        if (/^(no|nunca|jamas|tampoco|ni|sin) /.test(frase)) return false;
        const antes = textoNormalizado.slice(Math.max(0, indice - 28), indice);
        return /(^| )(no|nunca|jamas|tampoco|ni) [a-z]* ?[a-z]* $/.test(antes) ||
               /(^| )(no|nunca|jamas|tampoco) $/.test(antes);
    }
    function clasificarCarga(texto) {
        const normalizado = normalizarTexto(texto);
        const limpio = normalizado.trim();
        const puntuaciones = {};
        let crisis = false;
        for (const senal of SENALES_CRISIS) {
            if (normalizado.includes(senal)) crisis = true;
        }
        // «No quiero morir» afirma la vida: no es señal de crisis.
        if (normalizado.includes(' no quiero morir ') && !normalizado.includes(' no quiero vivir ')) crisis = false;
        for (const [clave, necesidad] of Object.entries(NECESIDADES)) {
            let puntos = 0;
            for (const [frase, peso] of necesidad.senales) {
                let desde = 0;
                while (true) {
                    const i = normalizado.indexOf(frase, desde);
                    if (i === -1) break;
                    puntos += estaNegada(normalizado, i, frase) ? -peso : peso;
                    desde = i + frase.length;
                }
            }
            puntuaciones[clave] = puntos;
        }
        let mejor = null;
        for (const clave of Object.keys(NECESIDADES)) {
            if (puntuaciones[clave] > 0 && (!mejor || puntuaciones[clave] > puntuaciones[mejor])) mejor = clave;
        }
        return { necesidad: crisis ? 'tristeza' : mejor, crisis, puntuaciones, vacio: !limpio };
    }
    function versiculosNecesidad(clave) {
        const n = NECESIDADES[clave];
        return n ? n.versiculos.map(versiculoPorId).filter(Boolean) : [];
    }
    // Elige según el texto y la fecha: la misma carga otro día puede
    // recibir otra palabra, y «otra palabra» nunca repite la anterior.
    function versiculoParaNecesidad(clave, texto, fecha, desplazamiento, anteriorId) {
        const bolsa = versiculosNecesidad(clave);
        if (!bolsa.length) return null;
        const semilla = normalizarTexto(texto).trim() + '|' + claveFecha(fecha || new Date()) + '|' + clave;
        let indice = Math.abs(hashTexto(semilla) + (desplazamiento || 0)) % bolsa.length;
        if (bolsa.length > 1 && bolsa[indice].id === anteriorId) indice = (indice + 1) % bolsa.length;
        return bolsa[indice];
    }
    // La escucha completa: acoge, nombra la necesidad y trae la palabra.
    function escucharCarga(texto, fecha, desplazamiento, anteriorId) {
        const clasificacion = clasificarCarga(texto);
        if (!clasificacion.necesidad) {
            return { necesidad: null, nombre: null, crisis: false, vacio: clasificacion.vacio,
                acogida: ACOGIDA_DESCONOCIDA, versiculo: null, puntuaciones: clasificacion.puntuaciones };
        }
        const necesidad = NECESIDADES[clasificacion.necesidad];
        return {
            necesidad: clasificacion.necesidad, nombre: necesidad.nombre,
            crisis: clasificacion.crisis, vacio: false,
            acogida: clasificacion.crisis ? ACOGIDA_CRISIS : necesidad.acogida,
            versiculo: versiculoParaNecesidad(clasificacion.necesidad, texto, fecha, desplazamiento, anteriorId),
            puntuaciones: clasificacion.puntuaciones
        };
    }
    // Cuando la persona elige con un botón cómo se siente.
    function escucharNecesidad(clave, texto, fecha, desplazamiento, anteriorId) {
        const necesidad = NECESIDADES[clave];
        if (!necesidad) return escucharCarga(texto, fecha, desplazamiento, anteriorId);
        return { necesidad: clave, nombre: necesidad.nombre, crisis: false, vacio: false,
            acogida: necesidad.acogida,
            versiculo: versiculoParaNecesidad(clave, texto || clave, fecha, desplazamiento, anteriorId),
            puntuaciones: {} };
    }


    // ---------- Ritmo vivo: cero esperas obligadas ----------
    // La calma se ofrece, nunca se impone: todo responde al toque y
    // siempre hay un «seguir» disponible. Estos números son el contrato.
    const RITMO = {
        vacioMs: 0,               // fuera los vacíos de 2 s entre pasos
        transicionMs: 600,        // fade entre estaciones, no 2,4 s
        typewriterMs: 16,         // escritura ágil, completable al tocar
        respiracionBienvenida: 1, // una respiración, saltable con un toque
        silencioSegundos: 20      // sugeridos, salir cuando quiera
    };

    // Micro-eventos suaves: que dos visitas no se sientan idénticas.
    const MICRO_EVENTOS = [
        { clave: 'luciernaga', frase: 'Una luciérnaga cruza la habitación.' },
        { clave: 'campana', frase: 'Una campana lejana suena una vez.' },
        { clave: 'petalo', frase: 'Un pétalo cae sobre la palabra.' },
        { clave: 'koi', frase: 'Un koi salta en el estanque.' },
        { clave: 'brasa', frase: 'Una brasa sube y se apaga en luz.' }
    ];
    const MICRO_FRASES = [
        'La luz también sabe jugar.',
        'Quédate lo que quieras; vete cuando quieras.',
        'Cada visita enciende algo distinto.',
        'La Palabra no tiene prisa, y tú tampoco.',
        'Toca lo que brilla: todo responde.'
    ];
    // `aleatorio` inyectable (0..1) para poder probarlo sin azar.
    function microEvento(aleatorio) {
        const r = typeof aleatorio === 'number' ? aleatorio : Math.random();
        return MICRO_EVENTOS[Math.floor(r * MICRO_EVENTOS.length) % MICRO_EVENTOS.length];
    }
    function microFrase(fecha, visita) {
        return MICRO_FRASES[hashTexto(claveFecha(fecha) + '|micro|' + (visita || 0)) % MICRO_FRASES.length];
    }

    // Orden sugerido completo según la puerta o la necesidad escuchada:
    // empieza donde la persona está y luego recorre el resto sin repetir.
    const DESTINO_NECESIDAD = {
        cansancio: 'silencio', miedo: 'agua', tristeza: 'fuego', soledad: 'fuego',
        decision: 'luz', culpa: 'palabra', enfermedad: 'fuego', gratitud: 'fuego',
        enojo: 'agua', esperanza: 'luz', provision: 'palabra'
    };
    function ordenDesde(destino) {
        const claves = ESTACIONES_RITO.map((e) => e.clave);
        if (!claves.includes(destino)) return claves;
        return [destino, ...claves.filter((c) => c !== destino && c !== 'sello'), 'sello'];
    }
    function ordenSegunPuerta(clave) {
        const p = PUERTAS[clave];
        return p ? ordenDesde(p.destino) : ordenDesde('umbral');
    }
    function ordenSegunNecesidad(necesidad) {
        return ordenDesde(DESTINO_NECESIDAD[necesidad] || 'umbral');
    }
    // Progreso visible sin menú pesado: estaciones selladas de siete.
    function progresoEstaciones(sellos, actual) {
        const limpios = sanearSellos(sellos);
        return {
            hechas: limpios.length, total: ESTACIONES_RITO.length,
            porcentaje: Math.round(limpios.length / ESTACIONES_RITO.length * 100),
            actual: actual || null
        };
    }

    // Mecánicas por estación (lógica pura):
    // La Luz: cada toque abre un rayo y revela una frase del salmo.
    function frasesAmanecer(versiculo) {
        return clausulasVersiculo(versiculo ? versiculo.texto : '');
    }
    // El Fuego: faroles apagados, cada uno con una palabra del versículo.
    function palabrasFaroles(versiculo) {
        const palabras = String(versiculo ? versiculo.texto : '')
            .replace(/[;:,.¿?¡!]/g, '').split(/\s+/).filter((w) => w.length > 2);
        return palabras.slice(0, 6);
    }
    // El Agua: los koi se reúnen si están cerca del centro de la corriente.
    function koiReunidos(posiciones, centro, umbral) {
        if (!posiciones.length) return false;
        const limite = umbral || 90;
        return posiciones.every((k) => Math.hypot(k.x - centro.x, k.y - centro.y) <= limite);
    }
    function pasoKoi(koi, destino, fuerza) {
        const f = fuerza || 0.045;
        return {
            x: koi.x + (destino.x - koi.x) * f,
            y: koi.y + (destino.y - koi.y) * f,
            angulo: Math.atan2(destino.y - koi.y, destino.x - koi.x)
        };
    }
    // La Palabra: memorización lúdica. Se ocultan palabras con peso y
    // se ofrecen opciones (la correcta y dos vecinas del versículo).
    function ejercicioMemoria(versiculo) {
        const palabras = String(versiculo ? versiculo.texto : '').split(/\s+/).filter(Boolean);
        const candidatas = palabras
            .map((palabra, indice) => ({ palabra: palabra.replace(/[;:,.]/g, ''), indice }))
            .filter((c) => c.palabra.length >= 5);
        const elegidas = candidatas.filter((_, i) => i % 2 === 0).slice(0, 3);
        return elegidas.map((elegida, n) => {
            const vecinas = candidatas.filter((c) => c.palabra !== elegida.palabra)
                .slice(n, n + 2).map((c) => c.palabra);
            const opciones = [elegida.palabra, ...vecinas]
                .sort((a, b) => hashTexto(a + elegida.indice) - hashTexto(b + elegida.indice));
            return { indice: elegida.indice, respuesta: elegida.palabra, opciones };
        });
    }
    // Palabras clave de la reflexión que hacen florecer el jardín.
    const PALABRAS_JARDIN = ['gracias', 'paz', 'luz', 'amor', 'esperanza', 'perdon',
        'descanso', 'confianza', 'alegria', 'gracia', 'fe', 'calma', 'vida', 'corazon'];
    function floresDeReflexion(texto) {
        const normalizado = normalizarTexto(texto);
        return PALABRAS_JARDIN.filter((p) => normalizado.includes(' ' + p + ' '));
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
        saludoRegreso, FRASES_SALIDA, fraseSalida, sanearSellos, presionarSello,
        NECESIDADES, EJEMPLOS_CARGA, normalizarTexto, clasificarCarga,
        versiculosNecesidad, versiculoParaNecesidad, escucharCarga, escucharNecesidad,
        RITMO, MICRO_EVENTOS, MICRO_FRASES, microEvento, microFrase,
        DESTINO_NECESIDAD, ordenDesde, ordenSegunPuerta, ordenSegunNecesidad,
        progresoEstaciones, frasesAmanecer, palabrasFaroles, koiReunidos, pasoKoi,
        ejercicioMemoria, PALABRAS_JARDIN, floresDeReflexion
    };

    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    global.Santuario = api;
})(typeof window !== 'undefined' ? window : globalThis);
