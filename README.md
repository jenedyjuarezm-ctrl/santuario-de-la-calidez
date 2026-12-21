# Santuario de la Calidez 🌸

Un santuario virtual de **introspección bíblica**: una experiencia
interactiva y sensorial para contemplar versículos despacio y sentir en el
alma la calidez de Dios. La estética anime japonesa y la música son el
marco; el corazón de cada estación es un versículo. Inspirado también en
el respeto japonés por todo lo que existe: el vacío que respira (*ma*), la
belleza de lo imperfecto (*wabi-sabi*) y la ternura por lo que pasa
(*mono no aware*).

Introspección, no sermón: sin predicación agresiva ni promesas de
resultados. Cada estación sigue el mismo método guiado y táctil, en un
minuto o quedándose más: **Leer** el versículo frase a frase tocando →
**Respirar** con una frase al inhalar y otra al exhalar → **Pregunta al
alma**, con respuesta privada opcional → **Oración** breve sugerida o
silencio.

Los versículos son de la **Reina-Valera 1909 (dominio público)**,
verificados contra la edición RVR1909, con solo las tildes arcaicas
modernizadas (á→a, fué→fue). La colección curada tiene 15 versículos
sobre quietud, descanso, paz, gratitud, presencia y cuidado de la
creación, cada uno con tema, pregunta de introspección y oración breve.

## El recorrido (7 estaciones)

1. **Umbral** — **versículo de hoy** (determinista por fecha, con «Otro
   versículo» y guardar favorito), Salmo 46:10 como versículo de la
   estación, y **tres puertas** según cómo llega cada persona, cada una
   con su versículo: cansada → Mateo 11:28, inquieta → Filipenses 4:6-7,
   agradecida → Salmo 103:1-2. Entrada con música generada solo si la
   persona la invita.
2. **Respiración** — Génesis 2:7: el soplo de vida. Un círculo de luz guía
   el ritmo (3–4, 4–4–6 o 5–5–8), o se respira manteniendo el dedo.
3. **Estanque** — Salmo 23:2-3: aguas de reposo. Tocar el agua crea ondas
   que se aquietan solas y los koi dibujados se acercan a la mano.
4. **Jardín de las estaciones** — Eclesiastés 3:1: cada cosa tiene su
   tiempo. Pétalos, luciérnagas, hojas o nieve según la fecha real, con un
   haiku original que acompaña al versículo.
5. **Faroles de oración** — Salmo 27:1: Dios es mi luz. Escribir una
   oración o gratitud, elegir el versículo que la acompaña y encender un
   farol que flota. Viven **solo en el dispositivo** (`localStorage`);
   nada se envía a ningún servidor. Con «Regalar este farol» el texto y su
   versículo viajan dentro del enlace compartido (`#regalo=…`, sin
   servidor) y quien lo abre lo recibe encendido en el umbral, con su
   versículo y opción de guardarlo en su propio cielo.
6. **Sala del silencio** — Mateo 11:28: descanso. Temporizador de 1, 3 o 5
   minutos con una vela que respira; salir cuando se quiera, sin castigo.
7. **Cierre** — Números 6:24-26: la bendición. **Diario del alma** con las
   respuestas de introspección y los versículos favoritos (ver y borrar,
   solo en el dispositivo) y tarjeta descargable/compartible con el
   versículo de hoy o el favorito; el farol solo se incluye si la persona
   marca la casilla.

## Cómo abrirlo

Es un sitio estático sin dependencias. Las ilustraciones anime de
`assets/` fueron generadas para este proyecto (torii al amanecer, estanque
con koi, jardín de invierno y faroles de noche), con versiones reducidas
`-movil.webp` para pantallas pequeñas y carga diferida fuera del umbral.
La **música se genera en el navegador** con WebAudio tras un gesto de la
persona: koto por Karplus-Strong, flauta tipo shakuhachi, campana de
templo, agua/viento y reverberación por convolución, en escala
miyako-bushi, con intensidad silencio / suave / inmersivo. Sin archivos
de audio y sin sonido automático. Abre `index.html` en el navegador o sirve la carpeta:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## Publicarlo en GitHub Pages (cuando se decida)

1. Crear un repositorio (p. ej. `santuario-de-la-calidez`) y subir estos archivos.
2. En *Settings → Pages*, publicar desde la rama `main`, carpeta raíz.
3. El sitio quedará en `https://<usuario>.github.io/<repo>/`.

## Privacidad y accesibilidad

- Sin cuentas, sin analítica, sin red: faroles, favoritos y diario del alma
  nunca salen del dispositivo, salvo el farol que la persona decide regalar,
  cuyo texto y versículo viajan en el propio enlace.
- El sonido nunca suena solo: nace de un gesto y tiene control visible.
- Respeta `prefers-reduced-motion` y ofrece modo tranquilo; todo funciona
  sin sonido y sin movimiento. Móvil primero, objetivos táctiles ≥ 44 px.

## Pruebas

```bash
node --check app.js && node --check santuario.js
node --test tests/*.test.js
```

La lógica pura (colección de versículos, versículo del día determinista,
versículo por estación y por puerta, cláusulas de lectura, favoritos y
diario saneados, estación por fecha, ritmo de respiración, faroles
saneados, tres puertas y escala musical) vive en `santuario.js` y está
cubierta por `tests/santuario.test.js`.
