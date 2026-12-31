// Constantes globales. El nombre de la web está en marca.ts.

import { ID_APP } from './marca';

export { APP_NAME, ID_APP } from './marca';

export const TUTOR_NAME = 'Tanque';

/** Avatar del Tutor (src/ui/avatar/personajes.ts): el operador Tanque. */
export const AVATAR_TUTOR = 'tanque' as const;

/** Compilación de la rama `dev` (publicada en la subcarpeta /dev/): muestra un aviso y marca la pestaña. */
export const ES_DESARROLLO = import.meta.env.VITE_CANAL === 'dev';

/** Dominio interno para las cuentas de Firebase Auth: usuario@EMAIL_DOMAIN. El alumno nunca lo ve. */
export const EMAIL_DOMAIN = `${ID_APP}.local`;
