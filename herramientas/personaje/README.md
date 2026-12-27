# Personaje 3D

Genera `modelos/` y `texturas/`. Solo hace falta para cambiar el cuerpo, la cara, el pelo o la ropa.

1. Descarga MakeHuman 1.1.1 (paquetes `makehuman` y `makehuman-data` de Ubuntu) y descomprímelo.
2. `pip install bpy numpy pillow`
3. `MAKEHUMAN=<carpeta>/usr/share/makehuman python3 herramientas/personaje/personaje.py`
4. El mismo `MAKEHUMAN=...` con `herramientas/personaje/imagenes.py`
5. `npm run preparar` y `npm test`

- Complexión y cara: `cuerpo(...)` y `CARA` en `construir.py`.
- Colores de la ropa, las zapatillas y el pelo: `imagenes.py`. Los logotipos de las imágenes originales se quitan ahí.
- Cuerpo, formas, ropa, pelo e imágenes: MakeHuman, con [licencia CC0](https://static.makehumancommunity.org/about/license.html).
