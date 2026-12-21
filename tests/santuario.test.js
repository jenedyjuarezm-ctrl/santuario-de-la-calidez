const test = require('node:test');
const assert = require('node:assert');
const S = require('../santuario.js');

test('estación por fecha en los cuatro ciclos', () => {
    assert.equal(S.estacionPorFecha(new Date(2026, 3, 10)), 'primavera');
    assert.equal(S.estacionPorFecha(new Date(2026, 6, 15)), 'verano');
    assert.equal(S.estacionPorFecha(new Date(2026, 9, 20)), 'otono');
    assert.equal(S.estacionPorFecha(new Date(2026, 11, 25)), 'invierno');
    assert.equal(S.estacionPorFecha(new Date(2026, 0, 5)), 'invierno');
});

test('cada estación tiene haiku original y partícula', () => {
    for (const clave of ['primavera', 'verano', 'otono', 'invierno']) {
        assert.ok(S.ESTACIONES[clave].haiku.split('\n').length === 3);
        assert.ok(S.ESTACIONES[clave].particula);
    }
});

test('palabra del día determinista y dentro del repertorio', () => {
    const a = S.palabraDelDia(new Date(2026, 11, 20));
    const b = S.palabraDelDia(new Date(2026, 11, 20));
    assert.deepEqual(a, b);
    assert.ok(S.PALABRAS.includes(a));
});

test('ritmo de respiración: fases y ciclo', () => {
    assert.equal(S.duracionCiclo('sereno'), 14);
    assert.equal(S.faseEn('sereno', 0).nombre, 'inhala');
    assert.equal(S.faseEn('sereno', 5).nombre, 'sostén');
    assert.equal(S.faseEn('sereno', 10).nombre, 'suelta');
    assert.equal(S.faseEn('sereno', 14).nombre, 'inhala');
    assert.equal(S.faseEn('inventado', 0).nombre, 'inhala');
});

test('faroles: encender, sanear y apagar', () => {
    let faroles = S.encenderFarol([], '  Gracias por mi familia  ', '2026-12-20T00:00:00Z');
    assert.equal(faroles.length, 1);
    assert.equal(faroles[0].texto, 'Gracias por mi familia');
    faroles = S.encenderFarol(faroles, '   ', '2026-12-20T01:00:00Z');
    assert.equal(faroles.length, 1);
    assert.deepEqual(S.sanearFaroles('basura'), []);
    assert.deepEqual(S.sanearFaroles([{ texto: '' }, null, 42]), []);
    faroles = S.apagarFarol(faroles, faroles[0].id);
    assert.equal(faroles.length, 0);
});

test('faroles: texto recortado y máximo respetado', () => {
    const largo = 'a'.repeat(500);
    const faroles = S.encenderFarol([], largo, '2026-12-20T00:00:00Z');
    assert.equal(faroles[0].texto.length, S.MAX_TEXTO);
    let muchos = [];
    for (let i = 0; i < 80; i++) muchos = S.encenderFarol(muchos, 'luz ' + i, '2026-12-20T00:00:' + i);
    assert.ok(muchos.length <= S.MAX_FAROLES);
});

test('tres puertas: destino, bienvenida y ruta sugerida', () => {
    assert.equal(S.puerta('cansada').destino, 'silencio');
    assert.equal(S.puerta('inquieta').destino, 'agua');
    assert.equal(S.puerta('agradecida').destino, 'fuego');
    for (const clave of ['cansada', 'inquieta', 'agradecida']) {
        assert.ok(S.puerta(clave).bienvenida.length > 10);
        assert.equal(S.rutaPuerta(clave)[0], S.puerta(clave).destino);
        assert.equal(S.rutaPuerta(clave).slice(-1)[0], 'sello');
    }
    assert.equal(S.puerta('inventada'), null);
    assert.equal(S.rutaPuerta('inventada').length, 7);
});

test('escala miyako-bushi y frecuencias', () => {
    assert.deepEqual(S.ESCALA_MIYAKO, [0, 1, 5, 7, 8]);
    assert.ok(Math.abs(S.frecuenciaNota(0) - 293.66) < 0.01);
    assert.ok(Math.abs(S.frecuenciaNota(5) - 587.32) < 0.02); // octava
    assert.ok(S.frecuenciaNota(1) > S.frecuenciaNota(0));
    assert.ok(S.frecuenciaNota(-5) < S.frecuenciaNota(0));
    assert.ok(Math.abs(S.frecuenciaNota(0, 1) - 587.32) < 0.02);
});

test('intensidades de música válidas', () => {
    assert.equal(S.INTENSIDADES.silencio, 0);
    assert.ok(S.INTENSIDADES.inmersivo > S.INTENSIDADES.suave);
    assert.ok(S.intensidadValida('suave'));
    assert.ok(!S.intensidadValida('a todo volumen'));
});

