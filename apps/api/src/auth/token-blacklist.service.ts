import { Injectable } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import * as crypto from "crypto";
import { PrismaService } from "../prisma";

@Injectable()
export class TokenBlacklistService {
  constructor(private prisma: PrismaService) {}

  /**
   * Gera hash do token para armazenar na blacklist
   * Nao armazenamos o token completo por seguranca
   */
  private hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }

  /**
   * Adiciona um token a blacklist
   * @param token JWT token
   * @param expiresAt Quando o token expira
   */
  async blacklist(token: string, expiresAt: Date): Promise<void> {
    const tokenHash = this.hashToken(token);

    await this.prisma.tokenBlacklist.upsert({
      where: { token: tokenHash },
      create: { token: tokenHash, expiresAt },
      update: { expiresAt },
    });
  }

  /**
   * Verifica se um token esta na blacklist
   */
  async isBlacklisted(token: string): Promise<boolean> {
    const tokenHash = this.hashToken(token);

    const entry = await this.prisma.tokenBlacklist.findUnique({
      where: { token: tokenHash },
    });

    return !!entry;
  }

  /**
   * Remove tokens expirados da blacklist (roda a cada hora)
   */
  @Cron(CronExpression.EVERY_HOUR)
  async cleanupExpiredTokens(): Promise<void> {
    const result = await this.prisma.tokenBlacklist.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });

    if (result.count > 0) {
      console.log(`[TokenBlacklist] Cleaned up ${result.count} expired tokens`);
    }
  }

  /**
   * Remove audit logs antigos (> 90 dias) - roda diariamente
   */
  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async cleanupOldAuditLogs(): Promise<void> {
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const result = await this.prisma.auditLog.deleteMany({
      where: { createdAt: { lt: ninetyDaysAgo } },
    });

    if (result.count > 0) {
      console.log(`[AuditLog] Cleaned up ${result.count} old logs (> 90 days)`);
    }
  }

  /**
   * Remove refresh tokens expirados - roda diariamente
   */
  @Cron(CronExpression.EVERY_DAY_AT_4AM)
  async cleanupExpiredRefreshTokens(): Promise<void> {
    const result = await this.prisma.refreshToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });

    if (result.count > 0) {
      console.log(`[RefreshToken] Cleaned up ${result.count} expired tokens`);
    }
  }
}
