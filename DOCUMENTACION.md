# Documentación del proceso de solución

## 1) Análisis del problema

Se requiere automatizar un juego basado en baraja española, evidenciando comprensión de:

- Modelo de datos.
- Estructuras.
- Operadores.
- Restricciones.

Además, el desarrollo debe seguir una metodología de solución de problemas:

**análisis → alternativas → diseño → implementación → pruebas → conclusiones**.

### Reglas base interpretadas de los apuntes

1. Juego de 2 a 4 jugadores.
2. Se usan caballos según número de jugadores (1 caballo por jugador).
3. Se colocan 7 cartas boca abajo al azar.
4. En cada turno sale una carta al azar; el caballo del mismo palo avanza.
5. Cuando todos los caballos pasan por una carta oculta del recorrido, esa carta se destapa.
6. El palo de la carta destapada provoca retroceso de su caballo.
7. Gana el primer caballo que llega a la carta/casilla 7.

## 2) Alternativas de solución evaluadas

### Alternativa A: Consola (texto)

- Ventaja: rápida de implementar.
- Desventaja: baja interacción visual, menor evidencia del tablero.

### Alternativa B: App Java de escritorio (Swing/JavaFX)

- Ventaja: fuerte integración con IntelliJ.
- Desventaja: mayor tiempo de interfaz y empaquetado.

### Alternativa C: App Web (HTML/CSS/JS) ejecutable desde IntelliJ

- Ventaja: visual, interactiva, sin dependencias, simple despliegue en GitHub Pages.
- Desventaja: requiere organización de lógica y renderizado.

**Alternativa elegida:** C (Web).

## 3) Diseño de la solución

### 3.1 Modelo de datos

Se definieron entidades y estructuras:

- `SUITS`: palos posibles (`copas`, `espadas`, `oros`, `bastos`).
- `RANKS`: valores de la baraja española usada.
- `state`: objeto central con el estado del juego:
  - `numPlayers`
  - `players`
  - `activeSuits`
  - `deck`, `discard`
  - `hiddenCards`
  - `horses` (posición por palo)
  - `revealResolved`
  - `winner`, `turn`

Este modelo permite separar la lógica del render visual.

### 3.2 Estructuras utilizadas

- Arreglos (`Array`) para mazos, cartas ocultas y palos activos.
- Objetos (`Object`) para representar estado, cartas y caballos.
- Mapas por clave de palo (ej. `horses["copas"]`).

### 3.3 Operadores aplicados

- Asignación: `=`, `+=`.
- Comparación: `===`, `>=`.
- Lógicos: `&&`, `||`, negación `!`.
- Incremento de turno y posiciones.
- `Math.min` / `Math.max` para respetar límites del tablero.

### 3.4 Restricciones implementadas

- Jugadores entre 2 y 4.
- Longitud fija del recorrido en 7 casillas.
- Posición mínima del caballo = 0.
- Posición máxima del caballo = 7.
- Solo avanza un caballo si el palo robado está en partida.
- Retroceso al revelar carta solo aplica si ese caballo participa.

### 3.5 Flujo del algoritmo

1. Iniciar partida y seleccionar caballos activos según jugadores.
2. Barajar mazo y reservar 7 cartas ocultas.
3. Ejecutar turnos (manual o automático).
4. Robar carta y avanzar caballo por palo.
5. Verificar revelación de carta oculta por checkpoint superado por todos.
6. Aplicar retroceso por palo revelado.
7. Verificar ganador.

## 4) Implementación

Se implementó una interfaz visual con:

- Selector de jugadores.
- Botones: iniciar, turno manual, automático, reiniciar.
- Tablero por carriles (un carril por caballo).
- Cartas ocultas con estado oculto/revelado.
- Bitácora de eventos para trazabilidad.

Arquitectura por capas simples:

- **Datos y reglas:** `app.js`.
- **Presentación:** `index.html` + `styles.css`.

## 5) Pruebas realizadas

### Casos funcionales

1. **Inicio válido de partida (2, 3 y 4 jugadores).**
   - Resultado esperado: se crean caballos equivalentes a jugadores.
2. **Avance por palo correcto.**
   - Resultado esperado: solo avanza caballo cuyo palo coincide con carta robada.
3. **Revelación por checkpoint global.**
   - Resultado esperado: al superar todos los caballos una posición, se revela carta correspondiente.
4. **Retroceso por carta revelada.**
   - Resultado esperado: el caballo del palo revelado retrocede (si participa).
5. **Condición de victoria.**
   - Resultado esperado: al llegar a posición 7, se declara ganador y se detiene modo automático.
6. **Reinicio de partida.**
   - Resultado esperado: estado en limpio y controles reestablecidos.

## 6) Conclusiones

1. Se logró automatizar el juego solicitado de forma visual e interactiva.
2. El modelo de datos centralizado facilitó controlar reglas, restricciones y renderizado.
3. Las estructuras de arreglos/objetos permitieron representar mazo, caballos y tablero con claridad.
4. La solución es portable, fácil de ejecutar en IntelliJ y apta para despliegue web estático.

## 7) Instrucciones de configuración

- No requiere instalación de dependencias.
- Abrir la carpeta en IntelliJ y ejecutar `index.html` en navegador.

## 8) Enlace de despliegue

Cuando se publique en GitHub Pages, colocar aquí el enlace final:

**URL:** `https://TU-USUARIO.github.io/BarajaEspanola/`