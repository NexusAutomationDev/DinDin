import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { ConfigService } from "@nestjs/config";
import { Request } from "express";
import { PrismaService } from "../prisma";
import { TokenBlacklistService } from "./token-blacklist.service";

interface JwtPayload {
  sub: string;
  iat: number;
  exp: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private prisma: PrismaService,
    private tokenBlacklist: TokenBlacklistService,
    configService: ConfigService
  ) {
    const secret = configService.get<string>("JWT_SECRET");
    if (!secret) {
      throw new Error("JWT_SECRET is not defined");
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
      passReqToCallback: true, // Passa o request para o validate
    });
  }

  async validate(req: Request, payload: JwtPayload) {
    // Extrai o token do header
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace("Bearer ", "");

    // Verifica se o token esta na blacklist
    if (token && (await this.tokenBlacklist.isBlacklisted(token))) {
      throw new UnauthorizedException("Token invalidado");
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException();
    }

    return user;
  }
}
