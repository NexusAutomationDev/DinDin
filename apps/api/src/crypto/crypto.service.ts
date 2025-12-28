import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as crypto from "crypto";

@Injectable()
export class CryptoService {
  private readonly algorithm = "aes-256-gcm";
  private readonly keyLength = 32; // 256 bits
  private readonly ivLength = 16; // 128 bits
  private readonly authTagLength = 16; // 128 bits
  private encryptionKey!: Buffer;

  constructor(private configService: ConfigService) {
    const key = this.configService.get<string>("ENCRYPTION_KEY");
    if (!key) {
      throw new Error("ENCRYPTION_KEY is required in environment variables");
    }
    // Deriva uma chave de 256 bits a partir da chave fornecida
    this.encryptionKey = crypto.scryptSync(key, "salt", this.keyLength);
  }

  /**
   * Criptografa um texto usando AES-256-GCM
   * Retorna: iv:authTag:ciphertext (base64)
   */
  encrypt(plaintext: string): string {
    const iv = crypto.randomBytes(this.ivLength);
    const cipher = crypto.createCipheriv(this.algorithm, this.encryptionKey, iv);

    let encrypted = cipher.update(plaintext, "utf8", "base64");
    encrypted += cipher.final("base64");

    const authTag = cipher.getAuthTag();

    // Formato: iv:authTag:ciphertext
    return `${iv.toString("base64")}:${authTag.toString("base64")}:${encrypted}`;
  }

  /**
   * Descriptografa um texto criptografado com AES-256-GCM
   */
  decrypt(encryptedData: string): string {
    const parts = encryptedData.split(":");
    if (parts.length !== 3) {
      throw new Error("Invalid encrypted data format");
    }

    const [ivBase64, authTagBase64, ciphertext] = parts;
    const iv = Buffer.from(ivBase64, "base64");
    const authTag = Buffer.from(authTagBase64, "base64");

    const decipher = crypto.createDecipheriv(this.algorithm, this.encryptionKey, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(ciphertext, "base64", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  }

  /**
   * Gera um hash SHA-256 do email para buscas no banco
   * O hash e deterministico (mesmo input = mesmo output)
   */
  hashEmail(email: string): string {
    const normalizedEmail = email.toLowerCase().trim();
    return crypto
      .createHmac("sha256", this.encryptionKey)
      .update(normalizedEmail)
      .digest("hex");
  }

  /**
   * Gera uma chave de criptografia aleatoria
   * Use isso para gerar ENCRYPTION_KEY no .env
   */
  static generateKey(): string {
    return crypto.randomBytes(32).toString("hex");
  }
}
