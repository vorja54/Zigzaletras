# Zigza

Juego de palabras: une letras vecinas en una sopa de letras que cambia. 6 idiomas (es, en, pt, fr, it, de).
Nombre por idioma: Zigzaletras (es/pt), Zigzawords (en), Zigzamots (fr), Zigzaparole (it), Zigzawörter (de).

## Estructura
- `www/`: el juego (index.html + diccionarios words*.txt). Es la misma web que va al dominio.
- `android/`, `ios/`: proyectos nativos generados con Capacitor 9.
- `capacitor.config.json`: appId `app.zigza.game` (se puede cambiar hasta la primera publicación; después es fijo).

## Requisitos
- Node 24 o superior.
- Android: Android Studio (Windows, Mac o Linux). Cuenta Google Play Console (25 $ una vez).
- iOS: un Mac con Xcode (o un servicio de compilación en la nube). Apple Developer Program (99 $/año).

## Flujo de trabajo
```
npm install
npx cap sync        # copia www/ a los proyectos nativos tras cada cambio del juego
npx cap open android
npx cap open ios
```

## Pendiente antes de publicar
- Icono y pantalla de inicio (`npx @capacitor/assets generate`).
- Fichas de tienda en 6 idiomas, capturas, política de privacidad.
- Revisar la procedencia de los diccionarios PT, IT y DE.
- Comprobar la marca en la EUIPO.
