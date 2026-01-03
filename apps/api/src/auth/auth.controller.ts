import { Controller, Post, Get, Body, Req, Headers } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { Request } from "express";
import { AuthService } from "./auth.service";
import { LoginRateLimitService } from "./login-rate-limit.service";
import { AuditService } from "../audit";
import { RegisterDto, LoginDto, RefreshTokenDto, FirebaseLoginDto } from "./dto";
import { Public } from "./public.decorator";
import { CurrentUser } from "./current-user.decorator";
import { User } from "../prisma";

@Controller("auth")
export class AuthController {
  constructor(
    private authService: AuthService,
    private loginRateLimit: LoginRateLimitService,
    private auditService: AuditService
  ) {}

  @Public()
  @Post("register")
  @Throttle({ default: { ttl: 60000, limit: 3 } }) // 3 registros por minuto
  async register(
    @Body() dto: RegisterDto,
    @Req() req: Request,
    @Headers("user-agent") userAgent?: string
  ) {
    const ip = req.ip || req.socket.remoteAddress || undefined;
    const result = await this.authService.register(dto);

    this.auditService.log({
      userId: result.user.id,
      action: "register",
      ip,
      userAgent,
      metadata: { provider: "email" },
    });

    return result;
  }

  @Public()
  @Post("login")
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Headers("user-agent") userAgent?: string
  ) {
    const ip = req.ip || req.socket.remoteAddress || "unknown";

    // Verifica se excedeu limite de tentativas falhas
    this.loginRateLimit.checkLimit(ip);

    try {
      const result = await this.authService.login(dto);
      // Login sucesso: reseta contador
      this.loginRateLimit.resetAttempts(ip);

      this.auditService.log({
        userId: result.user.id,
        action: "login_success",
        ip,
        userAgent,
        metadata: { provider: "email" },
      });

      return result;
    } catch (error) {
      // Login falhou: registra tentativa
      this.loginRateLimit.recordFailedAttempt(ip);

      this.auditService.log({
        userId: null,
        action: "login_failed",
        ip,
        userAgent,
        metadata: { email: dto.email, provider: "email" },
      });

      throw error;
    }
  }

  @Public()
  @Post("firebase")
  async firebaseLogin(
    @Body() dto: FirebaseLoginDto,
    @Req() req: Request,
    @Headers("user-agent") userAgent?: string
  ) {
    const ip = req.ip || req.socket.remoteAddress || "unknown";

    // Verifica se excedeu limite de tentativas falhas
    this.loginRateLimit.checkLimit(ip);

    try {
      const result = await this.authService.firebaseLogin(dto);
      // Login sucesso: reseta contador
      this.loginRateLimit.resetAttempts(ip);

      this.auditService.log({
        userId: result.user.id,
        action: "login_success",
        ip,
        userAgent,
        metadata: { provider: "firebase" },
      });

      return result;
    } catch (error) {
      // Login falhou: registra tentativa
      this.loginRateLimit.recordFailedAttempt(ip);

      this.auditService.log({
        userId: null,
        action: "login_failed",
        ip,
        userAgent,
        metadata: { provider: "firebase" },
      });

      throw error;
    }
  }

  @Public()
  @Post("refresh")
  async refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post("logout")
  async logout(
    @Body() dto: RefreshTokenDto,
    @CurrentUser() user: User,
    @Req() req: Request,
    @Headers("user-agent") userAgent?: string
  ) {
    const ip = req.ip || req.socket.remoteAddress || undefined;

    this.auditService.log({
      userId: user.id,
      action: "logout",
      ip,
      userAgent,
    });

    return this.authService.logout(dto.refreshToken);
  }

  @Post("logout-all")
  async logoutAll(
    @CurrentUser() user: User,
    @Req() req: Request,
    @Headers("user-agent") userAgent?: string
  ) {
    const ip = req.ip || req.socket.remoteAddress || undefined;

    this.auditService.log({
      userId: user.id,
      action: "logout",
      ip,
      userAgent,
      metadata: { type: "logout_all" },
    });

    return this.authService.logoutAll(user.id);
  }

  @Get("me")
  async me(@CurrentUser() user: User) {
    return this.authService.validateUser(user.id);
  }
}
