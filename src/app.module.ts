import { Module } from '@nestjs/common';
import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';
import { StudentsModule } from './students/students.module';
import { AttendanceModule } from './attendance/attendance.module';
import { StatisticsModule } from './statistics/statistics.module';

@Module({
  imports: [StudentsModule, AttendanceModule, StatisticsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
