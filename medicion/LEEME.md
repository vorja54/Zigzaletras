# Medición anónima de Mundos

El juego avisa de tres cosas: `llega` (primer intento en un nivel), `falla` (se acaba el tiempo) y `pasa`. Con cada aviso van el nivel, el número de intento, los segundos jugados en el nivel, el idioma, app o web, y la versión de la dificultad (`MED_CURVA`). No hay identificador de jugador ni de dispositivo.

- Juego: objeto `med` en `www/index.html`. **Apagado** mientras `MED_URL` esté vacío: ni guarda ni envía.
- Receptor: `worker.js` (Cloudflare Worker) + `schema.sql` (D1). Solo guarda sumas por semana y nivel.
- Interruptor para el jugador: botón en la política nueva, `medicion/privacy-nueva.html` (aún sin publicar).

Fast y Chill no se miden.

## Para activarla (en este orden, con el visto bueno de Borja)
1. HECHO (30-dic): base D1 `zigza-medicion` en la UE y Worker del mismo nombre, sin registros, en la cuenta de La Conexión del Día.
2. HECHO: secreto `CLAVE` puesto por Borja y filas de prueba borradas.
3. Copiar `medicion/privacy-nueva.html` sobre `www/privacy.html` (la política publicada sigue siendo la de antes mientras esto esté apagado). Poner `https://www.zigza.app/medicion` en `MED_URL` (con www: sin www redirige y falla; `www/vercel.json` lo reenvía al Worker, así que la web se publica antes que la app) y la fecha en `www/privacy.html` (`FECHA-DE-ACTIVACION`).
4. Play Console > Seguridad de los datos, **antes de enviar la versión**:
   - ¿Recoge datos? Sí. ¿Los comparte? No (Cloudflare y Vercel son proveedores).
   - Tipo: Actividad en la app > Otras acciones (Google incluye aquí la jugabilidad) y Actividad en la app > Interacciones en la app.
   - Recogida opcional (se puede desactivar). Finalidad: Analítica. Tratamiento efímero: no.
   - Cifrado en tránsito: sí. Solicitud de borrado: no (no se puede saber de quién es cada dato).
5. Publicar la web (la política nueva) y después la versión de la app.
6. Actualizar `tiendas/guia-play-console.md`, `tiendas/guia-cuentas.md` y `tiendas/fichas.md`, que dicen que no se recogen datos.

El código ya va junto con los tres modos (rama `claude/project-thread-r7om62`), apagado: publicarlos no enciende la medición ni cambia la política. Los niveles repetidos desde el mapa no se miden.

Si cambian los puntos por nivel (`NEED`) o el tiempo inicial, subir `MED_CURVA`.

## Límites
- Quien reinstala o borra datos vuelve a contar como jugador nuevo.
- La dirección del receptor es pública: alguien podría enviar datos falsos.
- Si se corta la conexión justo al confirmar, un aviso puede contarse dos veces.
