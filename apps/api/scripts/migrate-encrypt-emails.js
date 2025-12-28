/**
 * Script de migração para criptografar emails existentes
 * Uso: node scripts/migrate-encrypt-emails.js
 */

const { Pool } = require("pg");
const crypto = require("crypto");

// Configuração
const DATABASE_URL = process.env.DATABASE_URL;
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;

if (!DATABASE_URL) {
  console.error("❌ DATABASE_URL is required");
  process.exit(1);
}

if (!ENCRYPTION_KEY) {
  console.error("❌ ENCRYPTION_KEY is required");
  process.exit(1);
}

// Configuração de criptografia
const algorithm = "aes-256-gcm";
const keyLength = 32;
const ivLength = 16;

const encryptionKey = crypto.scryptSync(ENCRYPTION_KEY, "salt", keyLength);

function encrypt(plaintext) {
  const iv = crypto.randomBytes(ivLength);
  const cipher = crypto.createCipheriv(algorithm, encryptionKey, iv);

  let encrypted = cipher.update(plaintext, "utf8", "base64");
  encrypted += cipher.final("base64");

  const authTag = cipher.getAuthTag();
  return `${iv.toString("base64")}:${authTag.toString("base64")}:${encrypted}`;
}

function hashEmail(email) {
  const normalizedEmail = email.toLowerCase().trim();
  return crypto
    .createHmac("sha256", encryptionKey)
    .update(normalizedEmail)
    .digest("hex");
}

async function main() {
  console.log("🔐 Iniciando migração de criptografia de emails...\n");

  const pool = new Pool({ connectionString: DATABASE_URL });

  try {
    // Busca usuarios que ainda têm email mas não têm emailHash
    const result = await pool.query(`
      SELECT id, email FROM users
      WHERE email IS NOT NULL
      AND ("emailHash" IS NULL OR "emailEncrypted" IS NULL)
    `);

    const users = result.rows;
    console.log(`📋 Encontrados ${users.length} usuarios para migrar\n`);

    let migrated = 0;
    let errors = 0;

    for (const user of users) {
      try {
        const emailHash = hashEmail(user.email);
        const emailEncrypted = encrypt(user.email);

        await pool.query(
          `UPDATE users SET "emailHash" = $1, "emailEncrypted" = $2 WHERE id = $3`,
          [emailHash, emailEncrypted, user.id]
        );

        migrated++;
        console.log(`✅ Migrado: ${user.id}`);
      } catch (error) {
        errors++;
        console.error(`❌ Erro ao migrar ${user.id}:`, error.message);
      }
    }

    console.log(`\n📊 Resumo:`);
    console.log(`   ✅ Migrados: ${migrated}`);
    console.log(`   ❌ Erros: ${errors}`);
    console.log(`\n🔐 Migração concluída!`);
  } finally {
    await pool.end();
  }
}

main().catch((e) => {
  console.error("Erro na migração:", e);
  process.exit(1);
});
