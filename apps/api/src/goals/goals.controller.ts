import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
} from "@nestjs/common";
import { GoalsService } from "./goals.service";
import { CreateGoalDto, UpdateGoalDto } from "./dto";
import { CurrentUser } from "../auth";
import { User } from "../prisma";

@Controller("goals")
export class GoalsController {
  constructor(private goalsService: GoalsService) {}

  @Get()
  async findAll(@CurrentUser() user: User) {
    return this.goalsService.findAll(user.id);
  }

  @Get(":id")
  async findById(@CurrentUser() user: User, @Param("id") id: string) {
    return this.goalsService.findById(user.id, id);
  }

  @Post()
  async create(@CurrentUser() user: User, @Body() dto: CreateGoalDto) {
    return this.goalsService.create(user.id, dto);
  }

  @Patch(":id")
  async update(
    @CurrentUser() user: User,
    @Param("id") id: string,
    @Body() dto: UpdateGoalDto
  ) {
    return this.goalsService.update(user.id, id, dto);
  }

  @Delete(":id")
  async delete(@CurrentUser() user: User, @Param("id") id: string) {
    return this.goalsService.delete(user.id, id);
  }
}
