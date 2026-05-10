import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { ScheduleModule } from "@nestjs/schedule";
import { PrismaModule } from "./prisma";
import { CryptoModule } from "./crypto";
import { FirebaseModule } from "./firebase";
import { AuthModule, JwtAuthGuard } from "./auth";
import { UsersModule } from "./users";
import { CategoriesModule } from "./categories";
import { TransactionsModule } from "./transactions";
import { SummaryModule } from "./summary";
import { GoalsModule } from "./goals";
import { RecurringTransactionsModule } from "./recurring-transactions";
import { ScheduledTransactionsModule } from "./scheduled-transactions";
import { NotificationsModule } from "./notifications";
import { BadgesModule } from "./badges";
import { AuditModule } from "./audit";
import { BudgetsModule } from "./budgets";
import { DebtsModule } from "./debts";
import { AiModule } from "./ai";
import { EmergencyFundModule } from "./emergency-fund/emergency-fund.module";
import { InvestmentsModule } from "./investments/investments.module";
import { FinancialHealthModule } from "./financial-health/financial-health.module";
import { LongTermModule } from "./long-term/long-term.module";
import { IncomeSourcesModule } from "./income-sources/income-sources.module";
import { PaymentsModule } from "./payments/payments.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ["../../.env", ".env"],
    }),
    // Rate limiting: 100 requests por minuto por IP
    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: "short",
          ttl: 1000,    // 1 segundo
          limit: 10,    // max 10 req/seg
        },
        {
          name: "medium",
          ttl: 60000,   // 1 minuto
          limit: 100,   // max 100 req/min
        },
        {
          name: "long",
          ttl: 3600000, // 1 hora
          limit: 1000,  // max 1000 req/hora
        },
      ],
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    CryptoModule,
    FirebaseModule,
    AuthModule,
    UsersModule,
    CategoriesModule,
    TransactionsModule,
    SummaryModule,
    GoalsModule,
    RecurringTransactionsModule,
    ScheduledTransactionsModule,
    NotificationsModule,
    BadgesModule,
    AuditModule,
    BudgetsModule,
    DebtsModule,
    AiModule,
    EmergencyFundModule,
    InvestmentsModule,
    FinancialHealthModule,
    LongTermModule,
    IncomeSourcesModule,
    PaymentsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
