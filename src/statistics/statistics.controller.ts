import { Controller, Get, Query, Res, Header } from '@nestjs/common';
import { Response } from 'express';
import { StatisticsService } from './statistics.service';

@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  // 出勤统计
  @Get('attendance')
  async getAttendanceStats(@Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
    return await this.statisticsService.getAttendanceStats(startDate, endDate);
  }

  // 请假统计
  @Get('leave')
  async getLeaveStats(@Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
    return await this.statisticsService.getLeaveStats(startDate, endDate);
  }

  // 学员出勤排名
  @Get('attendance/ranking')
  async getAttendanceRanking(@Query('limit') limit: string = '10') {
    return await this.statisticsService.getAttendanceRanking(parseInt(limit));
  }

  // 导出数据
  @Get('export')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  async exportData(@Query('type') type: 'attendance' | 'leave' | 'all', @Res() res: Response) {
    const result = await this.statisticsService.exportData(type);
    const filename = encodeURIComponent(result.filename);

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(result.content);
  }
}
