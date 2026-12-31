-- Solo sumas por semana y nivel: no hay ninguna fila por jugador.
CREATE TABLE IF NOT EXISTS conteo (
  semana TEXT NOT NULL,      -- lunes de la semana en que llega el dato
  curva INTEGER NOT NULL,    -- MED_CURVA del juego: cambia cuando cambian los puntos por nivel
  donde TEXT NOT NULL,       -- app | web
  idioma TEXT NOT NULL,
  nivel INTEGER NOT NULL,
  llegan INTEGER NOT NULL DEFAULT 0,
  fallos INTEGER NOT NULL DEFAULT 0,
  pasan INTEGER NOT NULL DEFAULT 0,
  intentos INTEGER NOT NULL DEFAULT 0,  -- suma de intentos de quienes pasan
  segundos INTEGER NOT NULL DEFAULT 0,  -- suma de tiempo de quienes pasan
  p1 INTEGER NOT NULL DEFAULT 0,        -- pasan al 1.er intento
  p2 INTEGER NOT NULL DEFAULT 0,        -- al 2.º o 3.º
  p4 INTEGER NOT NULL DEFAULT 0,        -- del 4.º al 6.º
  p7 INTEGER NOT NULL DEFAULT 0,        -- al 7.º o más
  PRIMARY KEY (semana, curva, donde, idioma, nivel)
);
