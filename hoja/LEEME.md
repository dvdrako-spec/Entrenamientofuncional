# Conectar Entreno 15 con tu hoja de Google

Tus entrenos, medidas, hábitos y menús se guardan en una hoja de tu cuenta de Google, y los ves iguales en el móvil y en el ordenador. La primera parte se hace una sola vez y necesita un ordenador, porque la app de Hojas de cálculo del iPhone no tiene «Extensiones».

## 1. Crear la hoja (en el ordenador)

1. Abre [sheets.new](https://sheets.new) con tu cuenta de Google y ponle nombre, por ejemplo «Entreno 15».
2. Arriba, abre **Extensiones > Apps Script**.
3. Borra lo que haya, pega entero el contenido de [`codigo.gs`](codigo.gs) (arriba a la derecha tiene un botón para copiarlo) y guarda con Ctrl+S o Cmd+S.
4. Pulsa **Implementar > Nueva implementación**. En la rueda dentada, elige **Aplicación web**.
5. En «Ejecutar como», elige **Yo**. En «Quién tiene acceso», elige **Cualquier usuario** (no la opción que añade «con una cuenta de Google»).
6. Pulsa **Implementar** y autoriza el acceso. Google avisará de que no ha verificado la aplicación, porque el código es tuyo y no está en su tienda: entra en **Configuración avanzada** y continúa. Solo pide permiso para esta hoja.
7. Copia la dirección de la **aplicación web**. Termina en `/exec`.

«Cualquier usuario» no hace pública la hoja. Sirve para que la web pueda llamar a ese código, que no lee ni escribe nada sin la clave.

## 2. Conectar tus dispositivos

1. En el móvil, abre Entreno 15 donde lo uses siempre. Si lo tienes en la pantalla de inicio, ábrelo desde ahí, porque Safari guarda sus datos aparte.
2. Entra en **Ajustes > Tu hoja de Google**, pega la dirección y pulsa **Conectar**. Hazlo primero en el dispositivo que ya tiene tus datos, y enseguida: el primero que se conecta crea la clave.
3. Para añadir otro, pulsa **Copiar código de conexión** en el primero y pégalo en los Ajustes del otro.

El código de conexión da acceso a tus datos: no lo publiques ni lo compartas. Si se te escapa, abre la hoja y usa el menú **Entreno 15 > Desconectar todos los dispositivos**. Después, en cada uno, pulsa **Desconectar** y vuelve a conectarlos.

Las pestañas de la hoja son para consultar: lo que cambies en sus columnas no vuelve a la web y se rehace en la siguiente sincronización. Puedes añadir gráficos, pestañas tuyas o columnas a la derecha. La pestaña oculta «Datos (no tocar)» es la que usa la web.

## 3. Salud de Apple (opcional)

Hay dos maneras. Las dos usan el **código de conexión** de Ajustes como dirección, y repetir un envío actualiza los datos, no los duplica. El peso llega también a la gráfica de la web, salvo que ese día lo hayas escrito tú.

| | Atajo del iPhone | App Health Auto Export |
|---|---|---|
| Precio | Gratis | De pago, con 7 días de prueba |
| Pasos, peso y pulso en reposo | Sí | Sí |
| Entrenos del Apple Watch | No: Atajos no da el detalle de cada entreno | Sí |

### Con un atajo: pasos, peso y pulso

Crea un atajo en la app Atajos con estas acciones, en orden:

1. **Buscar muestras médicas**: «Tipo es» **Steps** (pasos), «Fecha de inicio» **es hoy** y «Agrupar por» **Día**. Si agrupar se queda en «Ninguno», sale una lista de trozos en vez del total.
2. **Obtener detalles de muestra médica**: **Valor**. Después, **Definir variable** con el nombre `Pasos`.
3. Repite 1 y 2 con el tipo **Weight** (peso), sin agrupar, ordenado por fecha de inicio, lo último primero, y límite 1. Variable `Peso`.
4. Repítelos con **Resting Heart Rate** (pulso en reposo), igual que el peso. Variable `Pulso`.
5. **Obtener contenido de URL**: pega en la URL el código de conexión. En las opciones, elige método **POST** y cuerpo **JSON**, y añade tres campos de tipo **Texto**: `pasos`, `peso` y `pulso`, cada uno con su variable.
6. **Mostrar resultado**. Si va bien, dirá «Guardado: pasos 8532, peso 82,5, pulso 61».

Compara los pasos con los de la app Salud la primera vez.

**Que se envíe solo:** en Atajos, abre **Automatización**, crea una de **Hora del día**, elige este atajo y marca que se ejecute inmediatamente. Con la pantalla bloqueada el iPhone no deja leer Salud, así que elige una hora en la que lo estés usando.

### Con Health Auto Export: también los entrenos del reloj

1. Instala [Health Auto Export](https://apps.apple.com/es/app/id1115567069) y dale permiso para leer Salud, entrenos incluidos. El envío automático es de la versión Premium.
2. Crea una automatización de tipo **REST API** y pega como URL el código de conexión. No hacen falta cabeceras.
3. Formato **JSON**, versión 2, y tipo de datos **Workouts** (entrenos). Activa que incluya las métricas del entreno y, si quieres los parciales, el recorrido. En los campos que se exportan, marca el esfuerzo.
4. Lanza un envío a mano para probar y abre la hoja: saldrá la pestaña «Entrenos del reloj».
5. Si también quieres pasos, peso y pulso por aquí, crea otra automatización de métricas de salud con esas tres, agrupadas por día. Entonces no necesitas el atajo.

| Dato | Cómo llega |
|---|---|
| Duración, distancia, calorías activas y totales, desnivel, cadencia, pulso y esfuerzo | Están en el [formato que documenta la app](https://help.healthyapps.dev) |
| Ritmo medio | Lo calcula la hoja |
| Parciales por kilómetro | Los calcula la hoja con el GPS: pueden variar unos segundos. El recorrido no se guarda |
| Potencia media | La app no documenta que la envíe. Si llega, la hoja la guarda; si no, la columna queda vacía |
| Tiempo, humedad y calidad del aire | No se recogen |