test('farol de regalo: ida y vuelta con acentos y emoji', () => {
    const codigo = S.codificarRegalo('Que respires tranquila 🌸, te quiero', 'Jenedy');
    assert.ok(/^[A-Za-z0-9_-]+$/.test(codigo));
    assert.deepEqual(S.decodificarRegalo(codigo), { texto: 'Que respires tranquila 🌸, te quiero', firma: 'Jenedy', versiculoId: 'salmo-27-1' });
    assert.equal(S.codificarRegalo('   '), '');
    assert.equal(S.decodificarRegalo('no-es-un-regalo!!!'), null);
    assert.equal(S.decodificarRegalo(''), null);
    const largo = S.decodificarRegalo(S.codificarRegalo('a'.repeat(500), 'b'.repeat(100)));
    assert.equal(largo.texto.length, S.MAX_TEXTO);
    assert.equal(largo.firma.length, S.MAX_FIRMA);
});

test('versículos: colección curada completa y verificable', () => {
    assert.ok(S.VERSICULOS.length >= 14);
    const ids = new Set(S.VERSICULOS.map((v) => v.id));
    assert.equal(ids.size, S.VERSICULOS.length);
    for (const v of S.VERSICULOS) {
        assert.ok(v.referencia && v.texto.length > 20 && v.tema);
        assert.ok(v.pregunta.endsWith('?'));
        assert.ok(v.inhala && v.exhala && v.oracion);
        assert.ok(!/(^|\s)á(\s|$)/.test(v.texto), 'sin á arcaica en ' + v.id);
    }
    assert.equal(S.versiculoPorId('salmo-46-10').referencia, 'Salmo 46:10');
    assert.equal(S.versiculoPorId('inventado'), null);
});

test('versículo del día determinista y otro versículo distinto', () => {
    const fecha = new Date(2026, 11, 21);
    assert.deepEqual(S.versiculoDelDia(fecha, 0), S.versiculoDelDia(fecha, 0));
    assert.notEqual(S.versiculoDelDia(fecha, 1).id, S.versiculoDelDia(fecha, 0).id);
    assert.ok(S.VERSICULOS.includes(S.versiculoDelDia(fecha, 7)));
});

test('cada estación y cada puerta tienen su versículo', () => {
    assert.equal(S.versiculoEstacion('umbral').id, 'salmo-46-10');
    assert.equal(S.versiculoEstacion('respiracion').id, 'genesis-2-7');
    assert.equal(S.versiculoEstacion('estanque').id, 'salmo-23-2-3');
    assert.equal(S.versiculoEstacion('jardin').id, 'eclesiastes-3-1');
    assert.equal(S.versiculoEstacion('faroles').id, 'salmo-27-1');
    assert.equal(S.versiculoEstacion('silencio').id, 'mateo-11-28');
    assert.equal(S.versiculoEstacion('cierre').id, 'numeros-6-24-26');
    assert.equal(S.puerta('cansada').versiculoId, 'mateo-11-28');
    assert.equal(S.puerta('inquieta').versiculoId, 'filipenses-4-6-7');
    assert.equal(S.puerta('agradecida').versiculoId, 'salmo-103-1-2');
});

test('cláusulas para leer despacio', () => {
    const clausulas = S.clausulasVersiculo(S.versiculoPorId('salmo-46-10').texto);
    assert.ok(clausulas.length >= 3);
    assert.ok(clausulas[0].startsWith('Estad quietos'));
    assert.deepEqual(S.clausulasVersiculo(''), []);
});

test('favoritos y diario del alma saneados', () => {
    let favoritos = S.alternarFavorito([], 'salmo-46-10');
    assert.deepEqual(favoritos, ['salmo-46-10']);
    favoritos = S.alternarFavorito(favoritos, 'salmo-46-10');
    assert.deepEqual(favoritos, []);
    assert.deepEqual(S.sanearFavoritos(['salmo-46-10', 'salmo-46-10', 'inventado', 42]), ['salmo-46-10']);
    let diario = S.agregarDiario([], 'mateo-11-28', '  Hoy suelto mi prisa.  ', '2026-12-21T00:00:00Z');
    assert.equal(diario.length, 1);
    assert.equal(diario[0].respuesta, 'Hoy suelto mi prisa.');
    diario = S.agregarDiario(diario, 'inventado', 'x', '2026-12-21T01:00:00Z');
    assert.equal(diario.length, 1);
    assert.deepEqual(S.sanearDiario('basura'), []);
    diario = S.borrarDiario(diario, diario[0].id);
    assert.equal(diario.length, 0);
});

