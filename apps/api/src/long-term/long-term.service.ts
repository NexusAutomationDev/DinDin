import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type {
  LongTermPlan,
  RetirementSimulation,
  FinancialIndependenceSimulation,
  CompoundInterestProjection,
} from '@dindin/shared';
import { UpsertLongTermPlanDto } from './dto/upsert-plan.dto';
import { CompoundInterestDto } from './dto/compound-interest.dto';

@Injectable()
export class LongTermService {
  private readonly logger = new Logger(LongTermService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getPlan(userId: string): Promise<LongTermPlan> {
    const plan = await this.prisma.longTermPlan.findUnique({ where: { userId } });
    if (!plan) {
      return this.buildDefaultPlan(userId);
    }
    return this.buildPlanResponse(plan);
  }

  async upsertPlan(userId: string, dto: UpsertLongTermPlanDto): Promise<LongTermPlan> {
    const plan = await this.prisma.longTermPlan.upsert({
      where: { userId },
      create: {
        userId,
        currentAge: dto.currentAge,
        retirementAge: dto.retirementAge,
        desiredMonthlyIncome: dto.desiredMonthlyIncome,
        expectedReturnRate: dto.expectedReturnRate ?? 8.0,
        inflationRate: dto.inflationRate ?? 4.0,
      },
      update: {
        currentAge: dto.currentAge,
        retirementAge: dto.retirementAge,
        desiredMonthlyIncome: dto.desiredMonthlyIncome,
        ...(dto.expectedReturnRate !== undefined && { expectedReturnRate: dto.expectedReturnRate }),
        ...(dto.inflationRate !== undefined && { inflationRate: dto.inflationRate }),
      },
    });
    return this.buildPlanResponse(plan);
  }

  async getRetirementSimulation(userId: string): Promise<RetirementSimulation> {
    const planRecord = await this.prisma.longTermPlan.findUnique({ where: { userId } });
    const plan = planRecord ?? (await this.createDefaultPlan(userId));

    const yearsToRetirement = Math.max(0, plan.retirementAge - plan.currentAge);
    const n = yearsToRetirement * 12; // meses

    // Taxa real = descontar inflação
    const nominalRate = plan.expectedReturnRate / 100 / 12; // taxa mensal nominal
    const inflRate = plan.inflationRate / 100 / 12;
    const realRate = (1 + nominalRate) / (1 + inflRate) - 1;

    // Quanto precisa acumular: renda desejada / 4% SWR (regra dos 25x)
    // Usamos taxa real no PMT, então o alvo também fica em termos reais (dinheiro de hoje)
    const requiredPatrimony = Math.round(plan.desiredMonthlyIncome * 12 * 25);

    // Patrimônio atual
    const [investments, goals] = await Promise.all([
      this.prisma.investment.aggregate({
        where: { userId, isActive: true },
        _sum: { currentValue: true },
      }),
      this.prisma.goal.aggregate({ where: { userId }, _sum: { currentAmount: true } }),
    ]);
    const currentPatrimony =
      (investments._sum.currentValue ?? 0) + (goals._sum.currentAmount ?? 0);

    // PMT: quanto precisar poupar por mês (valor futuro alvo)
    let monthlyContributionNeeded = 0;
    if (n > 0 && realRate > 0) {
      const fvCurrent = currentPatrimony * Math.pow(1 + realRate, n);
      const remaining = Math.max(0, requiredPatrimony - fvCurrent);
      monthlyContributionNeeded = Math.round(
        (remaining * realRate) / (Math.pow(1 + realRate, n) - 1),
      );
    }

    // Poupança atual estimada (média 3 meses)
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    const [incAgg, expAgg] = await Promise.all([
      this.prisma.transaction.aggregate({
        where: { userId, type: 'income', date: { gte: threeMonthsAgo } },
        _sum: { amount: true },
      }),
      this.prisma.transaction.aggregate({
        where: { userId, type: 'expense', date: { gte: threeMonthsAgo } },
        _sum: { amount: true },
      }),
    ]);
    const monthlyContributionCurrent = Math.max(
      0,
      Math.round(((incAgg._sum.amount ?? 0) - (expAgg._sum.amount ?? 0)) / 3),
    );

    return {
      yearsToRetirement,
      requiredPatrimony,
      monthlyContributionNeeded,
      currentPatrimony,
      monthlyContributionCurrent,
      isOnTrack: monthlyContributionCurrent >= monthlyContributionNeeded,
      plan: this.buildPlanResponse(plan),
    };
  }

  async getFISimulation(userId: string): Promise<FinancialIndependenceSimulation> {
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const [expAgg, incAgg, investments, goals, planRecord] = await Promise.all([
      this.prisma.transaction.aggregate({
        where: { userId, type: 'expense', date: { gte: threeMonthsAgo } },
        _sum: { amount: true },
      }),
      this.prisma.transaction.aggregate({
        where: { userId, type: 'income', date: { gte: threeMonthsAgo } },
        _sum: { amount: true },
      }),
      this.prisma.investment.aggregate({
        where: { userId, isActive: true },
        _sum: { currentValue: true },
      }),
      this.prisma.goal.aggregate({ where: { userId }, _sum: { currentAmount: true } }),
      this.prisma.longTermPlan.findUnique({ where: { userId } }),
    ]);

    const currentMonthlyExpenses = Math.round((expAgg._sum.amount ?? 0) / 3);
    const requiredPatrimony = currentMonthlyExpenses * 12 * 25; // regra dos 25x
    const currentPatrimony =
      (investments._sum.currentValue ?? 0) + (goals._sum.currentAmount ?? 0);

    const monthlyContributionCurrent = Math.max(
      0,
      Math.round(((incAgg._sum.amount ?? 0) - (expAgg._sum.amount ?? 0)) / 3),
    );

    const annualRate = (planRecord?.expectedReturnRate ?? 8.0) / 100;
    const monthlyRate = annualRate / 12;

    let yearsToFI = 0;
    const isAchieved = currentPatrimony >= requiredPatrimony;

    if (!isAchieved && monthlyContributionCurrent > 0 && monthlyRate > 0) {
      // Calcula anos via iteração (mais robusto que fórmula analítica)
      let patrimony = currentPatrimony;
      let months = 0;
      while (patrimony < requiredPatrimony && months < 600) {
        patrimony = patrimony * (1 + monthlyRate) + monthlyContributionCurrent;
        months++;
      }
      yearsToFI = Math.round((months / 12) * 10) / 10;
    }

    const monthlyContributionNeeded =
      !isAchieved && monthlyRate > 0 && requiredPatrimony > currentPatrimony
        ? Math.round(
            ((requiredPatrimony - currentPatrimony * Math.pow(1 + monthlyRate, 360)) *
              monthlyRate) /
              (Math.pow(1 + monthlyRate, 360) - 1),
          )
        : 0;

    return {
      currentMonthlyExpenses,
      requiredPatrimony,
      currentPatrimony,
      yearsToFI,
      monthlyContributionNeeded: Math.max(0, monthlyContributionNeeded),
      isAchieved,
    };
  }

  calcCompoundInterest(dto: CompoundInterestDto): CompoundInterestProjection {
    const monthlyRate = dto.annualRate / 100 / 12;
    const totalMonths = dto.years * 12;
    const yearlyBreakdown: { year: number; amount: number; contributed: number }[] = [];

    let amount = dto.initialAmount;
    for (let month = 1; month <= totalMonths; month++) {
      amount = amount * (1 + monthlyRate) + dto.monthlyContribution;
      if (month % 12 === 0) {
        const year = month / 12;
        const contributed = dto.initialAmount + dto.monthlyContribution * month;
        yearlyBreakdown.push({ year, amount: Math.round(amount), contributed: Math.round(contributed) });
      }
    }

    const finalAmount = Math.round(amount);
    const totalContributed = dto.initialAmount + dto.monthlyContribution * totalMonths;
    const totalInterest = finalAmount - totalContributed;

    return { finalAmount, totalContributed: Math.round(totalContributed), totalInterest: Math.round(totalInterest), yearlyBreakdown };
  }

  private async createDefaultPlan(userId: string) {
    return this.prisma.longTermPlan.create({
      data: {
        userId,
        currentAge: 30,
        retirementAge: 65,
        desiredMonthlyIncome: 500000, // R$5.000 default
        expectedReturnRate: 8.0,
        inflationRate: 4.0,
      },
    });
  }

  private buildDefaultPlan(_userId: string): LongTermPlan {
    return {
      id: '',
      currentAge: 30,
      retirementAge: 65,
      desiredMonthlyIncome: 500000,
      expectedReturnRate: 8.0,
      inflationRate: 4.0,
    };
  }

  private buildPlanResponse(plan: any): LongTermPlan {
    return {
      id: plan.id,
      currentAge: plan.currentAge,
      retirementAge: plan.retirementAge,
      desiredMonthlyIncome: plan.desiredMonthlyIncome,
      expectedReturnRate: plan.expectedReturnRate,
      inflationRate: plan.inflationRate,
    };
  }
}
