# Guía: cuentas de desarrollador personales y publicación de Zigza

## 1. Google Play Console (25 $, pago único)
1. Entra en https://play.google.com/console/signup con la cuenta de Google que quieras usar para siempre. Lo ideal es una exclusiva para tus juegos, porque no se puede cambiar después.
2. Elige **"Para ti" (cuenta personal)**.
3. Rellena el perfil público de desarrollador. Es el nombre que se verá en la tienda; puede ser una marca, como "Zigza Games". Pon un email de contacto público.
4. Paga los 25 $ con tarjeta.
5. **Verifica tu identidad**: nombre legal, dirección y foto del DNI. Tarda entre horas y unos días.
6. Verifica tu teléfono e instala la app **Google Play Console** en un móvil Android para confirmar que tienes un dispositivo Android, porque lo piden a las cuentas nuevas.

## 2. Apple Developer Program (99 $/año)
1. Ten un Apple ID con la **verificación en dos pasos activada**.
2. Descarga la app **Apple Developer** en un iPhone o iPad. Es la vía más rápida porque verifica tu identidad con el DNI escaneado.
3. Dentro: Account → **Enroll now** → **Individual / Sole Proprietor**.
4. El nombre que verá la gente en la App Store será tu nombre legal, en este caso "Borja …".
5. Paga los 99 $. La activación suele tardar de 24 a 48 h.

## 3. Prueba cerrada de Google (obligatoria para cuentas personales nuevas)
Antes de publicar, la app tiene que pasar **14 días seguidos en prueba cerrada con al menos 12 testers** apuntados.
1. Crea un **Grupo de Google** (groups.google.com), por ejemplo "zigza-testers", y mete a 15–20 personas para ir con margen. Cada una necesita una cuenta de Google y un móvil Android.
2. Yo genero el archivo de la app (.aab) y tú lo subes a Play Console → Pruebas → **Prueba cerrada**, poniendo el grupo como lista de testers.
3. Comparte con ellos el enlace de participación. Tienen que aceptarlo, instalar la app y **no salirse durante 14 días**.
4. Pídeles que la abran de vez en cuando y que te digan qué les parece. Google pregunta por esas opiniones al pedir el acceso a producción.
5. Pasados los 14 días: Panel → **Solicitar acceso a producción** y responder el cuestionario.

## 4. Lo que ya está preparado
- Textos de las fichas en 6 idiomas: `tiendas/fichas.md`.
- Política de privacidad en 6 idiomas: `privacy.html`. La app no recoge datos, así que en los formularios de privacidad de las dos tiendas se marca **"No se recogen datos"**.
- Icono, pantalla de carga y proyecto de Android e iOS en GitHub.

## 5. Pendiente
- **URL pública** para la política de privacidad, que las dos tiendas exigen. Saldrá al publicar la web en Vercel (o en el dominio cuando se compre).
- **Email de contacto: hola@zigza.app (reenvío pendiente de configurar)** para la política y las fichas.
- **Capturas** de pantalla: las genero yo cuando me digas el tamaño final.
- **Compilar iOS**: hace falta un Mac con Xcode o un servicio en la nube, como Codemagic, que tiene plan gratuito.
