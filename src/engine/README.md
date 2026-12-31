# Motor del terminal

Una consola de Linux simulada (`bash`, Ubuntu 24.04 en español). Usuario `neo`, equipo `nave`.

| Fichero | Qué hace |
|---|---|
| `parser.ts` | Parte la línea: comillas, `;`, `\|`, `&&`, `\|\|` y redirecciones |
| `expansion.ts` | `~`, variables y comodines |
| `shell.ts` | Ejecuta la línea, órdenes internas y autocompletado con Tab |
| `vfs.ts`, `usuarios.ts`, `rutas.ts` | Ficheros en memoria con dueño, grupo y permisos |
| `comandos/` | Una función por orden |
| `textos/` | Textos reales de `help`, `--help` y `man`. Se cargan solo cuando hacen falta |
| `tar.ts`, `procesos.ts`, `cuentas.ts`, `aritmetica.ts` | Copias `tar`, procesos, `/etc/passwd` y compañía, y `$(( ))` |
| `politica.ts`, `conocidas.ts` | En qué misión se aprende cada orden y cuáles no se ofrecen |
| `errores.ts` | Códigos de error que explica el Tutor |

Reglas:

- Sin DOM ni React: se prueba en Node.
- Los mensajes del sistema salen de capturas reales, no de memoria. `tests/capturas.test.ts` compara el motor con
  la captura de `tests/capturas/`.
- El estado del equipo está en ficheros del VFS (`/etc/passwd`, `/run/procesos`, `/run/red-caida`, `/var/lib/dpkg/instalados`…):
  un escenario se prepara escribiéndolos.
- Al ampliar el estado del shell (variables, usuario, procesos), hay que añadirlo a `instantanea` en
  `src/game/escenario.ts`, o se perderá al volver a un paso anterior del tutorial.
