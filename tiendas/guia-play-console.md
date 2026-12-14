# Subir Zigzaletras a Google Play (cuenta personal)

## 1. Descargar el .aab
1. Abre https://github.com/vorja54/Zigzaletras/actions/runs/49340313341
2. Abajo, en "Artifacts", descarga `zigza-1.0-3` y descomprímelo. Dentro está `app-release.aab`.
3. Para futuras versiones: en la pestaña Actions, abre "Android .aab", pulsa "Run workflow" y escribe la versión (1.1, 1.2…). Cada compilación sube sola el número interno.

## 2. Crear la app en Play Console
- Crear aplicación. Nombre: **Zigzaletras**. Idioma predeterminado: **Español (España)**. Tipo: **Juego**. **Gratis**.
- Acepta las declaraciones (políticas y leyes de exportación de EE. UU.).

## 3. "Configura tu aplicación" (panel)
- **Política de privacidad:** https://zigza.app/privacy.html
- **Acceso a la app:** toda la funcionalidad está disponible sin restricciones.
- **Anuncios:** no contiene anuncios.
- **Clasificación de contenido:** categoría "Juego", correo hola@zigza.app. Responde que no a todo (sin violencia, sin compras, sin chat). Saldrá PEGI 3 o similar.
- **Público objetivo:** marca **13 años o más**. Si eliges menores entra en el programa de Familias, que tiene requisitos extra.
- **Seguridad de los datos:** la app **no recoge ni comparte datos**. No hay cifrado que declarar porque no envía datos.
- **App gubernamental / financiera / salud:** no.
- **Categoría:** Juegos > Palabras. Contacto: hola@zigza.app y web https://zigza.app.

## 4. Ficha de Play Store
- Textos en `tiendas/fichas.md`: nombre, descripción breve y descripción completa por idioma. Añade traducciones en "Traducciones gestionadas por ti" (en-US, pt-PT/pt-BR, fr-FR, it-IT, de-DE).
- Imágenes en `tiendas/capturas/`:
  - Icono 512×512: `icono-512.png`
  - Gráfico destacado 1024×500: `grafico-destacado-1024x500.png`
  - Capturas de teléfono (mínimo 2): `es-1-juego.png`, `es-2-nivel.png`, `es-3-final.png` (y las `en-*` para la ficha en inglés).

## 5. Prueba cerrada (obligatoria en cuentas personales)
1. Pruebas > **Prueba cerrada** > crear canal (o usa "Alpha").
2. **Testers:** crea una lista de correos (Gmail) con **al menos 12 personas**. Mejor 15–20 por si alguien falla.
3. **Crear versión:** acepta **Play App Signing** (Google guarda la clave final y tú firmas con la de subida). Sube `app-release.aab`. Nombre de la versión: 1.0.
4. Países: todos, o al menos España.
5. Envía a revisión. Cuando esté aprobada, comparte con los testers el **enlace de participación** ("Unirse en Android"). Cada uno debe aceptar y **dejar la app instalada**.
6. Cuenta **14 días seguidos con 12 o más testers apuntados**. Luego aparece "Solicitar acceso a producción" (unas preguntas sobre la prueba) y, tras la revisión, ya se puede publicar.

## Clave de firma
- `app/firma/zigza-upload.jks` y `LEEME-CLAVE.txt`, guárdalos fuera de aquí, en un gestor de contraseñas o similar. Están también como secretos del repo para compilar.
- Si se pierde, con Play App Signing se puede pedir a Google una clave de subida nueva.
