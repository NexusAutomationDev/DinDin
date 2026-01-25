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
import { ScheduledTransactionsService } from "./scheduled-transactions.service";
import {
  CreateScheduledTransactionDto,
  UpdateScheduledTransactionDto,
} from "./dto";
import { CurrentUser } from "../auth/current-user.decorator";
import { User } from "../prisma";

@Controller("scheduled-transactions")
export class ScheduledTransactionsController {
  constructor(private service: ScheduledTransactionsService) {}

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
    @Body() dto: CreateScheduledTransactionDto
  ) {
    return this.service.create(user.id, dto);
  }

  @Put(":id")
  async update(
    @CurrentUser() user: User,
    @Param("id") id: string,
    @Body() dto: UpdateScheduledTransactionDto
  ) {
    return this.service.update(user.id, id, dto);
  }

  @Patch(":id/cancel")
  async cancel(@CurrentUser() user: User, @Param("id") id: string) {
    return this.service.cancel(user.id, id);
  }

  @Delete(":id")
  async delete(@CurrentUser() user: User, @Param("id") id: string) {
    return this.service.delete(user.id, id);
  }
}
