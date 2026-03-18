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
import { FirebaseService } from "../firebase";
import { CryptoService } from "../crypto";
import { RegisterDto, LoginDto, FirebaseLoginDto } from "./dto";

@Injectable()
export class AuthService {
  private readonly refreshTokenExpiryDays = 7;

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private firebaseService: FirebaseService,
    private cryptoService: CryptoService
  ) {}

  async register(dto: RegisterDto) {
    const emailHash = this.cryptoService.hashEmail(dto.email);

    const existingUser = await this.prisma.user.findUnique({
      where: { emailHash },
    });

    if (existingUser) {
      throw new ConflictException("Email ja cadastrado");
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const emailEncrypted = this.cryptoService.encrypt(dto.email);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        emailHash,
        emailEncrypted,
        password: hashedPassword,
        name: dto.name,
        registrationProvider: "email",
      },
    });

    const tokens = await this.generateTokens(user.id);

    return {
      user: this.buildUserResponse(user),
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const emailHash = this.cryptoService.hashEmail(dto.email);

    // Tenta buscar pelo hash primeiro (novos usuarios)
    let user = await this.prisma.user.findUnique({
      where: { emailHash },
    });

    // Fallback: busca pelo email antigo (usuarios nao migrados)
    if (!user) {
      user = await this.prisma.user.findFirst({
        where: { email: dto.email },
      });
    }

    if (!user || !user.password) {
      throw new UnauthorizedException("Credenciais invalidas");
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException("Credenciais invalidas");
    }

    // Atualiza lastLoginAt
    user = await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const tokens = await this.generateTokens(user.id);

    return {
      user: this.buildUserResponse(user),
      ...tokens,
    };
  }

  async firebaseLogin(dto: FirebaseLoginDto) {
    console.log("[AuthService] Iniciando firebaseLogin...");

    // Verifica token do Firebase
    try {
      console.log("[AuthService] Verificando token do Firebase...");
      const decodedToken = await this.firebaseService.verifyIdToken(dto.idToken);
      console.log("[AuthService] Token verificado com sucesso:", {
        uid: decodedToken.uid,
        email: decodedToken.email,
        provider: decodedToken.firebase?.sign_in_provider,
      });

      const provider = decodedToken.firebase.sign_in_provider;
      const providerAccountId = decodedToken.uid;
      const email = decodedToken.email;
      const name = decodedToken.name || email?.split("@")[0] || "Usuario";
      const avatarUrl = decodedToken.picture;

      if (!email) {
        console.error("[AuthService] Email não encontrado no token");
        throw new UnauthorizedException("Email nao encontrado no token");
      }

      console.log("[AuthService] Processando login para:", { email, provider });
    } catch (error) {
      console.error("[AuthService] Erro ao verificar token do Firebase:", error);
      throw error;
    }

    const emailHash = this.cryptoService.hashEmail(email);
    const emailEncrypted = this.cryptoService.encrypt(email);

    // Busca conta OAuth existente
    let account = await this.prisma.account.findUnique({
      where: {
        provider_providerAccountId: {
          provider,
          providerAccountId,
        },
      },
      include: { user: true },
    });

    let user;

    if (account) {
      // Usuario ja existe
      user = account.user;

      // Atualiza avatar se mudou
      if (avatarUrl && avatarUrl !== user.avatarUrl) {
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: { avatarUrl },
        });
      }
    } else {
      // Verifica se existe usuario com mesmo email (hash ou antigo)
      let existingUser = await this.prisma.user.findUnique({
        where: { emailHash },
      });

      // Fallback: busca pelo email antigo
      if (!existingUser) {
        existingUser = await this.prisma.user.findFirst({
          where: { email },
        });
      }

      if (existingUser) {
        // Vincula conta OAuth ao usuario existente
        await this.prisma.account.create({
          data: {
            userId: existingUser.id,
            provider,
            providerAccountId,
          },
        });
        user = existingUser;

        // Atualiza avatar se nao tinha
        if (avatarUrl && !user.avatarUrl) {
          user = await this.prisma.user.update({
            where: { id: user.id },
            data: { avatarUrl },
          });
        }
      } else {
        // Cria novo usuario com conta OAuth
        // Mapeia provider do Firebase para nosso formato
        const registrationProvider = provider.includes("google")
          ? "google"
          : provider.includes("apple")
          ? "apple"
          : provider;

        user = await this.prisma.user.create({
          data: {
            email,
            emailHash,
            emailEncrypted,
            name,
            avatarUrl,
            registrationProvider,
            accounts: {
              create: {
                provider,
                providerAccountId,
              },
            },
          },
        });
      }
    }

    // Atualiza lastLoginAt
    user = await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const tokens = await this.generateTokens(user.id);

    return {
      user: this.buildUserResponse(user),
      ...tokens,
    };
  }

  async refresh(refreshToken: string) {
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!storedToken) {
      throw new UnauthorizedException("Refresh token invalido");
    }

    if (new Date() > storedToken.expiresAt) {
      await this.prisma.refreshToken.deleteMany({
        where: { id: storedToken.id },
      });
      throw new UnauthorizedException("Refresh token expirado");
    }

    await this.prisma.refreshToken.deleteMany({
      where: { id: storedToken.id },
    });

    const tokens = await this.generateTokens(storedToken.userId);

    return {
      user: this.buildUserResponse(storedToken.user),
      ...tokens,
    };
  }

  async logout(refreshToken: string) {
    await this.prisma.refreshToken.deleteMany({
      where: { token: refreshToken },
    });

    return { success: true };
  }

  async logoutAll(userId: string) {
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

  async listAccounts(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        accounts: {
          select: {
            id: true,
            provider: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException("Usuario nao encontrado");
    }

    return {
      hasPassword: !!user.password,
      accounts: user.accounts.map((acc) => ({
        id: acc.id,
        provider: acc.provider,
        createdAt: acc.createdAt,
      })),
    };
  }

  async linkAccount(userId: string, dto: FirebaseLoginDto) {
    // Verifica token do Firebase
    const decodedToken = await this.firebaseService.verifyIdToken(dto.idToken);

    const provider = decodedToken.firebase.sign_in_provider;
    const providerAccountId = decodedToken.uid;
    const avatarUrl = decodedToken.picture;

    // Verifica se a conta OAuth já está vinculada a outro usuário
    const existingAccount = await this.prisma.account.findUnique({
      where: {
        provider_providerAccountId: {
          provider,
          providerAccountId,
        },
      },
    });

    if (existingAccount) {
      if (existingAccount.userId === userId) {
        throw new ConflictException("Essa conta ja esta vinculada ao seu usuario");
      } else {
        throw new ConflictException(
          "Essa conta ja esta vinculada a outro usuario"
        );
      }
    }

    // Cria a vinculação
    await this.prisma.account.create({
      data: {
        userId,
        provider,
        providerAccountId,
      },
    });

    // Atualiza avatar se não tiver
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (avatarUrl && !user?.avatarUrl) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { avatarUrl },
      });
    }

    return { success: true };
  }

  async unlinkAccount(userId: string, provider: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { accounts: true },
    });

    if (!user) {
      throw new UnauthorizedException("Usuario nao encontrado");
    }

    // Nao permite desvincular se for o unico metodo de login
    const hasPassword = !!user.password;
    const accountsCount = user.accounts.length;

    if (!hasPassword && accountsCount <= 1) {
      throw new ConflictException(
        "Nao e possivel desvincular o unico metodo de login. Configure uma senha primeiro."
      );
    }

    // Busca a conta especifica
    const account = user.accounts.find((acc) => acc.provider === provider);

    if (!account) {
      throw new ConflictException("Conta nao vinculada");
    }

    // Remove a conta
    await this.prisma.account.delete({
      where: { id: account.id },
    });

    return { success: true };
  }

  private async generateTokens(userId: string) {
    const accessToken = this.jwtService.sign(
      { sub: userId },
      { expiresIn: "15m" }
    );

    const refreshToken = crypto.randomBytes(64).toString("hex");
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + this.refreshTokenExpiryDays);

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
      expiresIn: 900,
    };
  }

  private buildUserResponse(user: {
    id: string;
    email?: string | null;
    emailEncrypted?: string | null;
    name: string;
    avatarUrl: string | null;
    streak: number;
    lastActiveDate: Date | null;
    lastLoginAt?: Date | null;
    hasCompletedOnboarding: boolean;
    createdAt: Date;
    updatedAt: Date;
  }) {
    // Descriptografa o email (ou usa o campo antigo durante migracao)
    let email: string;
    if (user.emailEncrypted) {
      email = this.cryptoService.decrypt(user.emailEncrypted);
    } else if (user.email) {
      email = user.email;
    } else {
      email = "";
    }

    return {
      id: user.id,
      email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      streak: user.streak,
      lastActiveDate: user.lastActiveDate?.toISOString().split("T")[0],
      lastLoginAt: user.lastLoginAt,
      hasCompletedOnboarding: user.hasCompletedOnboarding,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
