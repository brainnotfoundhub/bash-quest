# Motor del terminal (provisional)

Aquí irá la consola de Linux simulada. De momento solo está la **frontera** con el resto de la web, para que todas
las pantallas funcionen: el shell responde a cualquier orden con un aviso `[Aula]` y no la ejecuta.

| Fichero | Estado |
|---|---|
| `io.ts`, `historial.ts`, `politica.ts` | Se pueden conservar. `MISION_DE_COMANDO` está vacía |
| `rutas.ts`, `vfs.ts` | Mínimos. Faltan propietarios, permisos y enlaces |
| `errores.ts` | Solo los avisos del simulador. Cada orden añade los suyos |
| `shell.ts` | Provisional. Faltan analizador, órdenes, variables y scripts |

Reglas:

- Sin DOM ni React: se prueba en Node.
- Los mensajes del sistema salen de capturas de un Ubuntu 24.04 en español, no de memoria.
- Al ampliar el estado del shell (variables, usuario, procesos), hay que añadirlo a `instantanea` en
  `src/game/escenario.ts`, o se perderá al volver a un paso anterior del tutorial.
