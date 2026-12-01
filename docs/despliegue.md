# Despliegue: landing y lista de espera en AWS

Contenido del paquete:

- `sitio/`: la landing (`index.html`) y la política de datos (`politica-datos.html`). Es lo que publica **AWS Amplify**.
- `amplify.yml`: le dice a Amplify que publique la carpeta `sitio/` tal cual (no hay proceso de build).
- `lambda/index.mjs`: la función que recibe cada registro y lo guarda en **DynamoDB**. Vive en el repo como referencia; se despliega a mano en la consola de Lambda (Paso 2).

Flujo: visitante → formulario en la landing → Function URL de Lambda → tabla de DynamoDB.

Publicación: cada `git push` a la rama `main` hace que Amplify publique la nueva versión automáticamente.

Tiempo estimado: unos 30 minutos. Costo esperado con poco tráfico: dentro de la capa gratuita de AWS o muy cerca de cero.

Usa **la misma región de AWS** en todos los pasos (por ejemplo `us-east-1`).

---

## Datos ya configurados

- Correo de contacto: julieta.labs.co@gmail.com
- Responsable de los datos: Mario Gutiérrez (Cali). Política vigente desde el 1 de diciembre de 2026.

La política es un punto de partida razonable para una lista de espera. Pásala por el abogado cuando hables con él del mandato.

---

## Paso 1. Crear la tabla en DynamoDB

1. Consola de AWS → **DynamoDB** → **Create table**.
2. Table name: `inquilino-lista-espera`
3. Partition key: `email` (tipo **String**). Sin sort key.
4. Table settings → **Customize settings** → Capacity mode: **On-demand**.
5. **Create table**.

Como el correo es la llave, un mismo correo no se registra dos veces.

## Paso 2. Crear la función Lambda

1. Consola → **Lambda** → **Create function** → *Author from scratch*.
2. Function name: `inquilino-registro`. Runtime: **Node.js 22.x** (o 20.x). Arquitectura: la que venga por defecto.
3. **Create function**.
4. En la pestaña **Code**, abre el archivo `index.mjs` del editor, reemplaza todo su contenido por el de `lambda/index.mjs` y pulsa **Deploy**.
5. **Configuration → Environment variables → Edit → Add**:
   - `TABLE_NAME` = `inquilino-lista-espera`
   - `POLICY_VERSION` = `1.0`
6. **Configuration → Permissions** → clic en el nombre del rol (abre IAM) → **Add permissions → Create inline policy → JSON** y pega esto, reemplazando `REGION` y `ID_CUENTA` (tu número de cuenta de 12 dígitos, aparece arriba a la derecha en la consola):

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "dynamodb:PutItem",
    "Resource": "arn:aws:dynamodb:REGION:ID_CUENTA:table/inquilino-lista-espera"
  }]
}
```

   Nómbrala `inquilino-guardar-registros` y créala. La función solo puede **agregar** registros, no leerlos ni borrarlos.

7. **Configuration → Concurrency → Edit → Reserve concurrency: 5**. Esto limita cuánto puede ejecutarse a la vez y protege tu factura si alguien intenta llenar el formulario con spam.

## Paso 3. Crear la URL pública de la función

1. En la función → **Configuration → Function URL → Create function URL**.
2. Auth type: **NONE** (el formulario es público).
3. Activa **Configure cross-origin resource sharing (CORS)**:
   - Allow origin: `https://tudominio.com`, `https://www.tudominio.com` y, mientras pruebas, la dirección que te da Amplify (algo como `https://main.xxxxxx.amplifyapp.com`).
   - Allow methods: `POST`
   - Allow headers: `content-type`
   - Max age: `86400`
4. **Save** y copia la **Function URL** (empieza por `https://` y termina en `.lambda-url.REGION.on.aws/`).
5. En `sitio/index.html`, busca esta línea cerca del final y pega la URL:

```js
const API_URL = "PEGA_AQUI_LA_URL_DE_LA_FUNCION";
```

