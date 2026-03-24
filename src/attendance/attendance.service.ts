import { Injectable } from '@nestjs/common';
import { getSupabaseClient } from '../storage/database/supabase-client';

@Injectable()
export class AttendanceService {
  private client = getSupabaseClient();

  async findAll(date?: string) {
    let query = this.client
      .from('attendance_records')
      .select('*')
      .order('date', { ascending: false });

    if (date) {
      query = query.eq('date', date);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch attendance records: ${error.message}`);
    }

    return {
      code: 200,
      msg: 'success',
      data,
    };
  }

  async findByStudent(studentId: number) {
    const { data, error } = await this.client
      .from('attendance_records')
      .select('*')
      .eq('student_id', studentId)
      .order('date', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch student attendance: ${error.message}`);
    }

    return {
      code: 200,
      msg: 'success',
      data,
    };
  }

  async getTodayAttendance() {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await this.client
      .from('attendance_records')
      .select('*, students(*)')
      .gte('date', today)
      .order('date', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch today's attendance: ${error.message}`);
    }

    return {
      code: 200,
      msg: 'success',
      data,
    };
  }

  async create(createAttendanceDto: {
    studentId: number;
    status: 'present' | 'absent' | 'leave';
    leaveReason?: string;
  }) {
    const now = new Date();
    const date = now.toISOString().split('T')[0]; // ???????
    const checkInTime = now.toISOString();

    const { data, error } = await this.client
      .from('attendance_records')
      .insert({
        student_id: createAttendanceDto.studentId,
        date: date,
        status: createAttendanceDto.status,
        check_in_time: createAttendanceDto.status === 'present' ? checkInTime : null,
        leave_reason: createAttendanceDto.leaveReason,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create attendance: ${error.message}`);
    }

    return {
      code: 200,
      msg: 'success',
      data,
    };
  }

  async batchCreate(records: Array<{
    studentId: number;
    status: 'present' | 'absent' | 'leave';
    leaveReason?: string;
  }>) {
    const now = new Date();
    const date = now.toISOString().split('T')[0]; // ???????
    const checkInTime = now.toISOString();

    const insertData = records.map(record => ({
      student_id: record.studentId,
      date: date,
      status: record.status,
      check_in_time: record.status === 'present' ? checkInTime : null,
      leave_reason: record.leaveReason,
    }));

    const { data, error } = await this.client
      .from('attendance_records')
      .insert(insertData)
      .select();

    if (error) {
      throw new Error(`Failed to batch create attendance: ${error.message}`);
    }

    return {
      code: 200,
      msg: 'success',
      data,
    };
  }

  async update(
    id: number,
    updateAttendanceDto: {
      status?: 'present' | 'absent' | 'leave';
      leaveReason?: string;
    }
  ) {
    const { data, error } = await this.client
      .from('attendance_records')
      .update({
        ...(updateAttendanceDto.status && { status: updateAttendanceDto.status }),
        ...(updateAttendanceDto.leaveReason !== undefined && {
          leave_reason: updateAttendanceDto.leaveReason,
        }),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update attendance: ${error.message}`);
    }

    return {
      code: 200,
      msg: 'success',
      data,
    };
  }

  async remove(id: number) {
    const { error } = await this.client
      .from('attendance_records')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(`Failed to delete attendance: ${error.message}`);
    }

    return {
      code: 200,
      msg: 'success',
      data: null,
    };
  }
}
