# Entreno 15

Web para entrenar en casa sin material: 10 ejercicios por intervalos, un entrenador 3D que enseña cada movimiento y un temporizador pensado para usarlo con música.

![Pantalla de la app](iconos/captura.png)

## Qué hace

- **Entrenador 3D:** 10 ejercicios, 2 variantes sin saltos, calentamiento y estiramientos. Se puede girar, ralentizar y ver los músculos que trabajan.
- **Temporizador:** pitidos que se mezclan con la música, voz y vibración opcionales, y pantalla de color según la fase.
- **Rutina:** cinco ritmos, enfoques por zona y rutina propia.
- **Progreso:** objetivo semanal, racha, músculos trabajados, peso e historial.
- **Cuerpo:** IMC, cintura entre altura y calorías, con la explicación de cada número.
- **Menú semanal (`menu/`):** propone la semana con los platos de casa, se cambia tocando y se manda por WhatsApp. El menú viaja dentro del enlace. Incluye lista de la compra.
- **Comida:** plato del día según el menú, hábitos diarios y necesidades orientativas de calorías y proteína.
- **Sin conexión:** se puede instalar en el móvil cuando se sirve por HTTPS.

Los datos se guardan solo en el navegador (`localStorage`). No hay servidor, cuentas ni analítica. En Ajustes se pueden copiar y restaurar.

## Usarla en local

No hay que compilar ni instalar nada.

```bash
npm start   # http://localhost:8080 (necesita Python 3)
npm test    # pruebas del cuerpo 3D (Node 20 o posterior)
```

## Estructura

| Ruta | Contenido |
|---|---|
| `index.html` | Pantallas y textos |
| `css/estilos.css` | Estilos, tema claro y oscuro |
| `js/cuerpo.js` | Personaje (piel, ropa, cabeza, zapatillas), huesos, cinemática inversa y movimientos |
| `js/app.js` | Ejercicios, temporizador, progreso, datos y escena 3D |
| `texturas/atleta.jpg` | Colores del personaje, sacados de una lámina de referencia creada con IA (Gemini) |
| `menu/` | Menú semanal; los platos están al principio de `menu.js` |
| `sw.js`, `manifest.json` | Instalación y uso sin conexión |
| `pruebas/` | Mallas cerradas y apoyos firmes en cada movimiento |
| `vendor/`, `fuentes/` | three.js y tipografías, con sus licencias |

Para añadir un ejercicio: define su movimiento en `M` (`js/cuerpo.js`) y su ficha en `EX` (`js/app.js`). Al publicar cambios en los archivos de `sw.js`, sube el número de `CACHE`.

## Publicarla

Es una web estática: sirve cualquier alojamiento, como GitHub Pages o Cloudflare Pages, apuntando a la raíz del repositorio.

## Fuentes de los datos de salud

Categorías de IMC y actividad semanal: OMS. Alimentación: AESAN. Gasto en reposo: Mifflin-St Jeor. Proteína: 1,2 a 1,6 g/kg (Leidy et al., 2015). Cintura entre altura: NICE. Valores MET: Compendium of Physical Activities (2011). Son orientativos y no sustituyen a un profesional sanitario.

## Componentes de terceros

[three.js](https://threejs.org) 0.160.0 (MIT), Plus Jakarta Sans, JetBrains Mono y Gabarito (SIL OFL 1.1).
