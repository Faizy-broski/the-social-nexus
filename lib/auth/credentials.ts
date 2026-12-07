import "server-only";
import bcrypt from "bcryptjs";

/** Hardcoded single-admin login — no .env setup required.
 *  Change the password by generating a new hash:
 *  `node -e "console.log(require('bcryptjs').hashSync('new-password', 10))"` */
const ADMIN_EMAIL = "admin@thesocialnexus.co.uk";
const ADMIN_PASSWORD_HASH = "$2b$10$FJ2cQKjnV3SGaLrWOsa4Zema1aeuFmjSIJjSd80iBsS6MHuCqSojO";

export async function verifyAdminCredentials(email: string, password: string) {
  if (email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    return false;
  }

  return bcrypt.compare(password, ADMIN_PASSWORD_HASH);
}
