/**
 * Neon's address asks for sslmode=require. The Postgres library already treats that as
 * full certificate checking, but warns on every start that this will change. Asking for
 * full checking by name keeps it that way and quiets the log.
 */
export function strictSsl(connectionString) {
  return connectionString?.replace(/sslmode=(require|prefer|verify-ca)\b/, "sslmode=verify-full");
}
