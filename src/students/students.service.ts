import { Injectable } from '@nestjs/common';
import { getSupabaseClient } from '../storage/database/supabase-client';

@Injectable()
export class StudentsService {
  private client = getSupabaseClient();

  async findAll() {
    const { data, error } = await this.client
      .from('students')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch students: ${error.message}`);
    }

    return {
      code: 200,
      msg: 'success',
      data,
    };
  }

  async search(keyword: string) {
    const { data, error } = await this.client
      .from('students')
      .select('*')
      .ilike('name', `%${keyword}%`)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to search students: ${error.message}`);
    }

    return {
      code: 200,
      msg: 'success',
      data,
    };
  }

  async findOne(id: number) {
    const { data, error } = await this.client
      .from('students')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      throw new Error(`Failed to fetch student: ${error.message}`);
    }

    return {
      code: 200,
      msg: 'success',
      data,
    };
  }

  async create(createStudentDto: {
    name: string;
    studentId: string;
    phone?: string;
    className?: string;
    totalHours?: number;
    enrollmentDate?: string;
    age?: number;
  }) {
    const insertData: any = {
      name: createStudentDto.name,
      student_id: createStudentDto.studentId,
      phone: createStudentDto.phone,
    };

    // 添加可选字段
    if (createStudentDto.className !== undefined) {
      insertData.class_name = createStudentDto.className;
    }
    if (createStudentDto.totalHours !== undefined) {
      insertData.total_hours = createStudentDto.totalHours;
    }
    if (createStudentDto.enrollmentDate !== undefined) {
      insertData.enrollment_date = createStudentDto.enrollmentDate;
    }
    if (createStudentDto.age !== undefined) {
      insertData.age = createStudentDto.age;
    }

    const { data, error } = await this.client
      .from('students')
      .insert(insertData)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create student: ${error.message}`);
    }

    return {
      code: 200,
      msg: 'success',
      data,
    };
  }

  async update(id: number, updateStudentDto: { name?: string; phone?: string }) {
    const { data, error } = await this.client
      .from('students')
      .update({
        ...(updateStudentDto.name && { name: updateStudentDto.name }),
        ...(updateStudentDto.phone && { phone: updateStudentDto.phone }),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update student: ${error.message}`);
    }

    return {
      code: 200,
      msg: 'success',
      data,
    };
  }

  async remove(id: number) {
    const { error } = await this.client
      .from('students')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(`Failed to delete student: ${error.message}`);
    }

    return {
      code: 200,
      msg: 'success',
      data: null,
    };
  }
}
