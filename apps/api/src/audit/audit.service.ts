import { Injectable } from "@nestjs/common";
import { PrismaService, Prisma } from "../prisma";

export type AuditAction =
  | "login_success"
  | "login_failed"
  | "logout"
  | "register"
  | "create_transaction"
  | "update_transaction"
  | "delete_transaction"
  | "create_goal"
  | "delete_goal"
  | "delete_account"
  | "account_link"
  | "account_unlink";

interface LogParams {
  userId?: string | null;
  action: AuditAction;
  ip?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(params: LogParams): Promise<void> {
    const { userId, action, ip, userAgent, metadata } = params;

    // Fire and forget - nao bloqueia a requisicao
    this.prisma.auditLog
      .create({
        data: {
          userId,
          action,
          ip,
          userAgent,
          metadata: metadata ? (metadata as Prisma.InputJsonValue) : Prisma.JsonNull,
        },
      })
      .catch((error) => {
        // Log error but don't throw - audit should not break the app
        console.error("[AuditLog] Failed to create log:", error);
      });
  }

  async getByUser(userId: string, limit = 50) {
    return this.prisma.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  async getByAction(action: AuditAction, limit = 100) {
    return this.prisma.auditLog.findMany({
      where: { action },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  async getRecent(limit = 100) {
    return this.prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }
}
