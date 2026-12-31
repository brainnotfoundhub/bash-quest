// Nombre de la web. No usa nada más, para que también lo lea vite.config.ts.

/** Nombre que ven los alumnos: cabecera, pestaña, acceso y transparencias. Se cambia solo aquí. */
export const APP_NAME = 'Bash Quest';

/**
 * Identificador técnico, que no se ve. NO se cambia aunque cambie el nombre: va en las claves del
 * navegador (`bashquest:…`) y en el correo interno de las cuentas, y cambiarlo las dejaría sin datos.
 * Tiene que ser distinto del de Bash Quest, porque las dos webs comparten el almacenamiento del navegador.
 */
export const ID_APP = 'bashquest';
