import { Module } from "@nestjs/common";
import { GoalsController } from "./goals.controller";
import { GoalsService } from "./goals.service";
import { BadgesModule } from "../badges";
import { NotificationsModule } from "../notifications/notifications.module";

@Module({
  imports: [BadgesModule, NotificationsModule],
  controllers: [GoalsController],
  providers: [GoalsService],
  exports: [GoalsService],
})
export class GoalsModule {}
