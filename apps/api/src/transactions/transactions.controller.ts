import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
  Headers,
} from "@nestjs/common";
import { Request } from "express";
import { TransactionsService } from "./transactions.service";
import { AuditService } from "../audit";
import {
  CreateTransactionDto,
  UpdateTransactionDto,
  QueryTransactionsDto,
} from "./dto";
import { CurrentUser } from "../auth";
import { User } from "../prisma";

@Controller("transactions")
export class TransactionsController {
  constructor(
    private transactionsService: TransactionsService,
    private auditService: AuditService
  ) {}

  @Get()
  async findAll(@CurrentUser() user: User, @Query() query: QueryTransactionsDto) {
    return this.transactionsService.findAll(user.id, query);
  }

  @Get(":id")
  async findById(@CurrentUser() user: User, @Param("id") id: string) {
    return this.transactionsService.findById(user.id, id);
  }

  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() dto: CreateTransactionDto,
    @Req() req: Request,
    @Headers("user-agent") userAgent?: string
  ) {
    const ip = req.ip || req.socket.remoteAddress || undefined;
    const result = await this.transactionsService.create(user.id, dto);

    this.auditService.log({
      userId: user.id,
      action: "create_transaction",
      ip,
      userAgent,
      metadata: { transactionId: result.id, amount: dto.amount, type: dto.type },
    });

    return result;
  }

  @Put(":id")
  async update(
    @CurrentUser() user: User,
    @Param("id") id: string,
    @Body() dto: UpdateTransactionDto,
    @Req() req: Request,
    @Headers("user-agent") userAgent?: string
  ) {
    const ip = req.ip || req.socket.remoteAddress || undefined;
    const result = await this.transactionsService.update(user.id, id, dto);

    this.auditService.log({
      userId: user.id,
      action: "update_transaction",
      ip,
      userAgent,
      metadata: { transactionId: id },
    });

    return result;
  }

  @Delete(":id")
  async delete(
    @CurrentUser() user: User,
    @Param("id") id: string,
    @Req() req: Request,
    @Headers("user-agent") userAgent?: string
  ) {
    const ip = req.ip || req.socket.remoteAddress || undefined;

    this.auditService.log({
      userId: user.id,
      action: "delete_transaction",
      ip,
      userAgent,
      metadata: { transactionId: id },
    });

    return this.transactionsService.delete(user.id, id);
  }
}
