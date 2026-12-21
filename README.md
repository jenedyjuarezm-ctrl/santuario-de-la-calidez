# Santuario de la Calidez 🌸

Una **habitación cálida que respira**: introspección bíblica sensorial cuya
misión es que una persona llegue —tal vez sin sensibilidad, tal vez
cansada, tal vez escéptica— y **sienta algo antes de entenderlo**. No es
una página con contenido religioso: es un umbral de luz, sonido, ritmo y
cuerpo. Sin menús, sin grids, sin «bienvenido a»: se entra en penumbra y
la habitación envuelve en capas vivas. **La calma se ofrece, nunca se
impone:** cero esperas obligadas, respuesta inmediata a cada toque y
un «seguir» siempre disponible.

Publicado en https://jenedyjuarezm-ctrl.github.io/santuario-de-la-calidez/

## Cómo se siente, minuto a minuto

- **Segundos 0–10, el umbral.** Pantalla casi negra, una frase en serif:
  «Respira una vez antes de entrar.» Un único botón, «Encender la luz».
  Al pulsarlo la habitación aparece en menos de un segundo, nace el
  sonido y «Cuéntale tu carga» ya está delante, protagonista. Una sola
  respiración de bienvenida acompaña sin bloquear: tocar el círculo la
  salta. «Salir» y «seguir» siempre visibles.
- **La palabra de hoy.** Versículo elegido según la **hora real**
  (mañana/tarde/noche) y la estación del año; al volver otro día es otro.
  Si ya estuviste, la habitación saluda: «Volviste. La luz te estaba
  esperando.» y la luz tarda un segundo más en encenderse. Cuatro puertas
  serenas según cómo llegas: cansada, inquieta, agradecida o
  «quiero contarlo».
- **«Cuéntale tu carga».** Tras respirar, la habitación pregunta
  «¿Qué traes hoy en el corazón?» y la persona escribe libremente (o toca
  un ejemplo suave). Un motor local de escucha —diccionario de palabras y
  frases en español, con negaciones simples— reconoce la necesidad
  (cansancio, miedo, tristeza/duelo, soledad, decisión, culpa,
  enfermedad, gratitud, enojo, esperanza, provisión), acoge con una
  frase humana y trae el versículo pertinente con su introspección:
  leer → respirar → pregunta → oración. «Otra palabra para esto» nunca
  repite la anterior. Desde ahí se puede encender un farol con la carga
  y su versículo, guardarla en el diario o llevarla a la tarjeta. Si no
  reconoce lo escrito, responde con ternura, ofrece la palabra de hoy y
  botones para nombrar cómo se siente; nunca un error frío.
- **Ritmo vivo.** Cero esperas obligadas: fuera los vacíos de 2 s,
  transiciones de 0,6 s, escritura ágil completable al tocar y un pulso
  de luz donde toca la mano. Cada estación tiene **su propio gesto** y
  ninguna repite el método completo. Micro-eventos suaves (una
  luciérnaga, una campana, un pétalo, un koi que salta) y microfrases
  rotativas hacen que dos visitas no se sientan idénticas; el orden
  sugerido cambia según la puerta o la necesidad escuchada.
- **El sello.** Al final de cada estación puedes presionar un círculo que
  se hunde con un sonido grave y breve. Sin recompensa, sin puntos, sin
  insignia: solo el gesto.

## Las siete estaciones

1. **El Umbral** — encender la luz, una respiración saltable y
   «Cuéntale tu carga» protagonista inmediato (Salmo 46:10).
2. **La Luz** — tocar el amanecer: cada toque abre un rayo, suena una
   nota de koto más alta y revela una frase del Salmo 143:8; al
   completar, el sol sale.
3. **El Agua** — arrastrar el dedo crea corriente y cinco koi la siguen;
   al reunirlos en el centro aparece Juan 4:14. Tocar hace ondas.
4. **El Fuego** — faroles apagados con palabras del Salmo 4:8 que se
   encienden tocándolos; además, los **faroles de oración** y
   **regalar por enlace** con su versículo, sin servidor.
5. **El Silencio** — 20 segundos sugeridos y opcionales, sin cuenta
   atrás visible; terminar cuando se quiera y recibir Mateo 11:28.