test('farol de oración y regalo llevan su versículo', () => {
    const faroles = S.encenderFarol([], 'Por mi madre', '2026-12-21T00:00:00Z', 'numeros-6-24-26');
    assert.equal(faroles[0].versiculoId, 'numeros-6-24-26');
    const codigo = S.codificarRegalo('Por ti', 'Jenedy', 'juan-14-27');
    assert.equal(S.decodificarRegalo(codigo).versiculoId, 'juan-14-27');
    const codigoMalo = S.codificarRegalo('Por ti', '', 'inventado');
    assert.equal(S.decodificarRegalo(codigoMalo).versiculoId, 'salmo-27-1');
});

test('momento del día y temperatura de la luz por hora real', () => {
    assert.equal(S.momentoDelDia(new Date(2026, 11, 21, 7)), 'manana');
    assert.equal(S.momentoDelDia(new Date(2026, 11, 21, 15)), 'tarde');
    assert.equal(S.momentoDelDia(new Date(2026, 11, 21, 23)), 'noche');
    assert.equal(S.momentoDelDia(new Date(2026, 11, 21, 3)), 'noche');
    assert.equal(S.temperaturaLuz(new Date(2026, 11, 21, 7)).nombre, 'amanecer');
    assert.equal(S.temperaturaLuz(new Date(2026, 11, 21, 18)).nombre, 'tarde');
    assert.equal(S.temperaturaLuz(new Date(2026, 11, 21, 23)).nombre, 'noche');
});

test('versículo según hora y estación: determinista y cambia de día', () => {
    const manana = new Date(2026, 11, 21, 8);
    const noche = new Date(2026, 11, 21, 22);
    assert.equal(S.versiculoSegunMomento(manana).id, S.versiculoSegunMomento(manana).id);
    assert.equal(S.versiculoSegunMomento(manana).momento, 'manana');
    assert.equal(S.versiculoSegunMomento(noche).momento, 'noche');
    const otroDia = new Date(2026, 11, 22, 22);
    const ids = new Set([noche, otroDia, new Date(2026, 11, 23, 22), new Date(2026, 11, 24, 22)]
        .map((f) => S.versiculoSegunMomento(f).id));
    assert.ok(ids.size >= 2, 'al volver otro día, otra palabra');
    assert.notEqual(S.versiculoSegunMomento(noche, 1).id, S.versiculoSegunMomento(noche, 0).id);
});

test('saludo de regreso y frases de salida', () => {
    const ahora = new Date(2026, 11, 21, 20);
    assert.equal(S.saludoRegreso(null, ahora), null);
    assert.equal(S.saludoRegreso('basura', ahora), null);
    assert.equal(S.saludoRegreso(new Date(2026, 11, 21, 9).toISOString(), ahora), null);
    assert.equal(S.saludoRegreso(new Date(2026, 11, 19, 9).toISOString(), ahora),
        'Volviste. La luz te estaba esperando.');
    assert.ok(S.FRASES_SALIDA.includes(S.fraseSalida(ahora)));
    assert.equal(S.fraseSalida(ahora), S.fraseSalida(ahora));
});

test('las siete estaciones del rito y sus versículos', () => {
    assert.deepEqual(S.ESTACIONES_RITO.map((e) => e.clave),
        ['umbral', 'luz', 'agua', 'fuego', 'silencio', 'palabra', 'sello']);
    assert.equal(S.versiculoEstacion('luz').id, 'salmo-143-8');
    assert.equal(S.versiculoEstacion('agua').id, 'juan-4-14');
    assert.equal(S.versiculoEstacion('fuego').id, 'salmo-4-8');
    assert.equal(S.versiculoEstacion('palabra').id, 'eclesiastes-3-1');
    assert.equal(S.versiculoEstacion('sello').id, 'numeros-6-24-26');
    for (const e of S.ESTACIONES_RITO) assert.ok(S.versiculoPorId(e.versiculoId), e.clave);
    assert.equal(S.puerta('cansada').destino, 'silencio');
    assert.equal(S.puerta('inquieta').destino, 'agua');
    assert.equal(S.puerta('agradecida').destino, 'fuego');
});

test('el sello es un gesto, sin recompensa ni puntos', () => {
    let sellos = S.presionarSello([], 'luz');
    assert.deepEqual(sellos, ['luz']);
    sellos = S.presionarSello(sellos, 'luz'); // presionar otra vez no suma nada
    assert.deepEqual(sellos, ['luz']);
    sellos = S.presionarSello(sellos, 'inventada');
    assert.deepEqual(sellos, ['luz']);
    assert.deepEqual(S.sanearSellos(['agua', 'agua', 'basura', 7]), ['agua']);
    assert.deepEqual(S.sanearSellos('basura'), []);
});
