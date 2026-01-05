import { Global, Module } from "@nestjs/common";
import { AuditService } from "./audit.service";

@Global() // Disponivel em toda a aplicacao
@Module({
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
