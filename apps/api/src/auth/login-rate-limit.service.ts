import { Injectable, HttpException, HttpStatus } from "@nestjs/common";

interface AttemptRecord {
  count: number;
  firstAttempt: number;
}

@Injectable()
export class LoginRateLimitService {
  private attempts = new Map<string, AttemptRecord>();
  private readonly maxAttempts = 5;
  private readonly windowMs = 60 * 1000; // 1 minuto

  /**
   * Verifica se o IP excedeu o limite de tentativas falhas
   * Lança 429 se excedeu
   */
  checkLimit(ip: string): void {
    this.cleanExpired();

    const record = this.attempts.get(ip);
    if (!record) return;

    // Verifica se ainda está na janela de tempo
    const now = Date.now();
    if (now - record.firstAttempt > this.windowMs) {
      this.attempts.delete(ip);
      return;
    }

    if (record.count >= this.maxAttempts) {
      const remainingSeconds = Math.ceil(
        (this.windowMs - (now - record.firstAttempt)) / 1000
      );
      throw new HttpException(
        `Muitas tentativas falhas. Aguarde ${remainingSeconds} segundos.`,
        HttpStatus.TOO_MANY_REQUESTS
      );
    }
  }

  /**
   * Registra uma tentativa de login falha
   */
  recordFailedAttempt(ip: string): void {
    const now = Date.now();
    const record = this.attempts.get(ip);

    if (!record || now - record.firstAttempt > this.windowMs) {
      // Nova janela de tempo
      this.attempts.set(ip, { count: 1, firstAttempt: now });
    } else {
      // Incrementa contador na janela atual
      record.count++;
    }
  }

  /**
   * Reseta o contador quando login é bem-sucedido
   */
  resetAttempts(ip: string): void {
    this.attempts.delete(ip);
  }

  /**
   * Limpa registros expirados (chamado periodicamente)
   */
  private cleanExpired(): void {
    const now = Date.now();
    for (const [ip, record] of this.attempts) {
      if (now - record.firstAttempt > this.windowMs) {
        this.attempts.delete(ip);
      }
    }
  }
}
