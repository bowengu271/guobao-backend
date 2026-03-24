import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { StudentsService } from './students.service';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  // 获取所有学员
  @Get()
  async findAll() {
    return await this.studentsService.findAll();
  }

  // 搜索学员
  @Get('search')
  async search(@Query('keyword') keyword: string) {
    return await this.studentsService.search(keyword);
  }

  // 获取单个学员
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.studentsService.findOne(parseInt(id));
  }

  // 创建学员
  @Post()
  async create(@Body() createStudentDto: {
    name: string;
    studentId: string;
    phone?: string;
    className?: string;
    totalHours?: number;
    enrollmentDate?: string;
    age?: number;
  }) {
    return await this.studentsService.create(createStudentDto);
  }

  // 更新学员
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateStudentDto: { name?: string; phone?: string }
  ) {
    return await this.studentsService.update(parseInt(id), updateStudentDto);
  }

  // 删除学员
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.studentsService.remove(parseInt(id));
  }
}
