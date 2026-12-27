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

## 3. Salud de Apple, con un atajo del iPhone (opcional)

El atajo envía tus datos de hoy cada vez que se ejecuta. Repetirlo actualiza el día, no lo duplica. Crea un atajo nuevo en la app Atajos y añade estas acciones en orden. Los nombres pueden variar un poco según la versión de iOS.

1. **Texto**: pega aquí el código de conexión de Ajustes.
2. **Buscar muestras médicas**: tipo **Pasos**, fecha de inicio **es hoy** y agrupar por **Día**.
3. **Obtener detalles de muestra médica**: **Valor**. Después, **Definir variable** con el nombre `Pasos`.
4. Repite los pasos 2 y 3 con tipo **Peso**, sin agrupar, ordenado por fecha de inicio, lo último primero, y límite 1. Variable `Peso`.
5. Repítelos con **Frecuencia cardiaca en reposo**, igual que el peso. Variable `Pulso`.
6. **Obtener contenido de URL**: en URL, pon el **Texto** del paso 1. Abre las opciones y elige método **POST** y cuerpo **JSON**. Añade cuatro campos de tipo **Texto**:

   | Clave | Valor |
   |---|---|
   | `clave` | el Texto del paso 1 |
   | `pasos` | la variable Pasos |
   | `peso` | la variable Peso |
   | `pulso` | la variable Pulso |

7. **Mostrar resultado**: el contenido de la URL. Si va bien, dirá «Guardado: pasos 8532, peso 82,5, pulso 61».

Compara los pasos con los de la app Salud la primera vez. Si salen de más, es que se están sumando el iPhone y el reloj: revisa que esté puesto «agrupar por Día».

El peso llega también a la gráfica de la web, salvo que ese día lo hayas escrito tú.

**Que se envíe solo:** en Atajos, abre **Automatización**, crea una de **Hora del día**, por ejemplo a las 23:00, elige este atajo y marca que se ejecute inmediatamente. El iPhone no deja leer Salud con la pantalla bloqueada, así que elige una hora en la que lo estés usando.

**Entrenos (opcional, y lo menos probado):** el campo `entrenos` acepta un texto con una línea por entreno, con este formato: `comienzo en ISO 8601; tipo; duración`. Por ejemplo, `2026-12-27T18:03:00+01:00; Carrera; 0:32:10`.