Luego haz commit y `git push` de ese cambio (la URL de la función no es secreta: cualquier visitante la ve en el navegador).

## Paso 4. Publicar la página en Amplify desde GitHub

1. Sube este repositorio a GitHub (puede ser **privado**). La raíz del repo debe tener `amplify.yml`, `sitio/`, `lambda/` y este `README.md`.
2. Consola → **AWS Amplify** → **Create new app** → **GitHub** → autoriza a Amplify en tu cuenta de GitHub y dale acceso a este repo.
3. Elige el repositorio y la rama `main`.
4. Amplify detecta el archivo `amplify.yml`; no cambies la configuración de build. Nombre de la app: `inquilino-landing`. **Save and deploy**.
5. Abre la dirección `amplifyapp.com` que te da y prueba el formulario (ver Paso 6).

Para actualizar la página más adelante: edita los archivos en `sitio/`, haz commit y `git push` a `main`. Amplify publica la nueva versión en uno o dos minutos.

## Paso 5. Conectar tu dominio de GoDaddy

1. En Amplify → tu app → **Hosting → Custom domains → Add domain**.
2. Escribe tu dominio y elige que se publique en la raíz y en `www`.
3. Amplify te mostrará unos **registros CNAME**: uno para validar el certificado SSL y otro para `www`.
4. En GoDaddy → **Mis productos → Dominio → DNS** → agrega exactamente esos registros CNAME.
5. **El dominio raíz (sin `www`)**: GoDaddy no permite apuntar la raíz a Amplify con un CNAME. Tienes dos caminos:
   - **Más simple:** en GoDaddy, configura **Reenvío (Forwarding)** del dominio raíz a `https://www.tudominio.com` (permanente, 301).
   - **Más limpio:** mover el DNS a **Route 53** (cambias los *nameservers* en GoDaddy por los que te da Route 53). Amplify configura todo automáticamente. Route 53 cuesta unos US$0,50 al mes por dominio.
6. La validación puede tardar desde minutos hasta unas 48 horas. Amplify te avisa cuando el dominio está activo con HTTPS.
7. Cuando el dominio funcione, vuelve al Paso 3 y deja en CORS solo tus dominios finales (puedes quitar el de `amplifyapp.com`).

## Paso 6. Probar

1. Abre la página, llena el formulario con tu correo y envía. Debe aparecer "¡Listo, ya estás en la lista!".
2. En **DynamoDB → Tables → inquilino-lista-espera → Explore table items** debe aparecer tu registro.
3. Si sale error: en Lambda → **Monitor → View CloudWatch logs** verás el motivo. Los errores típicos son el CORS (falta el dominio en Allow origin) o el permiso del Paso 2.6.

## Paso 7. Ver los registros y medir la expectativa

- **DynamoDB → Explore table items** te muestra todos los registros. Desde ahí puedes **descargar a CSV**.
- Cada registro guarda: correo, rol (arrendatario o propietario), ciudad, canal de origen (`utm_source`, `utm_medium`, `utm_campaign`), fecha, versión de la política aceptada, IP y navegador (como prueba de la autorización de datos).
- **Medir qué canal funciona:** comparte la landing con parámetros distintos por canal. Por ejemplo:
  - `https://www.tudominio.com/?utm_source=instagram&utm_campaign=lanzamiento`
  - `https://www.tudominio.com/?utm_source=whatsapp&utm_campaign=lanzamiento`
  - `https://www.tudominio.com/?utm_source=linkedin&utm_campaign=lanzamiento`

Cuando tengas registros, exporta el CSV y lo analizamos juntos: cuántos arrendatarios vs. propietarios, de qué ciudades y qué canal trae más.

## Recomendado

- **Alerta de presupuesto:** consola → **Billing → Budgets → Create budget**, con alerta por correo si el gasto pasa de US$5.
- La landing carga fuentes de Google Fonts. Si en algún momento quieres evitar servicios de terceros, se pueden alojar en el mismo sitio.
