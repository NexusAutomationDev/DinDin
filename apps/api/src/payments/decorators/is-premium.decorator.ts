import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  SetMetadata,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PrismaService } from "../../prisma";

export const PREMIUM_KEY = "requiresPremium";

/** Marca um endpoint como exclusivo para usuários com assinatura ativa */
export const RequiresPremium = () => SetMetadata(PREMIUM_KEY, true);

/**
 * Guard que verifica se o usuário tem assinatura premium ativa.
 *
 * Uso:
 *   @UseGuards(PremiumGuard)
 *   @RequiresPremium()
 *   @Get('recurso-exclusivo')
 *   getRecursoExclusivo() { ... }
 *
 * Ainda não está registrado globalmente — ativar conforme necessário.
 */
@Injectable()
export class PremiumGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiresPremium = this.reflector.getAllAndOverride<boolean>(
      PREMIUM_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiresPremium) return true;

    const request = context.switchToHttp().getRequest();
    const userId: string = request.user?.id;

    if (!userId) {
      throw new ForbiddenException("Acesso restrito a assinantes premium");
    }

    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
      select: { status: true },
    });

    if (subscription?.status !== "authorized") {
      throw new ForbiddenException("Acesso restrito a assinantes premium");
    }

    return true;
  }
}
