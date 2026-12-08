"use client";

import { useEffect, type ReactNode } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { FaStar } from "react-icons/fa";

type Student = {
  name: string;
  id: string;
  status: "Present" | "Absent";
  program?: string;
  email?: string;
  phone?: string;
};

type ScheduleSnapshot = {
  classMode: string;
  startDate: string;
  startTime: string[];
  duration: string;
  platform: string;
  meetingLink: string;
};

type Schedule = {
  _id: string;
  classId: string;
  teacher: { teacherName: string };
  course: { courseName: string };
  sessionClassType: string;
  classType?: string;
  classTypeName?: string;
  subject: string;
  startDate: string;
  startTime: string[];
  classMode: string;
  classLink?: string;
  scheduleStatus: string;
  batchName?: string;
  duration?: string;
  platform?: string;
  meetingLink?: string;
  description?: string;
  students?: Student[];
  attendanceCount?: number;
  totalStudents?: number;
  studentInfo?: Student;
  firstSchedule?: ScheduleSnapshot;
  rescheduleReason?: string;
  cancellationReason?: string;
};

type Feedback = {
  id: string;
  review: string;
  teacher: string;
  feedback: string;
  className: string;
  date: string;
  courseType: string;
  rating: number;
  classType: string;
  batchName: string;
  courseName: string;
  classMode: string;
  classTopic: string;
  studentName: string;
  studentId: string;
};

type TeacherImagePreview = {
  id: string;
  name: string;
  x: number;
  y: number;
};

type TeacherPopupsProps = {
  selectedClassDetails: Schedule | null;
  selectedFeedbackDetails: Feedback | null;
  feedbacks: Feedback[];
  attendanceStudents: Student[];
  oneToOneStudent: Student;
  teacherImagePreview: TeacherImagePreview | null;
  onCloseClassDetails: () => void;
  onCloseFeedbackDetails: () => void;
  onCloseTeacherImagePreview: () => void;
};

type ClassDetail = { label: string; value?: string };

const formatClassType = (value: unknown) => {
  const label = String(value ?? "").trim();
  const normalized = label.toUpperCase().replace(/[\s_-]/g, "");

  if (normalized.includes("GROUP")) return "Group Class";
  if (normalized.includes("TRIAL")) return "Trial Class";
  if (normalized.includes("ONETOONE") || normalized.includes("INDIVIDUAL")) {
    return "One To One";
  }
  if (normalized.includes("REGULAR")) return "Regular Class";

  return label
    ? label
        .toLowerCase()
        .replace(/\b\w/g, (character) => character.toUpperCase())
    : "-";
};

