# Medición anónima de Mundos

El juego avisa de tres cosas: `llega` (primer intento en un nivel), `falla` (se acaba el tiempo) y `pasa`. Con cada aviso van el nivel, el número de intento, los segundos jugados en el nivel, el idioma, app o web, y la versión de la dificultad (`MED_CURVA`). No hay identificador de jugador ni de dispositivo.

- Juego: objeto `med` en `www/index.html`. **Encendido el 31-12-2026** con el visto bueno de Borja. Se apaga dejando `MED_URL` vacío: ni guarda ni envía.
- Receptor: `worker.js` (Cloudflare Worker) + `schema.sql` (D1). Solo guarda sumas por semana y nivel.
- Interruptor para el jugador: botón en la política de privacidad, `www/privacy.html`.

Fast y Chill no se miden.

## Cómo se activó (los pasos 1, 2, 3 y la web del 5 están hechos)
1. HECHO (30-dic): base D1 `zigza-medicion` en la UE y Worker del mismo nombre, sin registros, en la cuenta de La Conexión del Día.
2. HECHO: secreto `CLAVE` puesto por Borja y filas de prueba borradas.
3. HECHO (31-dic): política nueva en `www/privacy.html`. Poner `https://www.zigza.app/medicion` en `MED_URL` (con www: sin www redirige y falla; `www/vercel.json` lo reenvía al Worker, así que la web se publica antes que la app).
4. Play Console > Seguridad de los datos, **antes de enviar la versión**:
   - ¿Recoge datos? Sí. ¿Los comparte? No (Cloudflare y Vercel son proveedores).
   - Tipo: Actividad en la app > Otras acciones (Google incluye aquí la jugabilidad) y Actividad en la app > Interacciones en la app.
   - Recogida opcional (se puede desactivar). Finalidad: Analítica. Tratamiento efímero: no.
   - Cifrado en tránsito: sí. Solicitud de borrado: no (no se puede saber de quién es cada dato).
5. Publicar la web (la política nueva) y después la versión de la app.
6. Actualizar `tiendas/guia-play-console.md`, `tiendas/guia-cuentas.md` y `tiendas/fichas.md`, que dicen que no se recogen datos.

Los niveles repetidos desde el mapa no se miden.

Si cambian los puntos por nivel (`NEED`) o el tiempo inicial, subir `MED_CURVA`.

## Límites
- El receptor admite niveles del 1 al 80 (en Cloudflare desde el 31-12-2026). Si algún día hay más, subir el límite en `worker.js` y en Cloudflare.
- Quien reinstala o borra datos vuelve a contar como jugador nuevo.
- La dirección del receptor es pública: alguien podría enviar datos falsos.
- Si se corta la conexión justo al confirmar, un aviso puede contarse dos veces.
