/**
 * Logger utility que só exibe logs em desenvolvimento.
 *
 * Em produção, todos os logs são silenciados automaticamente.
 *
 * @example
 * ```ts
 * import { logger } from "@/lib/logger";
 *
 * // Só aparece em dev
 * logger.log("Debug info:", data);
 * logger.error("Something went wrong:", error);
 * logger.warn("Deprecated feature used");
 * logger.info("User logged in");
 * logger.debug("Detailed debug info");
 * ```
 */

const isDev = process.env.NODE_ENV === "development";

export const logger = {
  /**
   * Log genérico (só em dev)
   */
  log: (...args: unknown[]) => {
    if (isDev) {
      console.log(...args);
    }
  },

  /**
   * Log de erro (só em dev)
   */
  error: (...args: unknown[]) => {
    if (isDev) {
      console.error(...args);
    }
  },

  /**
   * Log de aviso (só em dev)
   */
  warn: (...args: unknown[]) => {
    if (isDev) {
      console.warn(...args);
    }
  },

  /**
   * Log informativo (só em dev)
   */
  info: (...args: unknown[]) => {
    if (isDev) {
      console.info(...args);
    }
  },

  /**
   * Log de debug (só em dev)
   */
  debug: (...args: unknown[]) => {
    if (isDev) {
      console.debug(...args);
    }
  },
};
