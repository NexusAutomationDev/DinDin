import {
  Injectable,
  OnModuleInit,
  Logger,
  ServiceUnavailableException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as admin from "firebase-admin";

@Injectable()
export class FirebaseService implements OnModuleInit {
  private app: admin.app.App | null = null;
  private readonly logger = new Logger(FirebaseService.name);

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    const projectId = this.configService.get<string>("FIREBASE_PROJECT_ID");
    const clientEmail = this.configService.get<string>("FIREBASE_CLIENT_EMAIL");
    const privateKey = this.configService
      .get<string>("FIREBASE_PRIVATE_KEY")
      ?.replace(/\\n/g, "\n");

    // Log das envs configuradas
    this.logger.log(`FIREBASE_PROJECT_ID: ${projectId ? "✓" : "✗"}`);
    this.logger.log(`FIREBASE_CLIENT_EMAIL: ${clientEmail ? "✓" : "✗"}`);
    this.logger.log(`FIREBASE_PRIVATE_KEY: ${privateKey ? "✓" : "✗"}`);

    // Se não tiver credenciais, Firebase fica desabilitado
    if (!projectId || !clientEmail || !privateKey) {
      this.logger.warn(
        "Firebase credentials not configured. Google/Apple login disabled."
      );
      return;
    }

    if (admin.apps.length === 0) {
      this.app = admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
      this.logger.log("Firebase initialized successfully");
    } else {
      this.app = admin.apps[0]!;
    }
  }

  isConfigured(): boolean {
    return this.app !== null;
  }

  async verifyIdToken(idToken: string): Promise<admin.auth.DecodedIdToken> {
    if (!this.app) {
      this.logger.error("Firebase app not initialized");
      throw new ServiceUnavailableException(
        "Firebase authentication is not configured"
      );
    }

    try {
      this.logger.log("Verificando ID token do Firebase...");
      const decodedToken = await this.app.auth().verifyIdToken(idToken);
      this.logger.log(`Token verificado com sucesso para usuário: ${decodedToken.email || decodedToken.uid}`);
      return decodedToken;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : undefined;
      this.logger.error(`Erro ao verificar ID token: ${errorMessage}`, errorStack);
      throw error;
    }
  }

  async getUser(uid: string): Promise<admin.auth.UserRecord> {
    if (!this.app) {
      throw new ServiceUnavailableException(
        "Firebase authentication is not configured"
      );
    }
    return this.app.auth().getUser(uid);
  }

  async sendPushNotification(
    token: string,
    title: string,
    body: string,
    data?: Record<string, string>
  ): Promise<string | null> {
    if (!this.app) {
      this.logger.warn("Firebase not configured, skipping push notification");
      return null;
    }

    try {
      const messageId = await this.app.messaging().send({
        token,
        notification: { title, body },
        data,
        webpush: {
          fcmOptions: { link: "/dashboard" },
        },
      });
      return messageId;
    } catch (error) {
      this.logger.error(`Failed to send push notification: ${error}`);
      return null;
    }
  }

  async sendPushToMultiple(
    tokens: string[],
    title: string,
    body: string,
    data?: Record<string, string>
  ): Promise<admin.messaging.BatchResponse | null> {
    if (!this.app || tokens.length === 0) {
      return null;
    }

    try {
      const response = await this.app.messaging().sendEachForMulticast({
        tokens,
        notification: { title, body },
        data,
        webpush: {
          fcmOptions: { link: "/dashboard" },
        },
      });
      return response;
    } catch (error) {
      this.logger.error(`Failed to send multicast notification: ${error}`);
      return null;
    }
  }
}
