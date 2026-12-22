export type LeaveStatus = "Pending" | "Approved" | "Rejected" | "Cancelled";

export type LeaveRequest = {
  requestId: string;
  teacherName: string;
  courseName: string;
  classType: "Online" | "Offline";
  leaveType: string;
  fromDate: string;
  toDate: string;
  days: string;
  classesAffected: number;
  requestedDate: string;
  status: LeaveStatus;
};

const leaveTemplates: Omit<LeaveRequest, "requestId">[] = [
  { teacherName: "Arjun Kumar", courseName: "Graphic Design", classType: "Offline", leaveType: "Medical Leave", fromDate: "29 Oct 2026", toDate: "31 Oct 2026", days: "3", classesAffected: 8, requestedDate: "31 Oct 2026", status: "Pending" },
  { teacherName: "Priya Devi", courseName: "UI/UX Design", classType: "Online", leaveType: "Personal Reasons", fromDate: "29 Oct 2026", toDate: "29 Oct 2026", days: "1", classesAffected: 4, requestedDate: "31 Oct 2026", status: "Pending" },
  { teacherName: "Karthik Raj", courseName: "Graphic Design", classType: "Offline", leaveType: "Family Emergency", fromDate: "12 Oct 2026", toDate: "12 Oct 2026", days: "2", classesAffected: 3, requestedDate: "31 Oct 2026", status: "Pending" },
  { teacherName: "Suresh Babu", courseName: "UI/UX Design", classType: "Online", leaveType: "Other", fromDate: "29 Oct 2026", toDate: "29 Oct 2026", days: "1", classesAffected: 5, requestedDate: "31 Oct 2026", status: "Approved" },
  { teacherName: "Arjun Kumar", courseName: "Graphic Design", classType: "Online", leaveType: "Medical Leave", fromDate: "29 Oct 2026", toDate: "29 Oct 2026", days: "3", classesAffected: 6, requestedDate: "31 Oct 2026", status: "Pending" },
  { teacherName: "Batch UX-A1", courseName: "Graphic Design", classType: "Offline", leaveType: "Other", fromDate: "29 Oct 2026", toDate: "29 Oct 2026", days: "2", classesAffected: 2, requestedDate: "31 Oct 2026", status: "Pending" },
  { teacherName: "Arjun Kumar", courseName: "UI/UX Design", classType: "Offline", leaveType: "Other", fromDate: "29 Oct 2026", toDate: "29 Oct 2026", days: "1", classesAffected: 1, requestedDate: "31 Oct 2026", status: "Rejected" },
  { teacherName: "Priya Devi", courseName: "UI/UX Design", classType: "Online", leaveType: "Medical Leave", fromDate: "29 Oct 2026", toDate: "29 Oct 2026", days: "Half Day", classesAffected: 7, requestedDate: "31 Oct 2026", status: "Cancelled" },
  { teacherName: "Arjun Kumar", courseName: "Graphic Design", classType: "Online", leaveType: "Other", fromDate: "29 Oct 2026", toDate: "29 Oct 2026", days: "2", classesAffected: 8, requestedDate: "31 Oct 2026", status: "Approved" },
  { teacherName: "Priya Devi", courseName: "Graphic Design", classType: "Offline", leaveType: "Medical Leave", fromDate: "29 Oct 2026", toDate: "29 Oct 2026", days: "2", classesAffected: 9, requestedDate: "31 Oct 2026", status: "Approved" },
];

export const leaveRequests: LeaveRequest[] = Array.from({ length: 50 }, (_, index) => ({
  ...leaveTemplates[index % leaveTemplates.length],
  requestId: `LR-${1048 + index}`,
}));

export function getLeaveRequest(requestId: string) {
  return leaveRequests.find((request) => request.requestId === requestId);
}
