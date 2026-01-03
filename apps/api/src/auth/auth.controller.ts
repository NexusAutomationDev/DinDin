import { Controller, Post, Get, Body, Req } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { Request } from "express";
import { AuthService } from "./auth.service";
import { LoginRateLimitService } from "./login-rate-limit.service";
import { RegisterDto, LoginDto, RefreshTokenDto, FirebaseLoginDto } from "./dto";
import { Public } from "./public.decorator";
import { CurrentUser } from "./current-user.decorator";
import { User } from "../prisma";

@Controller("auth")
export class AuthController {
  constructor(
    private authService: AuthService,
    private loginRateLimit: LoginRateLimitService
  ) {}

  @Public()
  @Post("register")
  @Throttle({ default: { ttl: 60000, limit: 3 } }) // 3 registros por minuto
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Public()
  @Post("login")
  async login(@Body() dto: LoginDto, @Req() req: Request) {
    const ip = req.ip || req.socket.remoteAddress || "unknown";

    // Verifica se excedeu limite de tentativas falhas
    this.loginRateLimit.checkLimit(ip);

    try {
      const result = await this.authService.login(dto);
      // Login sucesso: reseta contador
      this.loginRateLimit.resetAttempts(ip);
      return result;
    } catch (error) {
      // Login falhou: registra tentativa
      this.loginRateLimit.recordFailedAttempt(ip);
      throw error;
    }
  }

  @Public()
  @Post("firebase")
  async firebaseLogin(@Body() dto: FirebaseLoginDto, @Req() req: Request) {
    const ip = req.ip || req.socket.remoteAddress || "unknown";

    // Verifica se excedeu limite de tentativas falhas
    this.loginRateLimit.checkLimit(ip);

    try {
      const result = await this.authService.firebaseLogin(dto);
      // Login sucesso: reseta contador
      this.loginRateLimit.resetAttempts(ip);
      return result;
    } catch (error) {
      // Login falhou: registra tentativa
      this.loginRateLimit.recordFailedAttempt(ip);
      throw error;
    }
  }

  @Public()
  @Post("refresh")
  async refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post("logout")
  async logout(@Body() dto: RefreshTokenDto) {
    return this.authService.logout(dto.refreshToken);
  }

  @Post("logout-all")
  async logoutAll(@CurrentUser() user: User) {
    return this.authService.logoutAll(user.id);
  }

  @Get("me")
  async me(@CurrentUser() user: User) {
    return this.authService.validateUser(user.id);
  }
}
