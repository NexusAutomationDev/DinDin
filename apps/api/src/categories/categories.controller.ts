import { Controller, Get, Post, Body, Query } from "@nestjs/common";
import { CategoriesService } from "./categories.service";
import { CreateCategoryDto } from "./dto";
import { CurrentUser } from "../auth";
import { User } from "../prisma";
import { CategoryType } from "@dindin/shared";

@Controller("categories")
export class CategoriesController {
  constructor(private categoriesService: CategoriesService) {}

  @Get()
  async findAll(
    @CurrentUser() user: User,
    @Query("type") type?: CategoryType
  ) {
    return this.categoriesService.findAll(user.id, type);
  }

  @Post()
  async create(@CurrentUser() user: User, @Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(user.id, dto);
  }
}
