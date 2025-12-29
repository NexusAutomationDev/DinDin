import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
} from "@nestjs/common";
import { RecurringTransactionsService } from "./recurring-transactions.service";
import {
  CreateRecurringTransactionDto,
  UpdateRecurringTransactionDto,
} from "./dto";
import { CurrentUser } from "../auth/current-user.decorator";
import { User } from "../prisma";

@Controller("recurring-transactions")
export class RecurringTransactionsController {
  constructor(private service: RecurringTransactionsService) {}

  @Get()
  async findAll(@CurrentUser() user: User) {
    return this.service.findAll(user.id);
  }

  @Get(":id")
  async findById(@CurrentUser() user: User, @Param("id") id: string) {
    return this.service.findById(user.id, id);
  }

  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() dto: CreateRecurringTransactionDto
  ) {
    return this.service.create(user.id, dto);
  }

  @Put(":id")
  async update(
    @CurrentUser() user: User,
    @Param("id") id: string,
    @Body() dto: UpdateRecurringTransactionDto
  ) {
    return this.service.update(user.id, id, dto);
  }

  @Patch(":id/pause")
  async pause(@CurrentUser() user: User, @Param("id") id: string) {
    return this.service.pause(user.id, id);
  }

  @Patch(":id/resume")
  async resume(@CurrentUser() user: User, @Param("id") id: string) {
    return this.service.resume(user.id, id);
  }

  @Delete(":id")
  async delete(@CurrentUser() user: User, @Param("id") id: string) {
    return this.service.delete(user.id, id);
  }
}
