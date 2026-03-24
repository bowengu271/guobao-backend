import { Injectable } from '@nestjs/common';
import { getSupabaseClient } from '../storage/database/supabase-client';

@Injectable()
export class StatisticsService {
  private client = getSupabaseClient();

  async getAttendanceStats(startDate?: string, endDate?: string) {
    let query = this.client
      .from('attendance_records')
      .select('*');

    if (startDate) {
      query = query.gte('date', startDate);
    }
    if (endDate) {
      query = query.lte('date', endDate);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch attendance stats: ${error.message}`);
    }

    // 统计数据
    const total = data.length;
    const present = data.filter(r => r.status === 'present').length;
    const absent = data.filter(r => r.status === 'absent').length;
    const leave = data.filter(r => r.status === 'leave').length;
    const attendanceRate = total > 0 ? ((present / total) * 100).toFixed(2) : '0.00';

    return {
      code: 200,
      msg: 'success',
      data: {
        total,
        present,
        absent,
        leave,
        attendanceRate: parseFloat(attendanceRate),
      },
    };
  }

  async getLeaveStats(startDate?: string, endDate?: string) {
    let query = this.client
      .from('attendance_records')
      .select('*, students(*)')
      .eq('status', 'leave');

    if (startDate) {
      query = query.gte('date', startDate);
    }
    if (endDate) {
      query = query.lte('date', endDate);
    }

    const { data, error } = await query.order('date', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch leave stats: ${error.message}`);
    }

    // 按学员统计
    const studentLeaveMap = new Map<number, number>();
    data.forEach(record => {
      const count = studentLeaveMap.get(record.student_id) || 0;
      studentLeaveMap.set(record.student_id, count + 1);
    });

    const studentLeaveStats = Array.from(studentLeaveMap.entries())
      .map(([studentId, days]) => ({
        studentId,
        days,
        student: data.find(r => r.student_id === studentId)?.students,
      }))
      .sort((a, b) => b.days - a.days);

    return {
      code: 200,
      msg: 'success',
      data: {
        total: data.length,
        studentStats: studentLeaveStats,
      },
    };
  }

  async getAttendanceRanking(limit: number = 10) {
    // 获取所有签到记录
    const { data: attendanceData, error } = await this.client
      .from('attendance_records')
      .select('student_id, status')
      .eq('status', 'present');

    if (error) {
      throw new Error(`Failed to fetch attendance ranking: ${error.message}`);
    }

    // 统计每个学员的出勤次数
    const studentAttendanceMap = new Map<number, number>();
    attendanceData.forEach(record => {
      const count = studentAttendanceMap.get(record.student_id) || 0;
      studentAttendanceMap.set(record.student_id, count + 1);
    });

    // 获取学员信息
    const studentIds = Array.from(studentAttendanceMap.keys());
    const { data: studentsData } = await this.client
      .from('students')
      .select('*')
      .in('id', studentIds);

    // 组合数据
    const ranking = Array.from(studentAttendanceMap.entries())
      .map(([studentId, count]) => ({
        studentId,
        attendanceCount: count,
        student: studentsData?.find(s => s.id === studentId),
      }))
      .sort((a, b) => b.attendanceCount - a.attendanceCount)
      .slice(0, limit);

    return {
      code: 200,
      msg: 'success',
      data: ranking,
    };
  }

  async exportData(type: 'attendance' | 'leave' | 'all') {
    let data: any[] = [];
    let filename = '';

    if (type === 'attendance' || type === 'all') {
      const { data: attendanceData } = await this.client
        .from('attendance_records')
        .select('*, students(*)')
        .order('date', { ascending: false });

      if (attendanceData) {
        data = data.concat(attendanceData.map(r => ({
          '学员姓名': r.students?.name,
          '学号': r.students?.student_id,
          '日期': r.date?.split('T')[0],
          '状态': r.status === 'present' ? '出勤' : r.status === 'absent' ? '缺勤' : '请假',
          '签到时间': r.check_in_time?.split('T')[1]?.substring(0, 5) || '-',
          '请假原因': r.leave_reason || '-',
        })));
        filename = '出勤记录';
      }
    }

    if (type === 'leave' || type === 'all') {
      const { data: leaveData } = await this.client
        .from('attendance_records')
        .select('*, students(*)')
        .eq('status', 'leave')
        .order('date', { ascending: false });

      if (leaveData) {
        data = data.concat(leaveData.map(r => ({
          '学员姓名': r.students?.name,
          '学号': r.students?.student_id,
          '请假日期': r.date?.split('T')[0],
          '请假原因': r.leave_reason || '-',
        })));
        filename = '请假记录';
      }
    }

    // 转换为 CSV 格式
    const csv = this.convertToCSV(data);

    // 直接返回 filename 和 content，不包装在 JSON 中
    return {
      filename: `${filename}_${new Date().toISOString().split('T')[0]}.csv`,
      content: csv,
    };
  }

  private convertToCSV(data: any[]): string {
    if (data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const csvRows: string[] = [];

    // 添加表头
    csvRows.push(headers.join(','));

    // 添加数据行
    for (const row of data) {
      const values = headers.map((header) => {
        const value = row[header as keyof typeof row] ?? '';
        const escaped = String(value).replace(/"/g, '\\"');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  }
}
