import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from "@nestjs/common";
import { TransactionsService } from "./transactions.service";
import {
  CreateTransactionDto,
  UpdateTransactionDto,
  QueryTransactionsDto,
} from "./dto";
import { CurrentUser } from "../auth";
import { User } from "../prisma";

@Controller("transactions")
export class TransactionsController {
  constructor(private transactionsService: TransactionsService) {}

  @Get()
  async findAll(@CurrentUser() user: User, @Query() query: QueryTransactionsDto) {
    return this.transactionsService.findAll(user.id, query);
  }

  @Get(":id")
  async findById(@CurrentUser() user: User, @Param("id") id: string) {
    return this.transactionsService.findById(user.id, id);
  }

  @Post()
  async create(@CurrentUser() user: User, @Body() dto: CreateTransactionDto) {
    return this.transactionsService.create(user.id, dto);
  }

  @Put(":id")
  async update(
    @CurrentUser() user: User,
    @Param("id") id: string,
    @Body() dto: UpdateTransactionDto
  ) {
    return this.transactionsService.update(user.id, id, dto);
  }

  @Delete(":id")
  async delete(@CurrentUser() user: User, @Param("id") id: string) {
    return this.transactionsService.delete(user.id, id);
  }
}
