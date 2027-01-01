# Bash Quest

Aventura web gamificada para aprender la terminal de Linux (Ubuntu 24.04, `bash`) en Formación Profesional.

El alumnado resolverá misiones en una terminal simulada en el navegador; el profesorado desbloquea misiones, sigue el ranking de la clase y lanza un examen final.

Web (cuando se active GitHub Pages): https://brainnotfoundhub.github.io/bash-quest/

## Estado

**Misiones 1 a 5 jugables**, de las 18 previstas. Están el motor de la terminal, los tutoriales, retos, extras, alertas, chuleta, transparencias e historia de esas cinco. Falta:

- **Misiones 6 a 18 y La Prueba**: usuarios, permisos, equipo y programas, `nano` y scripts, con las órdenes del motor que necesitan.
- **Rangos**: son provisionales.
- **Mapa** (`src/ui/nave/redMetro.ts`): tiene 14 estaciones dibujadas y harán falta 19.
- **Editor**: `EditorTexto` es provisional. Lo sustituirá una imitación de `nano`.

Sin las variables de Firebase, la web funciona en **modo local** (sin cuentas, progreso en el navegador). Para poner en marcha Firebase: [docs/guia_firebase.md](docs/guia_firebase.md).

Los comentarios del código que citan el «GDD» se refieren al documento de diseño de la web anterior.

## Cambiar el nombre

El nombre visible está solo en `src/marca.ts` (`APP_NAME`). `ID_APP` es interno (claves del navegador y dominio de las cuentas) y no debe cambiar cuando haya alumnos: perderían su progreso local y no podrían entrar. La documentación se cambia aparte.

## Stack

- Vite + React 18 + TypeScript (estricto)
- `react-router` con `HashRouter` (GitHub Pages no admite rutas limpias)
- xterm.js con un motor de órdenes propio
- Firebase plan Spark: Auth + Firestore
- Vitest para las pruebas, oxlint para el lint
- GitHub Pages con GitHub Actions

## Desarrollo

Requiere Node 22 o superior.

```bash
npm install
npm run dev        # servidor local
npm test           # pruebas (Vitest)
npm run typecheck  # comprobación de tipos
npm run lint       # oxlint
npm run build      # genera dist/
npm run test:reglas  # reglas de Firestore con el emulador (necesita Java)
```

## Estructura

```
src/
  marca.ts     nombre visible e identificador interno
  config.ts    ajustes generales
  engine/      motor del terminal, sin DOM
  content/     misiones y textos como datos tipados
  game/        validadores, XP, estrellas, rangos, logros, Prueba, Laboratorio
  profesor/    CSV de usuarios y cifras del panel
  firebase/    Auth y Firestore
  ui/          pantallas React
  styles/      tokens de diseño y estilos globales
firebase/      reglas de Firestore
tests/         pruebas Vitest (tests/reglas: con el emulador)
```

## Despliegue

- `main` es producción: <https://brainnotfoundhub.github.io/bash-quest/>.
- `dev` es desarrollo: <https://brainnotfoundhub.github.io/bash-quest/dev/>. Lleva un aviso y `[DEV]` en la pestaña, y usa el mismo Firebase que producción.

Los cambios nuevos van a `dev` y pasan a `main` cuando están probados. Cada push a cualquiera de las dos publica ambas con `.github/workflows/deploy.yml` (el despliegue siempre se ejecuta desde `main`). Requiere, una sola vez, en **Settings → Pages → Build and deployment → Source: GitHub Actions**.
