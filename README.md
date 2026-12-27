# Entreno 15

Web para entrenar en casa sin material: 10 ejercicios por intervalos, un entrenador 3D que enseña cada movimiento y un temporizador pensado para usarlo con música.

![Pantalla de la app](iconos/captura.png)

## Qué hace

- **Entrenador 3D:** 10 ejercicios, 2 variantes sin saltos, calentamiento y estiramientos. Se puede girar, ralentizar y ver los músculos que trabajan.
- **Temporizador:** pitidos que se mezclan con la música, voz y vibración opcionales, y pantalla entera de color según la fase, que se vacía con el tiempo para verlo de reojo.
- **Rutina:** cinco ritmos, enfoques por zona y rutina propia.
- **Progreso:** dos partes. Entrenos: objetivo semanal, racha, músculos trabajados e historial. Cuerpo: peso, IMC, cintura entre altura y calorías, con la explicación de cada número.
- **Menú semanal (`menu/`):** propone la semana con los platos de casa, se cambia tocando, se confirma y se manda por WhatsApp. La app enseña el menú confirmado. El menú viaja dentro del enlace. Incluye lista de la compra.
- **Comida:** plato del día según el menú, hábitos diarios y necesidades orientativas de calorías y proteína.
- **Sin conexión:** se puede instalar en el móvil cuando se sirve por HTTPS.

Los datos se guardan en el navegador (`localStorage`). No hay analítica ni servidor propio. En Ajustes se pueden copiar y restaurar, y también conectar una hoja de cálculo de Google de cada persona para tener lo mismo en varios dispositivos: los pasos están en [`hoja/LEEME.md`](hoja/LEEME.md).

## Usarla en local

No hay que compilar ni instalar nada. Hace falta abrirla desde un servidor: con doble clic en `index.html` el navegador bloquea los módulos.

```bash
npm start         # http://localhost:8080 (necesita Python 3)
npm test          # todas las pruebas (Node 22 o posterior)
npm run preparar  # antes de subir cualquier cambio: pone al día sw.js y la precarga de index.html
```

## Estructura

Módulos de JavaScript sin compilar. Los datos, la lógica, las pantallas y el 3D van por separado.

| Ruta | Contenido |
|---|---|
| `index.html`, `css/` | Pantallas y textos; `tema.css` tiene colores y letras, claro y oscuro, y `estilos.css` las pantallas |
| `js/principal.js` | Arranque |
| `js/datos/` | Fichas de ejercicios, ritmos, enfoques, hábitos y consejos |
| `js/nucleo/` | Lógica sin pantalla: `sesion.js` (temporizador), `rutina.js`, `almacen.js` (datos guardados), `salud.js`, `progreso.js`, `avisos.js` (sonido, voz, vibración) y `actualizar.js` (versiones nuevas) |
| `js/vistas/` | Un archivo por pantalla, más `navegacion.js`, `controles.js` y `entrenador.js` (une la app con el 3D) |
| `js/3d/` | `escena.js` (luz, suelo y cámara), `cuerpo.js`, `modelo.js` (lee el personaje), `anatomia.js`, `materiales.js`, `cinematica.js`, `curvas.js`, `transiciones.js` y `movimientos/` |
| `modelos/` y `texturas/` | Personaje: cuerpo, ropa y pelo de [MakeHuman](https://static.makehumancommunity.org/about/license.html) (CC0), adaptados a la lámina de referencia. Se generan con `herramientas/personaje/` |
| `hoja/codigo.gs`, `js/nucleo/nube.js` | Copia en Google Sheets: el código que va en la hoja y la parte de la web que envía y recibe |
| `menu/` | Menú semanal; los platos están en `platos.js` |
| `sw.js`, `manifest.json` | Instalación y uso sin conexión |
| `pruebas/`, `herramientas/` | Pruebas y preparación de cada versión |
| `vendor/`, `fuentes/` | three.js y tipografías, con sus licencias |

**Añadir un ejercicio:** su movimiento en `js/3d/movimientos/` y su ficha al final de `EJERCICIOS` en `js/datos/ejercicios.js`. Los enfoques por zona se definen en ese mismo archivo.

**Añadir una pantalla:** su `<section>` y su botón en `index.html`, y un archivo en `js/vistas/` que llame a `registrar()`, importado desde `js/principal.js`. Si enseña el 3D, lleva un `<div class="hueco">`.

**Color:** coral es trabajo y la acción principal; lima es cambio de ejercicio, lo cumplido y lo elegido. El trabajo es oscuro y el cambio claro, para notarlo de reojo. Las variables están en `css/tema.css`, que comparte el menú.

**Datos guardados:** las claves de `localStorage` y su formato están en `js/nucleo/almacen.js`. Si cambian, hay que convertir los datos que la gente ya tiene. Un ajuste nuevo se sincroniza solo; si es propio de cada aparato, añádelo a `LOCALES` en `js/nucleo/nube.js`.

**Hoja de Google:** `hoja/codigo.gs` no se publica con la web. Si cambia, hay que pegarlo otra vez en Apps Script e implementar una versión nueva de la misma implementación, para que la dirección siga igual. Nunca subas la dirección ni la clave al repositorio.

## Publicarla

Es una web estática: sirve cualquier alojamiento, como GitHub Pages o Cloudflare Pages, apuntando a la raíz del repositorio.

Cada versión se guarda entera en el móvil. Al publicar otra, la app la descarga aparte y se recarga sola al abrirla, nunca en mitad de un entreno.

## Fuentes de los datos de salud

Categorías de IMC y actividad semanal: OMS. Alimentación: AESAN. Gasto en reposo: Mifflin-St Jeor. Proteína: 1,2 a 1,6 g/kg (Leidy et al., 2015). Cintura entre altura: NICE. Valores MET: Compendium of Physical Activities (2011). Son orientativos y no sustituyen a un profesional sanitario.

## Componentes de terceros

[three.js](https://threejs.org) 0.160.0 (MIT), Manrope e Inter (SIL OFL 1.1).
