
import { Module } from "@nestjs/common";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { ClaimsModule } from './claims/claims.module.js';


@Module({
  imports: [ClaimsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
