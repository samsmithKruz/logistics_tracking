import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiTags } from '@nestjs/swagger';

@Controller()
@ApiTags('Monitor')
export class AppController {
  constructor(private readonly appService: AppService) {}

  // @Get()
  // getHello(): string {
  //   return this.appService.getHello();
  // }

  @Get('health')
  getHealth(): { status: string; database: string } {
    return {
      status: 'OK',
      database: this.appService.getDatabaseStatus(),
    };
  }
}