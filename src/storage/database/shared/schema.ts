import { pgTable, serial, timestamp, varchar, integer, text, index, date } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

// 系统表，必须保留
export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
})

// 学员表
export const students = pgTable(
  "students",
  {
    id: serial().notNull().primaryKey(),
    name: varchar("name", { length: 50 }).notNull(),
    studentId: varchar("student_id", { length: 20 }).notNull().unique(),
    phone: varchar("phone", { length: 20 }),
    className: varchar("class_name", { length: 50 }), // 班级
    totalHours: integer("total_hours").default(0), // 总课时
    enrollmentDate: date("enrollment_date"), // 入学时间
    age: integer("age"), // 年龄
    createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
  },
  (table) => [
    index("students_student_id_idx").on(table.studentId),
    index("students_class_name_idx").on(table.className),
  ]
)

// 签到记录表
export const attendanceRecords = pgTable(
  "attendance_records",
  {
    id: serial().notNull().primaryKey(),
    studentId: integer("student_id").notNull().references(() => students.id, { onDelete: 'cascade' }),
    date: timestamp("date", { withTimezone: true, mode: 'string' }).notNull(),
    status: varchar("status", { length: 10 }).notNull(), // present, absent, leave
    checkInTime: timestamp("check_in_time", { withTimezone: true, mode: 'string' }),
    leaveReason: text("leave_reason"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
  },
  (table) => [
    index("attendance_records_student_id_idx").on(table.studentId),
    index("attendance_records_date_idx").on(table.date),
  ]
)
