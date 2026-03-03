# Juego Baraja Española - Carrera de Caballos

Proyecto visual e interactivo que automatiza el juego de caballos con baraja española, aplicando conceptos de modelo de datos, estructuras, operadores y restricciones.

## Ejecutar en IntelliJ (sin dependencias)

1. Abrir la carpeta del proyecto en IntelliJ IDEA.
2. Abrir `index.html`.
3. Ejecutar con **Open in Browser** (clic derecho) o desde el ícono del navegador.

También funciona con cualquier servidor estático.

## Reglas implementadas

- Participan de 2 a 4 jugadores.
- Se seleccionan caballos según número de jugadores (un caballo por jugador).
- Se preparan 7 cartas ocultas al azar.
- Cada turno roba una carta:
  - Si el palo corresponde a un caballo activo, ese caballo avanza.
  - Si no corresponde, no hay avance.
- Cuando todos los caballos superan una posición del recorrido, se revela la carta oculta correspondiente.
- El caballo del palo revelado retrocede una posición (si está en juego).
- Gana el primer caballo que llega a la casilla 7.

## Estructura del proyecto

- `index.html`: interfaz del juego.
- `styles.css`: estilos visuales del tablero y controles.
- `app.js`: lógica completa del juego (modelo de datos + reglas).
- `DOCUMENTACION.md`: metodología de solución de problemas y análisis paso a paso.

## Despliegue (GitHub Pages)

1. Subir esta carpeta a un repositorio de GitHub.
2. Ir a **Settings > Pages**.
3. En **Build and deployment**, seleccionar:
   - Source: `Deploy from a branch`
   - Branch: `main` (root)
4. Guardar y esperar la publicación.
5. Tu enlace quedará con formato:

`https://TU-USUARIO.github.io/BarajaEspanola/`

## Checklist de entrega

- ✅ Juego automatizado y funcional.
- ✅ Documento con análisis, diseño, implementación y pruebas.
- ✅ Instrucciones de configuración/ejecución.
- ✅ Ruta clara para generar el enlace de despliegue.