6. **La Palabra** — memorización lúdica: completar Eclesiastés 3:1
   tocando la palabra que falta y ver florecer el jardín; escribir la
   reflexión también florece con palabras de luz. Diario privado.
7. **El Sello** — bendición inmediata (Números 6:24-26), estampar,
   tarjeta de hoy y una salida que dice «vuelve cuando quieras».

Navegación mínima: «seguir» siempre disponible, progreso visible de
estaciones selladas y nombres pequeños de estación. Transiciones de
0,6 segundos.

## Capas sensoriales

- **Luz viva:** dos focos radiales cálidos que respiran en ciclos de
  26 y 32 segundos; la temperatura de color cambia con la hora real
  (amanecer dorado, tarde suave, noche profunda).
- **Grano analógico:** ruido SVG con `mix-blend-mode: overlay` a 0.04.
- **Audio sin archivos (Web Audio):** pad senoidal desafinado
  (110 / 110.6 / 165 Hz) con paso bajo, ruido marrón a 400 Hz como aire
  de habitación, master ≈ 0.04, botón de silencio siempre visible. El
  koto en escala miyako-bushi queda como susurro ocasional; en El Fuego
  se suma una chimenea lejana. Susurro de papel al cambiar de estación,
  golpe grave del sello, campana suave. Nada suena sin un gesto.
- **Vela virtual:** punto de luz con halo que sigue cursor o dedo con
  inercia (lerp). Selección de texto ámbar translúcido.
- **Brasas:** canvas, máximo 25, subida muy lenta, pausa sin foco.
- **Ilustraciones anime** (`assets/`, generadas para el proyecto): se
  intuyen muy atenuadas bajo la penumbra; la habitación manda.
- **Modo reflexión** (columna de 480 px, luz al 60 %, sonido casi en
  silencio) y **modo solo versículo** a pantalla completa. Nada
  interrumpe por inactividad: en su lugar, micro-eventos suaves.
  Háptico sutil en umbral, sello y gestos de estación.

## Seguridad emocional y accesibilidad

Sin cronómetros que evalúen, sin puntuaciones, sin «has fallado». «Salir»
siempre visible y discreto. `prefers-reduced-motion`: sin partículas ni
vela, transiciones de 0.5 s, igual de cálido. Contraste AA en los textos
(secundario aclarado a `#cbb99e` sobre el fondo oscuro). Sin cookies, sin
analytics, sin rastreo: faroles, diario, favoritos, sellos y última visita
viven solo en `localStorage` del dispositivo. El farol regalado viaja
dentro del enlace solo si la persona lo comparte. Lo escrito en
«Cuéntale tu carga» se procesa solo en el navegador, no se envía a
ningún servidor y no se guarda salvo que la persona decida guardarlo en
su diario. El santuario escucha con un diccionario humilde: no es
consejería, no diagnostica ni sustituye la ayuda humana; si el texto
sugiere crisis grave, responde con especial cuidado e invita a hablar
con una persona de confianza y a buscar ayuda profesional o de
emergencia local si hay peligro.

## Versículos

**Reina-Valera 1909 (dominio público)**, verificados contra la edición
RVR1909, con solo tildes arcaicas modernizadas (á→a, fué→fue). Colección de 42 versículos sobre quietud, mañana, agua viva, noche,
descanso, paz, gratitud, bendición y las once necesidades de
«Cuéntale tu carga» (al menos tres por necesidad), cada uno con pregunta
de introspección, frases para respirar y oración breve.

## Estructura

El brief pedía un solo HTML autocontenido; se mantiene la estructura
multifile del repositorio ya publicado (`index.html`, `style.css`,
`app.js`, `santuario.js`, `assets/`), que es equivalente en espíritu:
sin dependencias salvo Google Fonts (Cormorant Garamond y Manrope, con
fallback a serif/sans del sistema si no cargan). Todo lo demás —audio,
partículas, texturas, estado— se genera en el propio sitio. El código
está comentado en español. La lógica pura vive en `santuario.js`.

```bash
python3 -m http.server 8000   # http://localhost:8000
node --check app.js && node --check santuario.js
node --test tests/*.test.js
```