const formatScheduleDate = (value: unknown) => {
  if (!value) return "-";
  const dateValue = String(value);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateValue)
    ? new Date(`${dateValue}T00:00:00`)
    : new Date(dateValue);
  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const formatScheduleTime = (value: unknown) => {
  if (typeof value !== "string" || !value) return "-";
  const match = value.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return value;

  const date = new Date(2000, 0, 1, Number(match[1]), Number(match[2]));
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const ClassDetailsGrid = ({
  items,
  columns = 3,
  compactMeetingLink = false,
}: {
  items: ClassDetail[];
  columns?: 2 | 3 | 4;
  compactMeetingLink?: boolean;
}) => (
  <dl
    className={`grid grid-cols-2 gap-x-5 gap-y-3 ${
      columns === 4
        ? "sm:grid-cols-4"
        : columns === 2
          ? "sm:grid-cols-2"
          : "sm:grid-cols-3"
    }`}
  >
    {items.map(({ label, value }) => (
      <div key={label} className="min-w-0">
        <dt className="text-[10px] text-[#64748B]">{label}</dt>
        <dd
          className={`mt-1 break-words font-normal ${
            label === "Meeting Link"
              ? `text-[#576CBC] ${compactMeetingLink ? "text-[9px]" : "text-[9px]"}`
              : label === "Average Rating"
                ? "inline-flex items-center gap-1 text-[11px] text-[#17243E]"
              : "text-[11px] text-[#17243E]"
          }`}
        >
          {label === "Average Rating" && (
            <FaStar
              className="h-3.5 w-3.5 text-[#FAAB3C]"
              aria-hidden="true"
            />
          )}
          {value || "-"}
        </dd>
      </div>
    ))}
  </dl>
);

const ClassDetailSection = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section className="rounded-lg border border-[#E8EBF1] p-3">
    <h3 className="mb-2 text-[11px] font-normal text-[#010E30]">{title}</h3>
    {children}
  </section>
);

const StudentInfoCard = ({
  student,
  showStatus = true,
  useImage = false,
}: {
  student: Student;
  showStatus?: boolean;
  useImage?: boolean;
}) => (
  <ClassDetailSection title="Student Information">
    <div className="flex flex-wrap items-center gap-3">
      {useImage ? (
        <Image
          src="/assets/images/student-profile1.png"
          alt={student.name}
          width={40}
          height={40}
          className="h-10 w-10 shrink-0 rounded-full object-cover"
        />
      ) : (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E3EEFF] text-xs font-semibold text-[#3D6CE5]">
          {student.name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[14px] font-semibold text-[#17243E]">
            {student.name}
          </span>
          {showStatus && (
            <span className="rounded-full bg-[#E7F7EC] px-2 py-0.5 text-[9px] text-[#32924B]">
              {student.status}
            </span>
          )}
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[#475569]">
          {student.id && <span>{student.id}</span>}
          {student.program && <span>{student.program}</span>}
          {student.email && <span>{student.email}</span>}
          {student.phone && <span>{student.phone}</span>}
        </div>
      </div>
    </div>
  </ClassDetailSection>
);

const StudentAttendanceList = ({
  students,
  attendanceCount,
  totalStudents,
  title = "Student Attendance List",
  showStatus = true,
  useImage = false,
  showTotalStudents = true,
}: {
  students: Student[];
  attendanceCount?: number;
  totalStudents?: number;
  title?: string;
  showStatus?: boolean;
  useImage?: boolean;
  showTotalStudents?: boolean;
}) => (
  <ClassDetailSection title={title}>
    <div className="text-right text-[10px] text-[#4568DA]">
      Number Of Student: {attendanceCount ?? students.length}
      {showTotalStudents && totalStudents ? ` / ${totalStudents}` : ""}
    </div>
    <div className="space-y-2">
      {students.map((student) => (
        <div
          key={student.id}
          className="flex items-center gap-2 text-[10px] text-[#26354D]"
        >
          {useImage ? (
            <Image
              src="/assets/images/student-profile1.png"
              alt={student.name}
              width={28}
              height={28}
              className="h-7 w-7 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#CDEBFA] text-[8px] font-semibold text-[#42627A]">
              {student.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block">{student.name}</span>
            <span className="text-[8px] text-[#64748B]">{student.id}</span>
          </span>
          {showStatus && (
            <span
              className={
                student.status === "Present"
                  ? "text-[#32924B]"
                  : "text-[#D04444]"
              }
            >
              {student.status}
            </span>
          )}
        </div>
      ))}
    </div>
  </ClassDetailSection>
);

const FeedbackCommentCard = ({ feedback }: { feedback: Feedback }) => (
<article className="rounded-lg border border-[#E8EBF1] bg-white p-3">
  {/* Profile and Rating */}
  <div className="flex items-start justify-between gap-3">

    {/* Profile Details */}
    <div className="flex items-center gap-2">
      <Image
        src="/assets/images/student-profile1.png"
        alt={feedback.studentName}
        width={46}
        height={46}
        className="h-[40px] w-[40px] shrink-0 rounded-full object-cover"
      />

      <div className="min-w-0">
        <h4 className="text-[14px] font-medium text-[#010E30]">
          {feedback.studentName}
        </h4>

        <div className="mt-1 flex items-center gap-3 text-[10px] text-[#454A57]">
          <span>{feedback.studentId}</span>

          <span className="h-1 w-1 rounded-full bg-[#010E30]" />

          <span className="text-[9px]">{feedback.date}</span>
        </div>
      </div>
    </div>

    {/* Rating */}
    <div className="flex shrink-0 items-center gap-1">
      <FaStar className="h-3.5 w-3.5 text-[#FAAB3C]" />
      <span className="text-[12px] font-medium text-[#010E30]">
        {feedback.rating}
      </span>
    </div>
  </div>

  {/* Feedback Content */}
  <div className="mt-3">
    <p className="text-[10px] text-[#454A57]">
      What did you like
    </p>

    <p className="mt-0.5 text-[11px] leading-6 text-[#010E30]">
      {feedback.feedback}
    </p>
  </div>
</article>
);

function TeacherPopup({
  id,
  title,
  onClose,
  children,
}: {
  id: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#B8C2D8_transparent] [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#C7D0E0] [&::-webkit-scrollbar-thumb:hover]:bg-[#8798C9] dark:[scrollbar-color:#59647D_transparent] dark:[&::-webkit-scrollbar-thumb]:bg-[#59647D] dark:[&::-webkit-scrollbar-thumb:hover]:bg-[#8494BD] rounded-xl bg-white p-4 shadow-xl dark:bg-[#252525] sm:p-5"
      >
        <button
          type="button"
          aria-label={`Close ${title.toLowerCase()}`}
          onClick={onClose}
          className="absolute right-4 top-3 text-2xl text-gray-500 hover:text-gray-800 dark:hover:text-white"
        >
          &times;
        </button>
        <h2
          id={id}
          className="mb-4 text-sm font-semibold text-[#010E30] dark:text-white"
        >
          {title}
        </h2>
        {children}
      </section>
    </div>
  );
}

function TeacherImagePreviewPopup({
  preview,
  onClose,
}: {
  preview: TeacherImagePreview | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!preview) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, preview]);

  if (!preview) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-transparent"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="absolute"
        style={{
          left: preview.x,
          top: preview.y,
          transform: "translate(-50%, -50%)",
        }}
      >
        <motion.button
          type="button"
          aria-label={`Close ${preview.name}'s photo preview`}
          initial={{ opacity: 0, scale: 0.72, x: -100 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="flex h-[152px] w-[152px] items-end justify-center overflow-hidden rounded-full border-[6px] border-white bg-[#B4E9FC] shadow-[0_0_24px_0_rgba(0,0,0,0.39)]"
        >
          <Image
            src="/assets/images/profileteacher.svg"
            alt={`${preview.name}'s photo`}
            width={136}
            height={136}
            className="h-full w-full object-contain object-bottom"
          />
        </motion.button>
      </div>
    </div>
  );
}

export default function TeacherPopups({
  selectedClassDetails,
  selectedFeedbackDetails,
  feedbacks,
  attendanceStudents,
  oneToOneStudent,
  teacherImagePreview,
  onCloseClassDetails,
  onCloseFeedbackDetails,
  onCloseTeacherImagePreview,
}: TeacherPopupsProps) {
  const classType = formatClassType(
    selectedClassDetails?.sessionClassType || selectedClassDetails?.classType,
  );
  const classStatus = String(
    selectedClassDetails?.scheduleStatus || "",
  ).toLowerCase();
  const isGroup = classType.toLowerCase() === "group class";
  const isOneToOne = classType.toLowerCase() === "one to one";
  const isOngoing = classStatus === "ongoing";
  const isScheduled = classStatus === "scheduled";
  const isRescheduled = classStatus.includes("resched");
  const isCompleted = classStatus === "completed";
  const isCancelled = classStatus === "cancelled";

  const classTitle = isRescheduled
    ? "Rescheduled Class Details"
    : isCancelled
      ? "Cancelled Class Details"
      : isCompleted
        ? "Completed Class Details"
        : isOngoing
          ? "Ongoing Class Details"
          : isScheduled
            ? "Scheduled Class Details"
            : "Class Details";

  const classDetailsContent = selectedClassDetails
    ? (() => {
        const detail = selectedClassDetails;
        const scheduledTime = detail.startTime
          .map((start) => `${formatScheduleTime(start)}`)
          .join(", ");
        const commonClassInformation = [
          { label: "Class ID", value: detail.classId },
          { label: "Batch Name", value: detail.batchName || "Batch UX-A1" },
          { label: "Course Name", value: detail.course.courseName },
          { label: "Teacher Name", value: detail.teacher.teacherName },
          { label: "Class Type", value: classType },
          { label: "Class Topic", value: detail.subject },
        ];
        const completedClassInformation = [
          { label: "Class ID", value: detail.classId },
          { label: "Batch Name", value: detail.batchName || "Batch UX-A1" },
          { label: "Course Name", value: detail.course.courseName },
          { label: "Class Mode", value: detail.classMode },
          { label: "Teacher Name", value: detail.teacher.teacherName },
          { label: "Class Type", value: classType },
          { label: "Date", value: formatScheduleDate(detail.startDate) },
          { label: "Scheduled Time", value: scheduledTime },
          { label: "Duration", value: detail.duration || "35 Minutes" },
          { label: "Class Topic", value: detail.subject },
          { label: "Platform", value: detail.platform || "Google Meet" },
        ];
        const cancelledClassInformation = [
          { label: "Class ID", value: detail.classId },
          { label: "Batch Name", value: detail.batchName || "Batch UX-A1" },
          { label: "Course Name", value: detail.course.courseName },
          { label: "Teacher Name", value: detail.teacher.teacherName },
          { label: "Class Type", value: classType },
          { label: "Class Topic", value: detail.subject },
          { label: "Class Mode", value: detail.classMode },
          { label: "Date", value: formatScheduleDate(detail.startDate) },
          { label: "Scheduled Time", value: scheduledTime },
        ];
        const scheduleInformation = [
          { label: "Class Mode", value: detail.classMode },
          { label: "Date", value: formatScheduleDate(detail.startDate) },
          { label: "Scheduled Time", value: scheduledTime },
          { label: "Duration", value: detail.duration || "1 Hour" },
          { label: "Platform", value: detail.platform || "Google Meet" },
          {
            label: "Meeting Link",
            value:
              detail.meetingLink ||
              detail.classLink ||
              "meet.google.com/abc-defg-hij",
          },
        ];
        const students = detail.students || attendanceStudents;
        const currentSchedule: ScheduleSnapshot = {
          classMode: detail.classMode,
          startDate: detail.startDate,
          startTime: detail.startTime,
          duration: detail.duration || "1 Hour",
          platform: detail.platform || "Google Meet",
          meetingLink:
            detail.meetingLink ||
            detail.classLink ||
            "meet.google.com/abc-defg-hij",
        };
        const firstSchedule = detail.firstSchedule || currentSchedule;
        const scheduleSnapshotItems = (
          schedule: ScheduleSnapshot,
          includeDuration = true,
        ): ClassDetail[] => {
          const dateTime = schedule.startTime
            .map((start) => `${formatScheduleTime(start)}`)
            .join(", ");
          return [
            { label: "Class Mode", value: schedule.classMode },
            {
              label: "Date & Time",
              value: `${formatScheduleDate(schedule.startDate)} - ${dateTime}`,
            },
            ...(includeDuration
              ? [{ label: "Duration", value: schedule.duration }]
              : []),
            { label: "Platform", value: schedule.platform },
            { label: "Meeting Link", value: schedule.meetingLink },
          ];
        };
        const classDescription = (
          <p className="mt-3 text-[10px] text-[#26354D]">
            <span className="mb-1 block text-[#64748B]">Class Description</span>
            {detail.description ||
              "Introduction to video editing tools and basic editing techniques."}
          </p>
        );

        if (isGroup && isCancelled) {
          return (
            <div className="space-y-3">
              <ClassDetailSection title="Class Information">
                <ClassDetailsGrid items={cancelledClassInformation} />
                {classDescription}
              </ClassDetailSection>
              <ClassDetailSection title="Reason for Cancelling">
                <p className="text-[10px] text-[#26354D]">
                  {detail.cancellationReason || "Teacher Unavailable"}
                </p>
              </ClassDetailSection>
              <StudentAttendanceList
                students={students}
                attendanceCount={detail.attendanceCount ?? 34}
              />
            </div>
          );
        }

        if (isOneToOne && isCancelled) {
          return (
            <div className="space-y-3">
              <ClassDetailSection title="Class Information">
                <ClassDetailsGrid items={cancelledClassInformation} />
                {classDescription}
              </ClassDetailSection>
              <ClassDetailSection title="Reason for Cancelling">
                <p className="text-[10px] text-[#26354D]">
                  {detail.cancellationReason || "Teacher Unavailable"}
                </p>
              </ClassDetailSection>
              <StudentInfoCard
                student={detail.studentInfo || oneToOneStudent}
              />
            </div>
          );
        }

        if (isGroup && isCompleted) {
          return (
            <div className="space-y-3">
              <ClassDetailSection title="Class Information">
                <ClassDetailsGrid items={completedClassInformation} />
                {classDescription}
              </ClassDetailSection>
              <StudentAttendanceList
                students={students}
                attendanceCount={detail.attendanceCount ?? 12}
                totalStudents={detail.totalStudents ?? 34}
              />
            </div>
          );
        }

        if (isOneToOne && isCompleted) {
          return (
            <div className="space-y-3">
              <ClassDetailSection title="Class Information">
                <ClassDetailsGrid items={completedClassInformation} />
                {classDescription}
              </ClassDetailSection>
              <StudentInfoCard
                student={detail.studentInfo || oneToOneStudent}
              />
            </div>
          );
        }

        if (isGroup && isRescheduled) {
          return (
            <div className="space-y-3">
              <ClassDetailSection title="Class Information">
                <ClassDetailsGrid items={commonClassInformation} />
                {classDescription}
              </ClassDetailSection>
              <div className="grid gap-3 md:grid-cols-2">
                <ClassDetailSection title="First Schedule Information">
                  <ClassDetailsGrid
                    items={scheduleSnapshotItems(firstSchedule)}
                    columns={2}
                    compactMeetingLink
                  />
                </ClassDetailSection>
                <ClassDetailSection title="Rescheduled Information">
                  <ClassDetailsGrid
                    columns={2}
                    compactMeetingLink
                    items={[
                      ...scheduleSnapshotItems(currentSchedule, false),
                      {
                        label: "Reason for Rescheduling",
                        value: detail.rescheduleReason || "Teacher Unavailable",
                      },
                    ]}
                  />
                </ClassDetailSection>
              </div>
              <StudentAttendanceList
                students={students}
                attendanceCount={detail.attendanceCount ?? 34}
                totalStudents={detail.totalStudents}
                title="Student Attendance List"
                showStatus={false}
                useImage
                showTotalStudents={false}
              />
            </div>
          );
        }

        if (isOneToOne && isRescheduled) {
          return (
            <div className="space-y-3">
              <ClassDetailSection title="Class Information">
                <ClassDetailsGrid items={commonClassInformation} />
                {classDescription}
              </ClassDetailSection>
              <div className="grid gap-3 md:grid-cols-2">
                <ClassDetailSection title="First Schedule Information">
                  <ClassDetailsGrid
                    items={scheduleSnapshotItems(firstSchedule)}
                    columns={2}
                    compactMeetingLink
                  />
                </ClassDetailSection>
                <ClassDetailSection title="Rescheduled Information">
                  <ClassDetailsGrid
                    columns={2}
                    compactMeetingLink
                    items={[
                      ...scheduleSnapshotItems(currentSchedule, false),
                      {
                        label: "Reason for Rescheduling",
                        value: detail.rescheduleReason || "Teacher Unavailable",
                      },
                    ]}
                  />
                </ClassDetailSection>
              </div>
              <StudentInfoCard
                student={detail.studentInfo || oneToOneStudent}
                showStatus={false}
                useImage
              />
            </div>
          );
        }

        if (isGroup && isOngoing) {
          return (
            <div className="space-y-3">
              <ClassDetailSection title="Class Information">
                <ClassDetailsGrid
                  columns={4}
                  items={[
                    { label: "Class ID", value: detail.classId },
                    { label: "Course Name", value: detail.course.courseName },
                    { label: "Class Mode", value: detail.classMode },
                    { label: "Class Type", value: classType },
                    {
                      label: "Teacher Name",
                      value: detail.teacher.teacherName,
                    },
                    { label: "Class Topic", value: detail.subject },
                    {
                      label: "Date",
                      value: formatScheduleDate(detail.startDate),
                    },
                    { label: "Scheduled Time", value: scheduledTime },
                    {
                      label: "Platform",
                      value: detail.platform || "Google Meet",
                    },
                    {
                      label: "Meeting Link",
                      value:
                        detail.meetingLink ||
                        detail.classLink ||
                        "meet.google.com/abc-defg-hij",
                    },
                  ]}
                />
                {classDescription}
              </ClassDetailSection>
              <StudentAttendanceList
                students={students}
                attendanceCount={detail.attendanceCount ?? 12}
                totalStudents={detail.totalStudents ?? 34}
              />
            </div>
          );
        }

        if (isOneToOne && isOngoing) {
          return (
            <div className="space-y-3">
              <ClassDetailSection title="Class Information">
                <ClassDetailsGrid
                  items={[
                    { label: "Class ID", value: detail.classId },
                    {
                      label: "Batch Name",
                      value: detail.batchName || "Batch UX-A1",
                    },
                    { label: "Course Name", value: detail.course.courseName },
                    { label: "Class Mode", value: detail.classMode },
                    {
                      label: "Teacher Name",
                      value: detail.teacher.teacherName,
                    },
                    { label: "Class Type", value: classType },
                    {
                      label: "Date",
                      value: formatScheduleDate(detail.startDate),
                    },
                    { label: "Scheduled Time", value: scheduledTime },
                    {
                      label: "Platform",
                      value: detail.platform || "Google Meet",
                    },
                    {
                      label: "Duration",
                      value: detail.duration || "35 Minutes",
                    },
                    {
                      label: "Meeting Link",
                      value:
                        detail.meetingLink ||
                        detail.classLink ||
                        "meet.google.com/abc-defg-hij",
                    },
                    { label: "Class Topic", value: detail.subject },
                  ]}
                />
              </ClassDetailSection>
              <StudentInfoCard
                student={detail.studentInfo || oneToOneStudent}
              />
            </div>
          );
        }

        if (isGroup && isScheduled) {
          return (
            <div className="space-y-3">
              <ClassDetailSection title="Class Information">
                <ClassDetailsGrid items={commonClassInformation} />
                {classDescription}
              </ClassDetailSection>
              <ClassDetailSection title="Schedule Information">
                <ClassDetailsGrid items={scheduleInformation} />
              </ClassDetailSection>
              <StudentAttendanceList
                students={students}
                attendanceCount={detail.attendanceCount ?? 34}
                totalStudents={detail.totalStudents}
                title="Student Attendance List"
                showStatus={false}
                useImage
                showTotalStudents={false}
              />
            </div>
          );
        }

        if (isOneToOne && isScheduled) {
          return (
            <div className="space-y-3">
              <ClassDetailSection title="Class Information">
                <ClassDetailsGrid items={commonClassInformation} />
              </ClassDetailSection>
              <ClassDetailSection title="Schedule Information">
                <ClassDetailsGrid items={scheduleInformation} />
              </ClassDetailSection>
              <StudentInfoCard
                student={detail.studentInfo || oneToOneStudent}
                showStatus={false}
                useImage
              />
            </div>
          );
        }

        return (
          <div className="space-y-3">
            <ClassDetailSection title="Class Information">
              <ClassDetailsGrid
                items={[
                  ...commonClassInformation,
                  { label: "Class Mode", value: detail.classMode },
                  {
                    label: "Date",
                    value: formatScheduleDate(detail.startDate),
                  },
                  { label: "Scheduled Time", value: scheduledTime },
                  { label: "Status", value: detail.scheduleStatus },
                ]}
              />
            </ClassDetailSection>
          </div>
        );
      })()
    : null;

  const isGroupFeedback =
    selectedFeedbackDetails &&
    formatClassType(selectedFeedbackDetails.classType) === "Group Class";
  const classFeedbacks = selectedFeedbackDetails
    ? feedbacks.filter(
        (feedback) =>
          feedback.id === selectedFeedbackDetails.id &&
          feedback.classType === selectedFeedbackDetails.classType,
      )
    : [];
  const averageRating =
    classFeedbacks.reduce((total, feedback) => total + feedback.rating, 0) /
    Math.max(classFeedbacks.length, 1);
  const feedbackClassInformation = selectedFeedbackDetails
    ? isGroupFeedback
      ? [
          { label: "Teacher", value: selectedFeedbackDetails.teacher },
          { label: "Batch Name", value: selectedFeedbackDetails.batchName },
          { label: "Course Name", value: selectedFeedbackDetails.courseName },
          { label: "Total Feedbacks", value: String(classFeedbacks.length) },
          { label: "Average Rating", value: `${averageRating.toFixed(1)} / 5` },
          { label: "Class Topic", value: selectedFeedbackDetails.classTopic },
        ]
      : [
          { label: "Teacher", value: selectedFeedbackDetails.teacher },
          { label: "Batch Name", value: selectedFeedbackDetails.batchName },
          { label: "Course Name", value: selectedFeedbackDetails.courseName },
          { label: "Class Mode", value: selectedFeedbackDetails.classMode },
          { label: "Class Topic", value: selectedFeedbackDetails.classTopic },
          { label: "Average Rating", value: `${averageRating.toFixed(1)} / 5` },
        ]
    : [];

  return (
    <>
      {selectedClassDetails && (
        <TeacherPopup
          id="class-details-title"
          title={classTitle}
          onClose={onCloseClassDetails}
        >
          {classDetailsContent}
        </TeacherPopup>
      )}

      {selectedFeedbackDetails && (
        <TeacherPopup
          id="feedback-details-title"
          title="Class Feedback Details"
          onClose={onCloseFeedbackDetails}
        >
          <div className="space-y-3">
            <ClassDetailSection title="Class Information">
              <ClassDetailsGrid items={feedbackClassInformation} />
            </ClassDetailSection>
            {isGroupFeedback ? (
              <div className="rounded-lg border border-[#E8EBF1] p-3">
                <p className="mb-3 text-[10px] text-[#4568DA]">
                  Showing {Math.min(3, classFeedbacks.length)} of{" "}
                  {classFeedbacks.length} feedbacks
                </p>
                <div className="space-y-2">
                  {classFeedbacks.slice(0, 3).map((feedback, index) => (
                    <FeedbackCommentCard
                      key={`${feedback.id}-${feedback.review}-${index}`}
                      feedback={feedback}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <ClassDetailSection title="Student Feedback Details">
                <FeedbackCommentCard feedback={selectedFeedbackDetails} />
              </ClassDetailSection>
            )}
          </div>
        </TeacherPopup>
      )}

      <TeacherImagePreviewPopup
        preview={teacherImagePreview}
        onClose={onCloseTeacherImagePreview}
      />
    </>
  );
}
