import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { AttendanceService } from './attendance.service';

@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  // 获取所有签到记录
  @Get()
  async findAll(@Query('date') date?: string) {
    return await this.attendanceService.findAll(date);
  }

  // 获取学员签到记录
  @Get('student/:studentId')
  async findByStudent(@Param('studentId') studentId: string) {
    return await this.attendanceService.findByStudent(parseInt(studentId));
  }

  // 获取今日签到记录
  @Get('today')
  async getTodayAttendance() {
    return await this.attendanceService.getTodayAttendance();
  }

  // 签到
  @Post()
  async create(@Body() createAttendanceDto: {
    studentId: number;
    status: 'present' | 'absent' | 'leave';
    leaveReason?: string;
  }) {
    return await this.attendanceService.create(createAttendanceDto);
  }

  // 批量签到
  @Post('batch')
  async batchCreate(@Body() batchAttendanceDto: {
    records: Array<{
      studentId: number;
      status: 'present' | 'absent' | 'leave';
      leaveReason?: string;
    }>;
  }) {
    return await this.attendanceService.batchCreate(batchAttendanceDto.records);
  }

  // 更新签到记录
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateAttendanceDto: {
      status?: 'present' | 'absent' | 'leave';
      leaveReason?: string;
    }
  ) {
    return await this.attendanceService.update(parseInt(id), updateAttendanceDto);
  }

  // 删除签到记录
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.attendanceService.remove(parseInt(id));
  }
}
