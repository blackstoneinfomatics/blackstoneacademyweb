export type SessionTab = "upcoming" | "rescheduled" | "completed" | "cancelled";
export type SessionKind = "one-to-one" | "group";

export interface SessionFilters {
  teacher: string;
  mode: string;
  course: string;
  duration: string;
  status: string;
}

export const initialSessionFilters: SessionFilters = {
  teacher: "All",
  mode: "All",
  course: "All",
  duration: "All",
  status: "All",
};

export interface SessionRow {
  id: string;
  classId: string;
  studentName: string;
  students?: string[];
  courseName: string;
  classMode: "Online" | "Offline";
  teacherName: string;
  classTopic: string;
  completedDuration: string;
  courseDuration: string;
  packageDuration?: string;
  classDays: string;
  startTime: string;
  endTime: string;
  classDate?: string;
  previousDate?: string;
  rescheduledDate?: string;
  rescheduledReason?: string;
  classDuration?: string;
  completionStatus?: "Regular" | "Rescheduled" | "Reassigned";
  previousTeacherName?: string;
  reassignReason?: string;
  cancellationReason?: string;
  cancelStatus?: "Regular" | "Rescheduled";
}

export interface SessionTabComponentProps {
  rows: SessionRow[];
}
