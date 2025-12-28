import { Injectable } from "@nestjs/common";
import { PrismaService, CategoryType } from "../prisma";
import { CreateCategoryDto } from "./dto";
import { CategoryType as SharedCategoryType } from "@dindin/shared";

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string, type?: SharedCategoryType) {
    const whereConditions: object[] = [{ isDefault: true }, { userId }];

    const categories = await this.prisma.category.findMany({
      where: {
        OR: whereConditions,
        ...(type ? { type: type as CategoryType } : {}),
      },
      orderBy: { name: "asc" },
    });

    return categories.map(this.buildCategoryResponse);
  }

  async create(userId: string, dto: CreateCategoryDto) {
    const category = await this.prisma.category.create({
      data: {
        ...dto,
        type: dto.type as CategoryType,
        userId,
        isDefault: false,
      },
    });

    return this.buildCategoryResponse(category);
  }

  async findById(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) return null;

    return this.buildCategoryResponse(category);
  }

  private buildCategoryResponse(category: {
    id: string;
    name: string;
    emoji: string;
    color: string;
    type: CategoryType;
  }) {
    return {
      id: category.id,
      name: category.name,
      emoji: category.emoji,
      color: category.color,
      type: category.type as SharedCategoryType,
    };
  }
}
