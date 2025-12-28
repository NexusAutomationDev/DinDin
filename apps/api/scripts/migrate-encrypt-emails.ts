/**
 * Script de migração para criptografar emails existentes
 *
 * Executa:
 * 1. Busca todos os usuarios com email antigo
 * 2. Criptografa o email
 * 3. Gera o hash do email
 * 4. Atualiza o registro
 *
 * Uso: npx ts-node scripts/migrate-encrypt-emails.ts
 */

import { PrismaClient } from ".prisma/client";
import * as crypto from "crypto";

const prisma = new PrismaClient();

// Configuração de criptografia (mesma do CryptoService)
const algorithm = "aes-256-gcm";
const keyLength = 32;
const ivLength = 16;

function getEncryptionKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) {
    throw new Error("ENCRYPTION_KEY is required");
  }
  return crypto.scryptSync(key, "salt", keyLength);
}

function encrypt(plaintext: string, encryptionKey: Buffer): string {
  const iv = crypto.randomBytes(ivLength);
  const cipher = crypto.createCipheriv(algorithm, encryptionKey, iv);

  let encrypted = cipher.update(plaintext, "utf8", "base64");
  encrypted += cipher.final("base64");

  const authTag = cipher.getAuthTag();
  return `${iv.toString("base64")}:${authTag.toString("base64")}:${encrypted}`;
}

function hashEmail(email: string, encryptionKey: Buffer): string {
  const normalizedEmail = email.toLowerCase().trim();
  return crypto
    .createHmac("sha256", encryptionKey)
    .update(normalizedEmail)
    .digest("hex");
}

async function main() {
  console.log("🔐 Iniciando migração de criptografia de emails...\n");

  const encryptionKey = getEncryptionKey();

  // Busca usuarios que ainda têm o campo email antigo
  // Após a migração do schema, precisamos verificar se emailHash está vazio
  const users = await prisma.$queryRaw<Array<{ id: string; email: string }>>`
    SELECT id, email FROM users WHERE email IS NOT NULL
  `;

  console.log(`📋 Encontrados ${users.length} usuarios para migrar\n`);

  let migrated = 0;
  let errors = 0;

  for (const user of users) {
    try {
      const emailHash = hashEmail(user.email, encryptionKey);
      const emailEncrypted = encrypt(user.email, encryptionKey);

      await prisma.$executeRaw`
        UPDATE users
        SET "emailHash" = ${emailHash}, "emailEncrypted" = ${emailEncrypted}
        WHERE id = ${user.id}
      `;

      migrated++;
      console.log(`✅ Migrado: ${user.id}`);
    } catch (error) {
      errors++;
      console.error(`❌ Erro ao migrar ${user.id}:`, error);
    }
  }

  console.log(`\n📊 Resumo:`);
  console.log(`   ✅ Migrados: ${migrated}`);
  console.log(`   ❌ Erros: ${errors}`);
  console.log(`\n🔐 Migração concluída!`);
}

main()
  .catch((e) => {
    console.error("Erro na migração:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
