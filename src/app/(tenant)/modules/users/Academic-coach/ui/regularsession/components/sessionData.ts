import type { SessionKind, SessionRow, SessionTab } from "./types";

const oneToOneExamples: SessionRow[] = [
  { id: "one-1", classId: "INDL UX-A1", studentName: "Abimanyu", courseName: "UI/UX Design", classMode: "Online", teacherName: "Abimanyu", classTopic: "UI/UX Fundamentals", completedDuration: "50", courseDuration: "180 Day", classDays: "Mon, Wed, Fri", startTime: "11:00 AM", endTime: "12:30 PM" },
  { id: "one-2", classId: "INDL UX-A1", studentName: "Jeeva", courseName: "Graphic Design", classMode: "Offline", teacherName: "Jeeva", classTopic: "Information Architecture", completedDuration: "10", courseDuration: "60 Day", classDays: "Mon, Wed, Fri", startTime: "11:00 AM", endTime: "12:30 PM" },
  { id: "one-3", classId: "INDL UX-A1", studentName: "Athavan", courseName: "UI/UX Design", classMode: "Online", teacherName: "Athavan", classTopic: "Logo Design Workshop", completedDuration: "10", courseDuration: "90 Day", classDays: "Mon, Wed, Fri", startTime: "11:00 AM", endTime: "12:30 PM" },
  { id: "one-4", classId: "INDL UX-A1", studentName: "Abimanyu", courseName: "Graphic Design", classMode: "Offline", teacherName: "Abimanyu", classTopic: "Information Architecture", completedDuration: "10", courseDuration: "60 Day", classDays: "Mon, Wed, Fri", startTime: "11:00 AM", endTime: "12:30 PM" },
  { id: "one-5", classId: "INDL UX-A1", studentName: "Jeeva", courseName: "UI/UX Design", classMode: "Online", teacherName: "Jeeva", classTopic: "Information Architecture", completedDuration: "10", courseDuration: "60 Day", classDays: "Mon, Wed, Fri", startTime: "11:00 AM", endTime: "12:30 PM" },
  { id: "one-6", classId: "INDL UX-A1", studentName: "Jeeva", courseName: "Graphic Design", classMode: "Offline", teacherName: "Jeeva", classTopic: "Logo Design Workshop", completedDuration: "10", courseDuration: "90 Day", classDays: "Mon, Wed, Fri", startTime: "11:00 AM", endTime: "12:30 PM" },
  { id: "one-7", classId: "INDL UX-A1", studentName: "Jeeva", courseName: "UI/UX Design", classMode: "Online", teacherName: "Jeeva", classTopic: "Information Architecture", completedDuration: "70", courseDuration: "90 Day", classDays: "Mon, Wed, Fri", startTime: "11:00 AM", endTime: "12:30 PM" },
  { id: "one-8", classId: "INDL UX-A1", studentName: "Abimanyu", courseName: "Graphic Design", classMode: "Offline", teacherName: "Abimanyu", classTopic: "UI/UX Fundamentals", completedDuration: "40", courseDuration: "90 Day", classDays: "Mon, Wed, Fri", startTime: "11:00 AM", endTime: "12:30 PM" },
  { id: "one-9", classId: "INDL UX-A1", studentName: "Jeeva", courseName: "UI/UX Design", classMode: "Online", teacherName: "Jeeva", classTopic: "Information Architecture", completedDuration: "10", courseDuration: "60 Day", classDays: "Mon, Wed, Fri", startTime: "11:00 AM", endTime: "12:30 PM" },
  { id: "one-10", classId: "INDL UX-A1", studentName: "Athavan", courseName: "Graphic Design", classMode: "Offline", teacherName: "Athavan", classTopic: "Logo Design Workshop", completedDuration: "20", courseDuration: "90 Day", classDays: "Mon, Wed, Fri", startTime: "11:00 AM", endTime: "12:30 PM" },
];

