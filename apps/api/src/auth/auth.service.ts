import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from "bcrypt";
import * as crypto from "crypto";
import { PrismaService } from "../prisma";
import { RegisterDto, LoginDto } from "./dto";

@Injectable()
export class AuthService {
  private readonly refreshTokenExpiryDays = 7;

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService
  ) {}

  async register(dto: RegisterDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException("Email ja cadastrado");
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashedPassword,
        name: dto.name,
      },
    });

    // Gera tokens
    const tokens = await this.generateTokens(user.id);

    return {
      user: this.buildUserResponse(user),
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException("Credenciais invalidas");
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException("Credenciais invalidas");
    }

    // Gera tokens
    const tokens = await this.generateTokens(user.id);

    return {
      user: this.buildUserResponse(user),
      ...tokens,
    };
  }

  async refresh(refreshToken: string) {
    // Busca o refresh token no banco
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!storedToken) {
      throw new UnauthorizedException("Refresh token invalido");
    }

    // Verifica se expirou
    if (new Date() > storedToken.expiresAt) {
      // Remove token expirado
      await this.prisma.refreshToken.delete({
        where: { id: storedToken.id },
      });
      throw new UnauthorizedException("Refresh token expirado");
    }

    // Remove o token antigo (rotation)
    await this.prisma.refreshToken.delete({
      where: { id: storedToken.id },
    });

    // Gera novos tokens
    const tokens = await this.generateTokens(storedToken.userId);

    return {
      user: this.buildUserResponse(storedToken.user),
      ...tokens,
    };
  }

  async logout(refreshToken: string) {
    // Remove o refresh token do banco
    await this.prisma.refreshToken.deleteMany({
      where: { token: refreshToken },
    });

    return { success: true };
  }

  async logoutAll(userId: string) {
    // Remove todos os refresh tokens do usuário
    await this.prisma.refreshToken.deleteMany({
      where: { userId },
    });

    return { success: true };
  }

  async validateUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException("Usuario nao encontrado");
    }

    return this.buildUserResponse(user);
  }

  private async generateTokens(userId: string) {
    // Access token (curta duração - 15 minutos)
    const accessToken = this.jwtService.sign(
      { sub: userId },
      { expiresIn: "15m" }
    );

    // Refresh token (longa duração - 7 dias)
    const refreshToken = crypto.randomBytes(64).toString("hex");
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + this.refreshTokenExpiryDays);

    // Salva refresh token no banco
    await this.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: 900, // 15 minutos em segundos
    };
  }

  private buildUserResponse(user: {
    id: string;
    email: string;
    name: string;
    avatarEmoji: string;
    streak: number;
    lastActiveDate: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarEmoji: user.avatarEmoji,
      streak: user.streak,
      lastActiveDate: user.lastActiveDate?.toISOString().split("T")[0],
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