const groupExamples: SessionRow[] = oneToOneExamples.map((row, index) => ({
  ...row,
  id: `group-${index + 1}`,
  classId: "GRP UX-A1",
  packageDuration: "2 Month",
  students: [
    "Abimanyu",
    "Jeeva",
    "Athavan",
    "Nithya",
    "Arun",
    "Maya",
    "Ravi",
    "Sara",
    "David",
    "Mina",
    "Noah",
    "Aisha",
    "Ibrahim",
    "Lina",
    "Omar",
    "Hana",
  ],
}));

const rescheduledReasons = [
  "Teacher Leave",
  "Teacher Leave",
  "Academy Reschedule",
  "Academy Reschedule",
  "Academy Reschedule",
  "Student Reschedule",
  "Teacher Leave",
  "Student Reschedule",
];

function repeatRows(rows: SessionRow[], prefix: string): SessionRow[] {
  return Array.from({ length: 80 }, (_, index) => ({
    ...rows[index % rows.length],
    id: `${prefix}-${index + 1}`,
    classDate: "2026-01-25",
  }));
}

function makeRescheduledRows(rows: SessionRow[], prefix: string): SessionRow[] {
  return repeatRows(rows, prefix).map((row, index) => {
    return {
      ...row,
      previousDate: "2026-01-25",
      rescheduledDate: "2026-01-25",
      rescheduledReason: rescheduledReasons[index % rescheduledReasons.length],
    };
  });
}

function makeCompletedRows(rows: SessionRow[], prefix: string): SessionRow[] {
  return repeatRows(rows, prefix).map((row, index) => {
    const completionStatus: NonNullable<SessionRow["completionStatus"]> =
      index % 8 === 2
        ? "Reassigned"
        : index % 2 === 0
          ? "Regular"
          : "Rescheduled";
    return {
      ...row,
      classDuration: "01h 30m",
      completionStatus,
      rescheduledReason:
        completionStatus === "Rescheduled"
          ? rescheduledReasons[index % rescheduledReasons.length]
          : undefined,
      previousTeacherName:
        completionStatus === "Reassigned" ? "Arjun" : undefined,
      reassignReason:
        completionStatus === "Reassigned" ? "Teacher Leave" : undefined,
    };
  });
}

function makeCancelledRows(rows: SessionRow[], prefix: string): SessionRow[] {
  const reasons = [
    "Student Absent",
    "Student not Attend",
    "Teacher Unavailable",
    "Academy Cancelled",
  ];
  return repeatRows(rows, prefix).map((row, index) => {
    const cancelStatus: NonNullable<SessionRow["cancelStatus"]> =
      index % 3 === 1 ? "Rescheduled" : "Regular";
    return {
      ...row,
      cancellationReason: reasons[index % reasons.length],
      cancelStatus,
      rescheduledDate:
        cancelStatus === "Rescheduled" ? "2026-01-26" : undefined,
      rescheduledReason:
        cancelStatus === "Rescheduled" ? "Moved to the next available slot" : undefined,
    };
  });
}

export const sessionData: Record<SessionTab, Record<SessionKind, SessionRow[]>> = {
  upcoming: {
    "one-to-one": repeatRows(oneToOneExamples, "upcoming-one"),
    group: repeatRows(groupExamples, "upcoming-group"),
  },
  rescheduled: {
    "one-to-one": makeRescheduledRows(oneToOneExamples, "rescheduled-one"),
    group: makeRescheduledRows(groupExamples, "rescheduled-group"),
  },
  completed: {
    "one-to-one": makeCompletedRows(oneToOneExamples, "completed-one"),
    group: makeCompletedRows(groupExamples, "completed-group"),
  },
  cancelled: {
    "one-to-one": makeCancelledRows(oneToOneExamples, "cancelled-one"),
    group: makeCancelledRows(groupExamples, "cancelled-group"),
  },
};

