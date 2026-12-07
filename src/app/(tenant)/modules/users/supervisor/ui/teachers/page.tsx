"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { ChevronDown, Link2, MoreVertical, Search } from "lucide-react";
import { FaStar } from "react-icons/fa";
import { useRouter } from "next/navigation";
import BaseLayout3 from "@/app/(tenant)/modules/users/supervisor/components/BaseLayout3";
import SupervisorHeader from "../../components/supervisorHeader";
import Pagination from "@/components/Pagination";
import { MdTune } from "react-icons/md";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";

const demoFeedbacks = [
  { id: "GRP UX-A1", review: "grp-ux-a1", teacher: "Samantha Neil", feedback: "The teacher explains every topic clearly and makes the class very interactive.", className: "Graphic Design", date: "25 Jan 2026", courseType: "UI/UX Designer · Online", rating: 5 },
  { id: "INDL UX-A1", review: "indl-ux-a1", teacher: "Harry Potter", feedback: "The teacher explains every topic clearly and makes the class very interactive.", className: "Graphic Design", date: "25 Jan 2026", courseType: "UI/UX Designer · Online", rating: 5 },
  { id: "GRP UX-A1", review: "grp-ux-a1", teacher: "Samantha Neil", feedback: "The teacher explains every topic clearly and makes the class very interactive.", className: "Graphic Design", date: "25 Jan 2026", courseType: "UI/UX Designer · Online", rating: 4 },
  { id: "INDL UX-A1", review: "indl-ux-a1", teacher: "Harry Potter", feedback: "The teacher explains every topic clearly and makes the class very interactive.", className: "Graphic Design", date: "25 Jan 2026", courseType: "UI/UX Designer · Online", rating: 4 },
  { id: "GRP UX-A1", review: "grp-ux-a1", teacher: "Samantha Neil", feedback: "The teacher explains every topic clearly and makes the class very interactive.", className: "Graphic Design", date: "25 Jan 2026", courseType: "UI/UX Designer · Online", rating: 5 },
  { id: "INDL UX-A1", review: "indl-ux-a1", teacher: "Harry Potter", feedback: "The teacher explains every topic clearly and makes the class very interactive.", className: "Graphic Design", date: "25 Jan 2026", courseType: "UI/UX Designer · Online", rating: 4 },
  { id: "INDL UX-A1", review: "indl-ux-a1", teacher: "Harry Potter", feedback: "The teacher explains every topic clearly and makes the class very interactive.", className: "Graphic Design", date: "25 Jan 2026", courseType: "UI/UX Designer · Online", rating: 5 },
  { id: "GRP UX-A1", review: "grp-ux-a1", teacher: "Samantha Neil", feedback: "The teacher explains every topic clearly and makes the class very interactive.", className: "Graphic Design", date: "25 Jan 2026", courseType: "UI/UX Designer · Online", rating: 4 },
  { id: "INDL UX-A1", review: "indl-ux-a1", teacher: "Harry Potter", feedback: "The teacher explains every topic clearly and makes the class very interactive.", className: "Graphic Design", date: "25 Jan 2026", courseType: "UI/UX Designer · Online", rating: 5 },
].map((feedback) => ({
  ...feedback,
  classType: feedback.id.startsWith("GRP") ? "GROUPCLASS" : "ONETOONE",
  batchName: "Batch UX-A1",
  courseName: "Graphic Design",
  classMode: "Online",
  classTopic: "Video Editing",
  studentName: feedback.id.startsWith("INDL") ? "Harry Potter" : "Arjun Kumar",
  studentId: "TCH-1001",
}));

type SampleStudent = {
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
  endTime: string[];
  duration: string;
  platform: string;
  meetingLink: string;
};

type SampleSchedule = {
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
  endTime: string[];
  classMode: string;
  classLink?: string;
  showJoin?: boolean;
  scheduleStatus: string;
  batchName?: string;
  duration?: string;
  platform?: string;
  meetingLink?: string;
  description?: string;
  students?: SampleStudent[];
  attendanceCount?: number;
  totalStudents?: number;
  studentInfo?: SampleStudent;
  firstSchedule?: ScheduleSnapshot;
  rescheduleReason?: string;
  cancellationReason?: string;
};

const sampleSchedules: SampleSchedule[] = [
  { _id: "sample-1", classId: "GRP UX-A1", teacher: { teacherName: "Arjun Kumar" }, course: { courseName: "Graphic Design" }, sessionClassType: "GROUPCLASS", subject: "Video Editing Basics", startDate: "2026-01-25", startTime: ["09:00"], endTime: ["10:00"], classMode: "Online", showJoin: true, scheduleStatus: "Ongoing", batchName: "Batch UX-A1", duration: "35 Minutes", platform: "Google Meet", meetingLink: "meet.google.com/abc-defg-hij", description: "Introduction to video editing tools and basic editing techniques.", attendanceCount: 12, totalStudents: 34, students: [{ name: "Brandon Brodrie", id: "TCH-1001", status: "Present" }, { name: "Brandon Brodrie", id: "TCH-1002", status: "Present" }, { name: "Brandon Brodrie", id: "TCH-1003", status: "Present" }, { name: "Brandon Brodrie", id: "TCH-1004", status: "Absent" }] },
  { _id: "sample-2", classId: "INDL UX-A1", teacher: { teacherName: "Priya Devi" }, course: { courseName: "UI/UX Design" }, sessionClassType: "ONETOONE", subject: "UI/UX Fundamentals", startDate: "2026-01-23", startTime: ["09:00"], endTime: ["10:00"], classMode: "Online", showJoin: true, scheduleStatus: "Ongoing", batchName: "Batch UX-A1", duration: "35 Minutes", platform: "Google Meet", meetingLink: "meet.google.com/abc-defg-hij", studentInfo: { name: "Arjun Kumar", id: "TCH-1001", status: "Present", program: "UI/UX Design", email: "arjunkumar@academy.com", phone: "+1 98765 43210" } },
  { _id: "sample-3", classId: "Batch UX-A1", teacher: { teacherName: "Karthik Raj" }, course: { courseName: "Graphic Design" }, sessionClassType: "TRIALCLASS", subject: "Video Editing Basics", startDate: "2026-01-23", startTime: ["11:15"], endTime: ["12:15"], classMode: "Offline", scheduleStatus: "Ongoing" },
  { _id: "sample-4", classId: "GRP UX-A1", teacher: { teacherName: "Divya S" }, course: { courseName: "UI/UX Trainer" }, sessionClassType: "GROUPCLASS", subject: "Logo Design Workshop", startDate: "2026-01-23", startTime: ["03:00"], endTime: ["04:00"], classMode: "Online", showJoin: true, scheduleStatus: "Ongoing" },
  { _id: "sample-5", classId: "GRP UX-A1", teacher: { teacherName: "Suresh Babu" }, course: { courseName: "Graphic Trainer" }, sessionClassType: "GROUPCLASS", subject: "Video Editing Basics", startDate: "2026-01-23", startTime: ["05:00"], endTime: ["06:00"], classMode: "Online", showJoin: true, scheduleStatus: "Scheduled", batchName: "Batch UX-A1", duration: "1 Hour", platform: "Google Meet", meetingLink: "meet.google.com/abc-defg-hij", description: "Introduction to video editing tools and basic editing techniques.", attendanceCount: 34, totalStudents: 34, students: [{ name: "Brandon Brodrie", id: "TCH-1001", status: "Present" }, { name: "Brandon Brodrie", id: "TCH-1002", status: "Present" }, { name: "Brandon Brodrie", id: "TCH-1003", status: "Present" }, { name: "Brandon Brodrie", id: "TCH-1004", status: "Absent" }] },
  { _id: "sample-6", classId: "GRP UX-A1", teacher: { teacherName: "Arjun Kumar" }, course: { courseName: "Graphic Trainer" }, sessionClassType: "GROUPCLASS", subject: "Video Editing Basics", startDate: "2026-01-24", startTime: ["09:00"], endTime: ["10:00"], classMode: "Online", showJoin: true, scheduleStatus: "Scheduled" },
  { _id: "sample-7", classId: "INDL UX-A1", teacher: { teacherName: "Arjun Kumar" }, course: { courseName: "UI/UX Trainer" }, sessionClassType: "ONETOONE", subject: "Video Editing Basics", startDate: "2026-01-24", startTime: ["09:00"], endTime: ["10:00"], classMode: "Offline", scheduleStatus: "Scheduled", batchName: "Batch UX-A1", duration: "1 Hour", platform: "Google Meet", meetingLink: "meet.google.com/abc-defg-hij", studentInfo: { name: "Arjun Kumar", id: "TCH-1001", status: "Present", program: "UI/UX Design", email: "arjunkumar@academy.com", phone: "+1 98765 43210" } },
  { _id: "sample-8", classId: "GRP UX-A1", teacher: { teacherName: "Arjun Kumar" }, course: { courseName: "Graphic Design" }, sessionClassType: "GROUPCLASS", subject: "Video Editing Basics", startDate: "2026-01-25", startTime: ["11:00"], endTime: ["12:00"], classMode: "Online", showJoin: true, scheduleStatus: "Rescheduled", batchName: "Batch UX-A1", duration: "1 Hour", platform: "Google Meet", meetingLink: "meet.google.com/abc-defg-hij", description: "Introduction to video editing tools and basic editing techniques.", attendanceCount: 34, totalStudents: 34, students: [{ name: "Brandon Brodrie", id: "TCH-1001", status: "Present" }, { name: "Brandon Brodrie", id: "TCH-1002", status: "Present" }, { name: "Brandon Brodrie", id: "TCH-1003", status: "Present" }], firstSchedule: { classMode: "Online", startDate: "2026-01-24", startTime: ["09:00"], endTime: ["10:00"], duration: "1 Hour", platform: "Google Meet", meetingLink: "meet.google.com/abc-defg-hij" }, rescheduleReason: "Teacher Unavailable" },
  { _id: "sample-9", classId: "TRL UX-A1", teacher: { teacherName: "Priya Devi" }, course: { courseName: "Graphic Trainer" }, sessionClassType: "TRIALCLASS", subject: "Video Editing Basics", startDate: "2026-01-25", startTime: ["09:00"], endTime: ["10:00"], classMode: "Online", showJoin: true, scheduleStatus: "Scheduled" },
  { _id: "sample-10", classId: "INDL UX-A1", teacher: { teacherName: "Arjun Kumar" }, course: { courseName: "Graphic Design" }, sessionClassType: "ONETOONE", subject: "Video Editing Basics", startDate: "2026-01-25", startTime: ["11:00"], endTime: ["12:00"], classMode: "Online", showJoin: true, scheduleStatus: "Rescheduled", batchName: "Batch UX-A1", duration: "1 Hour", platform: "Google Meet", meetingLink: "meet.google.com/abc-defg-hij", description: "Introduction to video editing tools and basic editing techniques.", firstSchedule: { classMode: "Online", startDate: "2026-01-24", startTime: ["09:00"], endTime: ["10:00"], duration: "1 Hour", platform: "Google Meet", meetingLink: "meet.google.com/abc-defg-hij" }, rescheduleReason: "Teacher Unavailable", studentInfo: { name: "Arjun Kumar", id: "TCH-1001", status: "Present", program: "UI/UX Design", email: "arjunkumar@academy.com", phone: "+1 98765 43210" } },
];

const sampleCompletedSchedules: SampleSchedule[] = [
  {
    ...sampleSchedules[0],
    _id: "completed-group-1",
    classId: "GRP UX-A1",
    startDate: "2026-01-25",
    scheduleStatus: "Completed",
  },
  {
    ...sampleSchedules[1],
    _id: "completed-one-to-one-1",
    classId: "CLS-001",
    teacher: { teacherName: "Arjun Kumar" },
    course: { courseName: "Graphic Design" },
    subject: "Video Editing",
    startDate: "2026-01-25",
    description: "Introduction to video editing tools and basic editing techniques.",
    scheduleStatus: "Completed",
  },
];

const sampleCancelledSchedules: SampleSchedule[] = [
  {
    ...sampleSchedules[5],
    _id: "cancelled-group-1",
    classId: "CLS-001",
    batchName: "Batch UX-A1",
    course: { courseName: "Graphic Design" },
    subject: "Video Editing",
    startDate: "2026-01-25",
    startTime: ["11:00"],
    endTime: ["12:00"],
    classMode: "Online",
    duration: "1 Hour",
    platform: "Google Meet",
    meetingLink: "meet.google.com/abc-defg-hij",
    description: "Introduction to video editing tools and basic editing techniques.",
    attendanceCount: 34,
    totalStudents: 34,
    students: [
      { name: "Brandon Brodrie", id: "TCH-1001", status: "Present" },
      { name: "Brandon Brodrie", id: "TCH-1002", status: "Present" },
      { name: "Brandon Brodrie", id: "TCH-1003", status: "Present" },
      { name: "Brandon Brodrie", id: "TCH-1004", status: "Present" },
    ],
    cancellationReason: "Teacher Unavailable",
    scheduleStatus: "Cancelled",
  },
  {
    ...sampleSchedules[6],
    _id: "cancelled-one-to-one-1",
    classId: "CLS-001",
    batchName: "Batch UX-A1",
    course: { courseName: "Graphic Design" },
    subject: "Video Editing",
    startDate: "2026-01-25",
    startTime: ["11:00"],
    endTime: ["12:00"],
    classMode: "Online",
    duration: "1 Hour",
    platform: "Google Meet",
    meetingLink: "meet.google.com/abc-defg-hij",
    description: "Introduction to video editing tools and basic editing techniques.",
    cancellationReason: "Teacher Unavailable",
    scheduleStatus: "Cancelled",
  },
];

const sampleAttendanceStudents: SampleStudent[] = [
  { name: "Brandon Brodrie", id: "TCH-1001", status: "Present" },
  { name: "Brandon Brodrie", id: "TCH-1002", status: "Present" },
  { name: "Brandon Brodrie", id: "TCH-1003", status: "Present" },
  { name: "Brandon Brodrie", id: "TCH-1004", status: "Absent" },
];

const sampleOneToOneStudent: SampleStudent = {
  name: "Arjun Kumar",
  id: "TCH-1001",
  status: "Present",
  program: "UI/UX Design",
  email: "arjunkumar@academy.com",
  phone: "+1 98765 43210",
};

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
    ? label.toLowerCase().replace(/\b\w/g, (character) => character.toUpperCase())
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

type ClassDetail = { label: string; value?: string };

const ClassDetailsGrid = ({ items }: { items: ClassDetail[] }) => (
  <dl className="grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3">
    {items.map(({ label, value }) => (
      <div key={label} className="min-w-0">
        <dt className="text-[10px] text-[#64748B]">{label}</dt>
        <dd
          className={`mt-1 break-words text-[11px] font-medium ${
            label === "Meeting Link" ? "text-[#4568DA]" : "text-[#17243E]"
          }`}
        >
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
  children: React.ReactNode;
}) => (
  <section className="rounded-lg border border-[#E8EBF1] p-3">
    <h3 className="mb-3 text-[11px] font-medium text-[#17243E]">{title}</h3>
    {children}
  </section>
);

const StudentInfoCard = ({ student }: { student: SampleStudent }) => (
  <ClassDetailSection title="Student Information">
    <div className="flex flex-wrap items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E3EEFF] text-xs font-semibold text-[#3D6CE5]">
        {student.name
          .split(" ")
          .map((part) => part[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold text-[#17243E]">
            {student.name}
          </span>
          <span className="rounded-full bg-[#E7F7EC] px-2 py-0.5 text-[9px] text-[#32924B]">
            {student.status}
          </span>
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-[#64748B]">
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
}: {
  students: SampleStudent[];
  attendanceCount?: number;
  totalStudents?: number;
}) => (
  <ClassDetailSection title="Student Attendance List">
    <div className="mb-3 text-right text-[10px] text-[#4568DA]">
      Number Of Student: {attendanceCount ?? students.length}
      {totalStudents ? ` / ${totalStudents}` : ""}
    </div>
    <div className="space-y-2">
      {students.map((student) => (
        <div
          key={student.id}
          className="flex items-center gap-2 text-[10px] text-[#26354D]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#CDEBFA] text-[8px] font-semibold text-[#42627A]">
            {student.name
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block">{student.name}</span>
            <span className="text-[8px] text-[#64748B]">{student.id}</span>
          </span>
          <span
            className={
              student.status === "Present" ? "text-[#32924B]" : "text-[#D04444]"
            }
          >
            {student.status}
          </span>
        </div>
      ))}
    </div>
  </ClassDetailSection>
);

type DemoFeedback = (typeof demoFeedbacks)[number];

const FeedbackCommentCard = ({ feedback }: { feedback: DemoFeedback }) => (
  <article className="rounded-lg border border-[#E8EBF1] p-3">
    <div className="flex items-start gap-2">
      <Image
        src="/assets/images/student-profile1.png"
        alt={feedback.studentName}
        width={32}
        height={32}
        className="h-8 w-8 shrink-0 rounded-full object-cover"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2">
          <span className="text-[11px] font-medium text-[#17243E]">
            {feedback.studentName}
          </span>
          <span className="text-[8px] text-[#64748B]">
            {feedback.studentId} · {feedback.date}
          </span>
        </div>
        <p className="mt-2 text-[9px] text-[#64748B]">What did you like</p>
        <p className="mt-1 text-[10px] leading-4 text-[#26354D]">
          {feedback.feedback}
        </p>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1 text-[9px] text-[#26354D]">
        <FaStar className="h-3 w-3 text-[#FAAB3C]" />
        {feedback.rating}/5
      </span>
    </div>
  </article>
);

const ManageTeacher: React.FC = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "teachers" | "scheduled" | "completed" | "cancelled" | "feedback"
  >("teachers");
  const scheduledClasses = sampleSchedules;
  const completedClasses = sampleCompletedSchedules;
  const cancelledClasses = sampleCancelledSchedules;
  // Active filters (applied)
  const [filterName, setFilterName] = useState("");
  const [filterLevel, setFilterLevel] = useState("");
  const [filterCourse, setFilterCourse] = useState("");
  
  // Temporary filters (for input)
  const [tempFilterName, setTempFilterName] = useState("");
  const [tempFilterLevel, setTempFilterLevel] = useState("");
  const [tempFilterCourse, setTempFilterCourse] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [searchQuery, setSearchQuery] = useState("");
  const [applicants, setApplicants] = useState<any[]>([]);
  const [scheduleFilterOpen, setScheduleFilterOpen] = useState(false);
  const [scheduleFromDate, setScheduleFromDate] = useState("");
  const [scheduleToDate, setScheduleToDate] = useState("");
  const [scheduleCourse, setScheduleCourse] = useState("");
  const [scheduleStatus, setScheduleStatus] = useState("");
  const [openClassActionId, setOpenClassActionId] = useState<string | null>(null);
  const [openTeacherActionId, setOpenTeacherActionId] = useState<string | null>(null);
  const [selectedClassDetails, setSelectedClassDetails] =
    useState<SampleSchedule | null>(null);
  const [openFeedbackActionId, setOpenFeedbackActionId] = useState<string | null>(null);
  const [selectedFeedbackDetails, setSelectedFeedbackDetails] = useState<
    (typeof demoFeedbacks)[number] | null
  >(null);

  // Reset filters
  const handleResetFilters = () => {
    setFilterName("");
    setFilterLevel("");
    setFilterCourse("");
    setTempFilterName("");
    setTempFilterLevel("");
    setTempFilterCourse("");
    setFilter(false);
  };

  // Apply filters
  const handleApplyFilters = () => {
    setFilterName(tempFilterName);
    setFilterLevel(tempFilterLevel);
    setFilterCourse(tempFilterCourse);
    setCurrentPage(1); // Reset to first page when applying filters
    setFilter(false);
  };

  // Initialize temp filters when opening filter modal
  const handleOpenFilter = () => {
    setTempFilterName(filterName);
    setTempFilterLevel(filterLevel);
    setTempFilterCourse(filterCourse);
    setFilter(true);
  };

  const [Filter, setFilter] = useState(false);

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("SupervisorAuthToken")
            : null;

        if (!token) {
          console.error("❌ SupervisorAuthToken not found");
          return;
        }
        const response = await fetch(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.APPLICANTS.GET_LIST}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "appliation/json",
            },
          }
        );
        if (!response.ok) {
  throw new Error(`Failed to fetch teachers (${response.status})`);
}

const data = await response.json();

        console.log("Fetched data:", data);
        const teachers = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.applicants)
          ? data.applicants
          : [];
        setApplicants(teachers);

      } catch (error) {
        console.error("Error fetching teachers:", error);
      }
    };


    fetchTeachers();

  }, []);

  const filteredApplicants = applicants.filter((teacher) => {
    const name = `${teacher.candidateFirstName || ""} ${teacher.candidateLastName || ""}`;
    const matchesSearch = `${name} ${teacher.candidateEmail || ""} ${teacher.positionApplied || ""}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesName = name.toLowerCase().includes(filterName.toLowerCase());
    const matchesRating = !filterLevel || String(teacher.overallRating || 0) === filterLevel;
    const matchesPosition = !filterCourse || teacher.positionApplied === filterCourse;

    return matchesSearch && matchesName && matchesRating && matchesPosition;
  });

  const filteredScheduledClasses = scheduledClasses.filter((schedule) => {
    const teacherName = schedule.teacher?.teacherName || "";
    const courseName = schedule.course?.courseName || "";
    const classId = schedule.classId || schedule._id || "";
    const status = schedule.scheduleStatus || "";
    const startDate = schedule.startDate ? new Date(schedule.startDate) : null;
    const matchesCourse =
      !scheduleCourse ||
      courseName.toLowerCase() === scheduleCourse.toLowerCase();
    const matchesStatus =
      !scheduleStatus ||
      status.toLowerCase() === scheduleStatus.toLowerCase();
    const matchesFromDate =
      !scheduleFromDate ||
      (startDate ? startDate >= new Date(`${scheduleFromDate}T00:00:00`) : false);
    const matchesToDate =
      !scheduleToDate ||
      (startDate ? startDate <= new Date(`${scheduleToDate}T23:59:59`) : false);

    const matchesSearch = `${teacherName} ${classId} ${courseName} ${status}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    return (
      matchesSearch &&
      matchesCourse &&
      matchesStatus &&
      matchesFromDate &&
      matchesToDate
    );
  });

  const filterClassTab = (classes: any[]) =>
    classes.filter((schedule) => {
      const teacherName = schedule.teacher?.teacherName || "";
      const courseName = schedule.course?.courseName || "";
      const classId = schedule.classId || schedule._id || "";
      const status = schedule.scheduleStatus || "";
      const startDate = schedule.startDate ? new Date(schedule.startDate) : null;

      const matchesSearch =
        `${teacherName} ${classId} ${courseName} ${status}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      const matchesCourse =
        !scheduleCourse ||
        courseName.toLowerCase() === scheduleCourse.toLowerCase();
      const matchesStatus =
        !scheduleStatus ||
        status.toLowerCase() === scheduleStatus.toLowerCase();
      const matchesFromDate =
        !scheduleFromDate ||
        (startDate
          ? startDate >= new Date(`${scheduleFromDate}T00:00:00`)
          : false);
      const matchesToDate =
        !scheduleToDate ||
        (startDate
          ? startDate <= new Date(`${scheduleToDate}T23:59:59`)
          : false);

      return (
        matchesSearch &&
        matchesCourse &&
        matchesStatus &&
        matchesFromDate &&
        matchesToDate
      );
    });

  const filteredCompletedClasses = filterClassTab(completedClasses);
  const filteredCancelledClasses = filterClassTab(cancelledClasses);
  const filteredFeedbacks = demoFeedbacks.filter((item) =>
    `${item.id} ${item.review} ${item.teacher} ${item.feedback} ${item.className} ${item.courseType}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );
  const pageSize = 10;
  const activeClassClasses =
    activeTab === "completed"
      ? filteredCompletedClasses
      : activeTab === "cancelled"
      ? filteredCancelledClasses
      : filteredScheduledClasses;
  const currentClassClasses = activeClassClasses.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );
  const currentFeedbacks = filteredFeedbacks.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const activeFilteredItems =
    activeTab === "teachers"
      ? filteredApplicants
      : activeTab === "feedback"
      ? filteredFeedbacks
      : activeClassClasses;
  const totalPages = Math.max(1, Math.ceil(activeFilteredItems.length / pageSize));
  const currentApplicants = filteredApplicants.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );
 
  const selectedClassType = formatClassType(
    selectedClassDetails?.sessionClassType || selectedClassDetails?.classType
  );
  const selectedClassStatus = String(
    selectedClassDetails?.scheduleStatus || ""
  ).toLowerCase();
  const selectedIsGroup = selectedClassType.toLowerCase() === "group class";
  const selectedIsOneToOne = selectedClassType.toLowerCase() === "one to one";
  const selectedIsOngoing = selectedClassStatus === "ongoing";
  const selectedIsScheduled = selectedClassStatus === "scheduled";
  const selectedIsRescheduled = selectedClassStatus.includes("resched");
  const selectedIsCompleted = selectedClassStatus === "completed";
  const selectedIsCancelled = selectedClassStatus === "cancelled";

  const handleViewTeacherSchedule = (teacherId: string) => {
    if (!teacherId) {
      console.error("Teacher ID is undefined.");
      return;
    }
    localStorage.setItem("supervisormanageTeacherId", teacherId);
    console.log("Teacher ID:", teacherId);
    router.push(`/modules/users/supervisor/ui/teachers/teacherdetails?teacherId=${teacherId}`);
  };

 

return (
  <BaseLayout3>
    <SupervisorHeader currentSection="Teacher's List" />

    <div className="flex min-h-screen bg-[#E7EAF6] dark:bg-[#252525]">
      <div className="flex-1 min-w-0 p-1">

        {/* Top Navigation Tabs */}
        <div className="flex items-center gap-7 px-3 mb-3 overflow-x-auto whitespace-nowrap">
          <button
  onClick={() => {
    setActiveTab("teachers");
    setCurrentPage(1);
  }}
  className={`relative text-[13px] font-medium pb-1 ${
    activeTab === "teachers"
      ? "text-[#576CBC] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[3.5px] after:bg-[#576CBC] after:rounded-full"
      : "text-[#010E30] dark:text-white"
  }`}
>
  Teachers
</button>

          <button
            onClick={() => {
              setActiveTab("scheduled");
              setCurrentPage(1);
            }}
            className={`relative text-[13px] font-medium pb-1 ${
              activeTab === "scheduled"
                ? "text-[#576CBC] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[3.5px] after:bg-[#576CBC] after:rounded-full"
                : "text-[#010E30] dark:text-white"
            }`}
          >
            Scheduled Classes ({scheduledClasses.length})
          </button>

          <button
            onClick={() => {
              setActiveTab("completed");
              setCurrentPage(1);
            }}
            className={`relative text-[13px] font-medium pb-1 ${
              activeTab === "completed"
                ? "text-[#576CBC] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[3.5px] after:bg-[#576CBC] after:rounded-full"
                : "text-[#010E30] dark:text-white"
            }`}
          >
            Completed Classes ({completedClasses.length})
          </button>

          <button
            onClick={() => {
              setActiveTab("cancelled");
              setCurrentPage(1);
            }}
            className={`relative text-[13px] font-medium pb-1 ${
              activeTab === "cancelled"
                ? "text-[#576CBC] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[3.5px] after:bg-[#576CBC] after:rounded-full"
                : "text-[#010E30] dark:text-white"
            }`}
          >
            Cancelled ({cancelledClasses.length})
          </button>

          <button
            onClick={() => {
              setActiveTab("feedback");
              setCurrentPage(1);
            }}
            className={`relative text-[13px] font-medium pb-1 ${
              activeTab === "feedback"
                ? "text-[#576CBC] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[3.5px] after:bg-[#576CBC] after:rounded-full"
                : "text-[#010E30] dark:text-white"
            }`}
          >
            Feedback
          </button>
        </div>

        {/* Main Teachers Container */}
        <div className="bg-[#f2f3fa] dark:bg-[#343434] rounded-xl shadow-sm p-3">

          {/* Header and Search */}
          <div
            className={
              activeTab === "scheduled" ||
              activeTab === "completed" ||
              activeTab === "cancelled" ||
              activeTab === "feedback"
                ? "grid grid-cols-3 w-full h-[52px] bg-white dark:bg-[#292929] rounded-t-lg overflow-hidden"
                : "flex flex-wrap justify-between items-center gap-3 mb-3"
            }
          >
            {activeTab === "teachers" && (
              <h2 className="text-[15px] font-medium text-[#010E30] dark:text-white">
                Teachers List
              </h2>
            )}

            {activeTab === "scheduled" ||
            activeTab === "completed" ||
            activeTab === "cancelled" ||
            activeTab === "feedback" ? (
              <>
                <div className="flex items-center w-full h-full px-4">
                  <Search className="w-4 h-4 text-[#52698F] shrink-0" />
                  <input
                    type="text"
                    placeholder="Search by keyword"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full ml-2 text-[13px] outline-none bg-transparent text-[#010E30] dark:text-white placeholder:text-[#A3A3A3]"
                  />
                </div>
                <button
                  onClick={() => setScheduleFilterOpen(true)}
                  className="flex items-center justify-left gap-2 w-full h-full px-4 border-l border-[#EEF0F5] dark:border-[#454545] text-[13px] text-[#A3A3A3] dark:text-white"
                >
                  <MdTune className="w-4 h-4" />
                  Filter
                  <ChevronDown className="w-3 h-3 ml-1" />
                </button>
                <div className="flex items-center justify-left w-full h-full px-5 border-l border-[#EEF0F5] dark:border-[#454545] text-[13px] text-[#242424] dark:text-white">
                  Showing{" "}
                  {activeTab === "feedback"
                    ? currentFeedbacks.length
                    : currentClassClasses.length}{" "}
                  Of{" "}
                  {activeTab === "feedback"
                    ? filteredFeedbacks.length
                    : activeClassClasses.length}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-2 bg-white dark:bg-[#292929] rounded-lg px-3 py-2.5 w-[190px]">
                  <Search className="w-3.5 h-3.5 text-[#52698F]" />
                  <input
                    type="text"
                    placeholder="Search by keyword"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full text-[10px] outline-none bg-transparent text-[#010E30] dark:text-white placeholder:text-gray-400"
                  />
                </div>
                <button
                  onClick={handleOpenFilter}
                  className="flex items-center gap-2 bg-white dark:bg-[#292929] rounded-lg px-4 py-2.5 text-[11px] text-[#010E30] dark:text-white"
                >
                  <MdTune className="w-4 h-4" />
                  Filter
                </button>
                <button
                  className="flex items-center gap-2 bg-white dark:bg-[#292929] rounded-lg px-3 py-2.5 text-[11px] text-[#010E30] dark:text-white"
                >
                  All Subjects
                  <ChevronDown className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          {/* Filter Popup */}
          {Filter && (
            <div className="fixed inset-0 z-50 bg-black/40 flex justify-center items-center">

              <div className="bg-white dark:bg-[#252525] p-6 rounded-lg w-[350px] relative">

                <button
                  className="absolute top-2 right-3 text-gray-400 text-xl"
                  onClick={() => setFilter(false)}
                >
                  &times;
                </button>

                <h2 className="text-lg font-semibold mb-4 dark:text-white">
                  Filter by
                </h2>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 dark:text-white">
                    Name
                  </label>

                  <input
                    type="text"
                    value={tempFilterName}
                    onChange={(e) => setTempFilterName(e.target.value)}
                    placeholder="Search by teacher name"
                    className="w-full border rounded-md p-2 text-xs dark:bg-[#343434] dark:text-white"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 dark:text-white">
                    Rating
                  </label>

                  <select
                    value={tempFilterLevel}
                    onChange={(e) => setTempFilterLevel(e.target.value)}
                    className="w-full border rounded-md p-2 text-xs dark:bg-[#343434] dark:text-white"
                  >
                    <option value="">All Ratings</option>
                    {[1, 2, 3, 4, 5].map((level) => (
                      <option key={level} value={level}>
                        {level} / 5
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 dark:text-white">
                    Position
                  </label>

                  <select
                    value={tempFilterCourse}
                    onChange={(e) => setTempFilterCourse(e.target.value)}
                    className="w-full border rounded-md p-2 text-xs dark:bg-[#343434] dark:text-white"
                  >
                    <option value="">All Positions</option>
                    <option value="Quran Teacher">Quran Teacher</option>
                    <option value="Arabic Teacher">Arabic Teacher</option>
                    <option value="Islamic Teacher">Islamic Teacher</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    onClick={handleResetFilters}
                    className="px-4 py-1 rounded-md border border-[#576CBC] text-[#576CBC] text-sm"
                  >
                    Reset
                  </button>

                  <button
                    onClick={handleApplyFilters}
                    className="px-4 py-1 rounded-md bg-[#576CBC] text-white text-sm"
                  >
                    Submit
                  </button>
                </div>

              </div>
            </div>
          )}

          {scheduleFilterOpen && (
            <div className="fixed inset-0 z-50 bg-black/40 flex justify-center items-center">
              <div className="bg-white dark:bg-[#252525] p-6 rounded-lg w-[350px] relative">
                <button
                  className="absolute top-2 right-3 text-gray-400 text-xl"
                  onClick={() => setScheduleFilterOpen(false)}
                >
                  &times;
                </button>

                <h2 className="text-lg font-semibold mb-4 dark:text-white">
                  Filter scheduled classes
                </h2>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 dark:text-white">
                    Date range
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={scheduleFromDate}
                      onChange={(e) => setScheduleFromDate(e.target.value)}
                      className="w-1/2 border rounded-md p-2 text-xs dark:bg-[#343434] dark:text-white"
                    />
                    <input
                      type="date"
                      value={scheduleToDate}
                      onChange={(e) => setScheduleToDate(e.target.value)}
                      className="w-1/2 border rounded-md p-2 text-xs dark:bg-[#343434] dark:text-white"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 dark:text-white">
                    Course
                  </label>
                  <select
                    value={scheduleCourse}
                    onChange={(e) => setScheduleCourse(e.target.value)}
                    className="w-full border rounded-md p-2 text-xs dark:bg-[#343434] dark:text-white"
                  >
                    <option value="">All Courses</option>
                    <option value="Islamic Studies">Islamic Studies</option>
                    <option value="Quran">Quran</option>
                    <option value="Arabic">Arabic</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 dark:text-white">
                    Status
                  </label>
                  <select
                    value={scheduleStatus}
                    onChange={(e) => setScheduleStatus(e.target.value)}
                    className="w-full border rounded-md p-2 text-xs dark:bg-[#343434] dark:text-white"
                  >
                    <option value="">All Statuses</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Re-scheduled">Re-scheduled</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Ready to Start">Ready to Start</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => {
                      setScheduleFromDate("");
                      setScheduleToDate("");
                      setScheduleCourse("");
                      setScheduleStatus("");
                      setCurrentPage(1);
                    }}
                    className="px-4 py-1 rounded-md border border-[#576CBC] text-[#576CBC] text-sm"
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => {
                      setCurrentPage(1);
                      setScheduleFilterOpen(false);
                    }}
                    className="px-4 py-1 rounded-md bg-[#576CBC] text-white text-sm"
                  >
                    Submit
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "feedback" ? (
            <div className="w-full overflow-x-auto rounded-b-lg dark:bg-[#292929]">
              <table className="w-full min-w-[950px] table-fixed border-collapse">
                <thead>
                  <tr className="bg-[#526D96] text-left text-[11px] text-white dark:bg-[#3F5278]">
                    <th className="w-[11%] px-3 py-3 font-medium">Class Id</th>
                    <th className="w-[18%] px-3 py-3 font-medium">Review</th>
                    <th className="w-[10%] px-2 py-3 font-medium">Teacher Name</th>
                    <th className="w-[28%] px-3 py-3 font-medium">Feedback</th>
                    <th className="w-[19%] px-3 py-3 font-medium">Class</th>
                    <th className="w-[9%] px-3 py-3 font-medium">Rating</th>
                    <th className="w-[5%] px-3 py-3 text-center font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {currentFeedbacks.length ? (
                    currentFeedbacks.map((item, index) => (
                      <tr
                        key={`${item.id}-${index}`}
                        className="text-[11px] text-[#010E30] dark:text-white bg-white dark:bg-[#292929]"
                      >
                        <td className="whitespace-nowrap px-3 py-3">{item.id}</td>
                        <td className="px-3 py-3">
                          {item.classType === "ONETOONE" ? (
                            <div className="flex items-center gap-2 whitespace-nowrap">
                              <Image
                                src="/assets/images/student-profile1.png"
                                alt={item.studentName}
                                width={32}
                                height={32}
                                className="h-8 w-8 rounded-full object-cover"
                              />
                              <span className="font-medium">{item.studentName}</span>
                            </div>
                          ) : (
                            <div className="flex -space-x-2">
                              {["#E8A17D", "#5A78A8", "#D9A86C", "#83A7A1", "#C4C4C4"].map(
                                (color, avatarIndex) => (
                                  <span
                                    key={avatarIndex}
                                    className="h-8 w-8 rounded-full border-2 border-white dark:border-[#2D2D2D]"
                                    style={{ backgroundColor: color }}
                                  />
                                )
                              )}
                            </div>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-2 py-3 font-semibold text-[#010E30] dark:text-white">{item.teacher}</td>
                        <td className="px-3 py-3 leading-4">{item.feedback}</td>
                        <td className="px-3 py-3">
                          <div className="font-semibold text-[#18120F] dark:text-white">{item.className}</div>
                          <div className="mt-1 text-[10px] text-[#6B6B6B] dark:text-gray-400">
                            {item.date} · {item.courseType}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <FaStar
                                key={star}
                                className={`h-3 w-3 ${
                                  item.rating >= star
                                    ? "text-[#FAAB3C]"
                                    : "text-gray-300 dark:text-gray-600"
                                }`}
                              />
                            ))}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <div className="relative inline-block">
                            <button
                              type="button"
                              title="Feedback actions"
                              aria-label={`Actions for feedback from ${item.teacher}`}
                              aria-expanded={openFeedbackActionId === `${item.id}-${index}`}
                              onClick={() => {
                                const feedbackId = `${item.id}-${index}`;
                                setOpenFeedbackActionId(
                                  openFeedbackActionId === feedbackId ? null : feedbackId
                                );
                              }}
                              className="p-1 text-[#5F6368] hover:text-[#576CBC] dark:text-gray-300 dark:hover:text-[#9aabef]"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>
                            {openFeedbackActionId === `${item.id}-${index}` && (
                              <div className="absolute right-0 top-full z-20 mt-1 w-32 rounded-md border border-gray-200 bg-white py-1 text-left shadow-lg dark:border-gray-600 dark:bg-[#252525]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedFeedbackDetails(item);
                                    setOpenFeedbackActionId(null);
                                  }}
                                  className="block w-full px-2 py-2 text-xs text-[#010E30] hover:bg-gray-100 dark:text-white dark:hover:bg-[#343434]"
                                >
                                  View Details
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setOpenFeedbackActionId(null)}
                                  className="block w-full px-2 py-2 text-xs text-[#de0000] hover:bg-gray-100 dark:text-white dark:hover:bg-[#343434]"
                                >
                                  Cancel
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-xs text-gray-500">
                        No feedback found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : activeTab === "scheduled" ||
          activeTab === "completed" ||
          activeTab === "cancelled" ? (
            <div className="w-full overflow-x-auto rounded-b-lg">
              <table className="w-full min-w-[950px] border-collapse">
                <thead>
                  <tr className="bg-[#526D96] text-white text-[10px] text-left">
                    <th className="px-3 py-3 font-medium">Class Id</th>
                    <th className="px-3 py-3 font-medium">Teacher</th>
                    <th className="px-3 py-3 font-medium">Course Name</th>
                    <th className="px-3 py-3 font-medium">Class Type</th>
                    <th className="px-3 py-3 font-medium">Class Topic</th>
                    <th className="px-3 py-3 font-medium">Date</th>
                    <th className="px-3 py-3 font-medium">Time</th>
                    <th className="px-3 py-3 font-medium">Type</th>
                    {activeTab === "scheduled" && (
                      <th className="px-3 py-3 font-medium">Link</th>
                    )}
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-3 py-3 font-medium text-center">
                    Action
                  </th>
                  </tr>
                </thead>
                <tbody>
                  {currentClassClasses.length > 0 ? (
                    currentClassClasses.map((schedule, index) => {
                      const startTimes = Array.isArray(schedule.startTime)
                        ? schedule.startTime
                        : schedule.startTime
                        ? [schedule.startTime]
                        : [];
                      const endTimes = Array.isArray(schedule.endTime)
                        ? schedule.endTime
                        : schedule.endTime
                        ? [schedule.endTime]
                        : [];
                      const times = startTimes.length
                        ? startTimes.map(
                            (start: string, timeIndex: number) =>
                              `${formatScheduleTime(start)} - ${formatScheduleTime(endTimes[timeIndex])}`
                          )
                        : [];
                      const status = schedule.scheduleStatus || "Scheduled";
                      const classType = formatClassType(
                        schedule.sessionClassType ||
                          schedule.classType ||
                          schedule.classTypeName
                      );
                      const deliveryModeValue =
                        schedule.classMode ||
                        schedule.teachingMode ||
                        schedule.mode ||
                        schedule.type;
                      const deliveryMode = Array.isArray(deliveryModeValue)
                        ? deliveryModeValue[0]
                        : deliveryModeValue;
                      const teacherName =
                        schedule.teacher?.teacherName ||
                        [
                          schedule.teacher?.candidateFirstName,
                          schedule.teacher?.candidateLastName,
                        ]
                          .filter(Boolean)
                          .join(" ");

                      return (
                        <tr
                          key={schedule._id}
                          className={`text-[10px] text-[#010E30] dark:text-white ${
                            index % 2 === 0
                              ? "bg-white dark:bg-[#343434]"
                              : "bg-[#F5F5F5] dark:bg-[#2D2D2D]"
                          }`}
                        >
                          <td className="px-3 py-3 whitespace-nowrap">
                            {schedule.classId || schedule._id || "-"}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            {teacherName || "-"}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            {schedule.course?.courseName || "-"}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            {classType}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            {schedule.subject ||
                              schedule.classTopic ||
                              schedule.topic ||
                              "-"}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            {formatScheduleDate(schedule.startDate)}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            {times.length ? times.join(", ") : "-"}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            {deliveryMode ? (
                              <span
                                className={
                                  String(deliveryMode).toLowerCase() === "offline"
                                    ? "font-medium text-[#00A63E]"
                                    : "font-medium text-[#576CBC]"
                                }
                              >
                                {String(deliveryMode)
                                  .toLowerCase()
                                  .replace(/\b\w/g, (character) =>
                                    character.toUpperCase()
                                  )}
                              </span>
                            ) : (
                              "-"
                            )}
                          </td>
                          {activeTab === "scheduled" && (
                            <td className="px-3 py-3 whitespace-nowrap">
                              {schedule.classLink ? (
                                <a
                                  href={schedule.classLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[#143DBC] hover:underline"
                                >
                                  <Link2 className="h-3 w-3" aria-hidden="true" />
                                  Join
                                </a>
                              ) : schedule.showJoin ? (
                                <span className="inline-flex items-center gap-1 text-[#143DBC]">
                                  <Link2 className="h-3 w-3" aria-hidden="true" />
                                  Join
                                </span>
                              ) : (
                                "-"
                              )}
                            </td>
                          )}
                          <td className="px-3 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex px-3 py-1 rounded-md text-[9px] font-medium ${
                                status.toLowerCase() === "ongoing" ||
                                status.toLowerCase() === "completed"
                                  ? "bg-[#ECFDF3] text-green-700"
                                  : status.toLowerCase().includes("resched")
                                  ? "bg-[#E4E4E4] text-[#343E59]"
                                  : status.toLowerCase() === "cancelled"
                                  ? "bg-[#FCECEC] text-red-500"
                                  : "bg-[#F3F6FF] text-[#576CBC]"
                              }`}
                            >
                              {status}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-center">
                            <div className="relative inline-block">
                              <button
                                type="button"
                                title="Class actions"
                                aria-label={`Actions for class ${schedule.classId || schedule._id}`}
                                aria-expanded={openClassActionId === schedule._id}
                                onClick={() =>
                                  setOpenClassActionId(
                                    openClassActionId === schedule._id
                                      ? null
                                      : schedule._id
                                  )
                                }
                                className="p-1 text-gray-500 hover:text-[#576CBC]"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>
                              {openClassActionId === schedule._id && (
                                <div className="absolute right-0 top-full z-20 mt-1 w-32 rounded-md border border-gray-200 bg-white py-1 text-left shadow-lg dark:border-gray-600 dark:bg-[#252525]">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedClassDetails(schedule);
                                      setOpenClassActionId(null);
                                    }}
                                    className="block w-full px-2 py-2 text-xs text-[#010E30] hover:bg-gray-100 dark:text-white dark:hover:bg-[#343434]"
                                  >
                                    View Details
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setOpenClassActionId(null)}
                                    className="block w-full px-2 py-2 text-xs text-[#de0000] hover:bg-gray-100 dark:text-white dark:hover:bg-[#343434]"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={activeTab === "scheduled" ? 11 : 10}
                        className="text-center py-10 text-gray-500 text-xs"
                      >
                        No {activeTab} classes found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
          /* Teachers Table */
          <div className="w-full overflow-x-auto rounded-b-lg rounded-t-[2px]">

            <table className="w-full border-collapse">

              {/* Table Header */}
              <thead>
                <tr className="bg-[#526D96] text-white text-[11px] text-left">

                  <th className="px-3 py-3 font-medium">
                    Teacher Name
                  </th>

                  <th className="px-3 py-3 font-medium">
                    Position
                  </th>

                  <th className="px-3 py-3 font-medium">
                    Employment Type
                  </th>

                  <th className="px-3 py-3 font-medium">
                    Rating
                  </th>

                  <th className="px-3 py-3 font-medium">
                    Assigned Students
                  </th>

                  <th className="px-3 py-3 font-medium">
                    Classes Scheduled
                  </th>

                  <th className="px-3 py-3 font-medium">
                    Email id
                  </th>

                  <th className="px-3 py-3 font-medium">
                    Attendance Status
                  </th>

                  <th className="px-3 py-3 font-medium text-center">
                    Action
                  </th>

                </tr>
              </thead>

              {/* Table Body */}
              <tbody>

                {currentApplicants.length > 0 ? (
                  currentApplicants.map((teacher, index) => {

                    const rating = teacher.overallRating || 0;

                    return (
                      <tr
                        key={teacher._id}
                        className={`text-[11px] text-[#010E30] dark:text-white ${
                          index % 2 === 0
                            ? "bg-white dark:bg-[#343434]"
                            : "bg-[#F8F8F8] dark:bg-[#2D2D2D]"
                        }`}
                      >

                        {/* Teacher Name */}
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2 whitespace-nowrap">
                            <div className="relative flex h-[36px] w-[36px] shrink-0 items-end justify-center overflow-hidden rounded-full bg-[#B4E9FC]">
                              <Image
                                src="/assets/images/profileteacher.svg"
                                alt="Teacher"
                                width={36}
                                height={36}
                                className="h-[32px] w-[32px] object-contain object-bottom"
                              />
                            </div>

                            <span className="font-medium text-[11px]">
                              {teacher.candidateFirstName}{" "}
                              {teacher.candidateLastName}
                            </span>
                          </div>
                        </td>

                        {/* Position */}
                        <td className="px-3 py-2 whitespace-nowrap">
                          {teacher.positionApplied || "-"}
                        </td>

                        {/* Employment Type */}
                        <td className="px-3 py-2 whitespace-nowrap">
                          {teacher.employmentType || "-"}
                        </td>

                        {/* Rating */}
                        <td className="px-3 py-2 whitespace-nowrap">
                          <span className={
                            rating >= 3
                              ? "text-green-700"
                              : "text-red-500"
                          }>
                            {rating}
                          </span>
                          {" / 5"}
                        </td>

                        {/* Assigned Students */}
                        <td className="px-3 py-2">
                          {teacher.assignedStudents ?? "-"}
                        </td>

                        {/* Classes Scheduled */}
                        <td className="px-3 py-2">
                          {teacher.classesScheduled ?? "-"}
                        </td>

                        {/* Email */}
                        <td className="px-3 py-2">
                          <span
                            className="block max-w-[150px] truncate"
                            title={teacher.candidateEmail}
                          >
                            {teacher.candidateEmail || "-"}
                          </span>
                        </td>

                        {/* Attendance Status */}
                        <td className="px-3 py-2">
                          <span
                            className={`inline-flex items-center justify-center min-w-[58px] px-3 py-1 rounded-md text-[9px] font-medium ${
                              teacher.attendanceStatus === "Present"
                                ? "bg-[#E8F9EF] text-green-700"
                                : teacher.attendanceStatus === "Absent"
                                ? "bg-[#FCECEC] text-red-500"
                                : "bg-[#FFF4E5] text-orange-600"
                            }`}
                          >
                            {teacher.attendanceStatus || "Pending"}
                          </span>
                        </td>

                        {/* Action */}
                        <td className="px-3 py-2 text-center">
                          <div className="relative inline-block">
                            <button
                              type="button"
                              title="Teacher actions"
                              aria-label={`Actions for teacher ${teacher.candidateFirstName || teacher._id}`}
                              aria-expanded={openTeacherActionId === teacher._id}
                              onClick={() =>
                                setOpenTeacherActionId(
                                  openTeacherActionId === teacher._id
                                    ? null
                                    : teacher._id
                                )
                              }
                              className="p-1 text-gray-500 hover:text-[#576CBC]"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {openTeacherActionId === teacher._id && (
                              <div className="absolute right-0 top-full z-20 mt-1 w-32 rounded-md border border-gray-200 bg-white py-1 text-left shadow-lg dark:border-gray-600 dark:bg-[#252525]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenTeacherActionId(null);
                                    handleViewTeacherSchedule(teacher._id);
                                  }}
                                  className="block w-full px-2 py-2 text-xs text-[#010E30] hover:bg-gray-100 dark:text-white dark:hover:bg-[#343434]"
                                >
                                  View Details
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setOpenTeacherActionId(null)}
                                  className="block w-full px-2 py-2 text-xs text-[#de0000] hover:bg-gray-100 dark:text-white dark:hover:bg-[#343434]"
                                >
                                  Cancel
                                </button>
                              </div>
                            )}
                          </div>
                        </td>

                      </tr>
                    );
                  })
                ) : (

                  <tr>
                    <td
                      colSpan={9}
                      className="text-center py-10 text-gray-500 text-xs"
                    >
                      No teachers found
                    </td>
                  </tr>

                )}

              </tbody>

            </table>
          </div>
          )}

        </div>

        {selectedClassDetails && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setSelectedClassDetails(null);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="class-details-title"
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-4 shadow-xl dark:bg-[#252525] sm:p-5"
            >
              <button
                type="button"
                aria-label="Close class details"
                onClick={() => setSelectedClassDetails(null)}
                className="absolute right-4 top-3 text-2xl text-gray-500 hover:text-gray-800 dark:hover:text-white"
              >
                &times;
              </button>
              <h2
                id="class-details-title"
                className="mb-4 text-sm font-semibold text-[#010E30] dark:text-white"
              >
                {selectedIsRescheduled
                  ? "Rescheduled Class Details"
                  : selectedIsCancelled
                  ? "Cancelled Class Details"
                  : selectedIsCompleted
                  ? "Completed Class Details"
                  : selectedIsOngoing
                  ? "Ongoing Class Details"
                  : selectedIsScheduled
                  ? "Scheduled Class Details"
                  : "Class Details"}
              </h2>
              {(() => {
                const detail = selectedClassDetails;
                const scheduledTime = detail.startTime
                  .map(
                    (start, index) =>
                      `${formatScheduleTime(start)} - ${formatScheduleTime(detail.endTime[index])}`
                  )
                  .join(", ");
                const commonClassInformation = [
                  { label: "Class ID", value: detail.classId },
                  { label: "Batch Name", value: detail.batchName || "Batch UX-A1" },
                  { label: "Course Name", value: detail.course.courseName },
                  { label: "Teacher Name", value: detail.teacher.teacherName },
                  { label: "Class Type", value: selectedClassType },
                  { label: "Class Topic", value: detail.subject },
                ];
                const completedClassInformation = [
                  { label: "Class ID", value: detail.classId },
                  { label: "Batch Name", value: detail.batchName || "Batch UX-A1" },
                  { label: "Course Name", value: detail.course.courseName },
                  { label: "Class Mode", value: detail.classMode },
                  { label: "Teacher Name", value: detail.teacher.teacherName },
                  { label: "Class Type", value: selectedClassType },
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
                  { label: "Class Type", value: selectedClassType },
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
                const attendanceStudents =
                  detail.students || sampleAttendanceStudents;
                const currentSchedule: ScheduleSnapshot = {
                  classMode: detail.classMode,
                  startDate: detail.startDate,
                  startTime: detail.startTime,
                  endTime: detail.endTime,
                  duration: detail.duration || "1 Hour",
                  platform: detail.platform || "Google Meet",
                  meetingLink:
                    detail.meetingLink ||
                    detail.classLink ||
                    "meet.google.com/abc-defg-hij",
                };
                const firstSchedule = detail.firstSchedule || currentSchedule;
                const scheduleSnapshotItems = (schedule: ScheduleSnapshot) => {
                  const dateTime = schedule.startTime
                    .map(
                      (start, index) =>
                        `${formatScheduleTime(start)} - ${formatScheduleTime(schedule.endTime[index])}`
                    )
                    .join(", ");
                  return [
                    { label: "Class Mode", value: schedule.classMode },
                    {
                      label: "Date & Time",
                      value: `${formatScheduleDate(schedule.startDate)} - ${dateTime}`,
                    },
                    { label: "Duration", value: schedule.duration },
                    { label: "Platform", value: schedule.platform },
                    { label: "Meeting Link", value: schedule.meetingLink },
                  ];
                };

                if (selectedIsGroup && selectedIsCancelled) {
                  return (
                    <div className="space-y-3">
                      <ClassDetailSection title="Class Information">
                        <ClassDetailsGrid items={cancelledClassInformation} />
                        <p className="mt-3 text-[10px] text-[#26354D]">
                          <span className="mb-1 block text-[#64748B]">Class Description</span>
                          {detail.description ||
                            "Introduction to video editing tools and basic editing techniques."}
                        </p>
                      </ClassDetailSection>
                      <ClassDetailSection title="Reason for Cancelling">
                        <p className="text-[10px] text-[#26354D]">
                          {detail.cancellationReason || "Teacher Unavailable"}
                        </p>
                      </ClassDetailSection>
                      <StudentAttendanceList
                        students={attendanceStudents}
                        attendanceCount={detail.attendanceCount ?? 34}
                      />
                    </div>
                  );
                }

                if (selectedIsOneToOne && selectedIsCancelled) {
                  return (
                    <div className="space-y-3">
                      <ClassDetailSection title="Class Information">
                        <ClassDetailsGrid items={cancelledClassInformation} />
                        <p className="mt-3 text-[10px] text-[#26354D]">
                          <span className="mb-1 block text-[#64748B]">Class Description</span>
                          {detail.description ||
                            "Introduction to video editing tools and basic editing techniques."}
                        </p>
                      </ClassDetailSection>
                      <ClassDetailSection title="Reason for Cancelling">
                        <p className="text-[10px] text-[#26354D]">
                          {detail.cancellationReason || "Teacher Unavailable"}
                        </p>
                      </ClassDetailSection>
                      <StudentInfoCard
                        student={detail.studentInfo || sampleOneToOneStudent}
                      />
                    </div>
                  );
                }

                if (selectedIsGroup && selectedIsCompleted) {
                  return (
                    <div className="space-y-3">
                      <ClassDetailSection title="Class Information">
                        <ClassDetailsGrid items={completedClassInformation} />
                        <p className="mt-3 text-[10px] text-[#26354D]">
                          <span className="mb-1 block text-[#64748B]">Class Description</span>
                          {detail.description ||
                            "Introduction to video editing tools and basic editing techniques."}
                        </p>
                      </ClassDetailSection>
                      <StudentAttendanceList
                        students={attendanceStudents}
                        attendanceCount={detail.attendanceCount ?? 12}
                        totalStudents={detail.totalStudents ?? 34}
                      />
                    </div>
                  );
                }

                if (selectedIsOneToOne && selectedIsCompleted) {
                  return (
                    <div className="space-y-3">
                      <ClassDetailSection title="Class Information">
                        <ClassDetailsGrid items={completedClassInformation} />
                        <p className="mt-3 text-[10px] text-[#26354D]">
                          <span className="mb-1 block text-[#64748B]">Class Description</span>
                          {detail.description ||
                            "Introduction to video editing tools and basic editing techniques."}
                        </p>
                      </ClassDetailSection>
                      <StudentInfoCard
                        student={detail.studentInfo || sampleOneToOneStudent}
                      />
                    </div>
                  );
                }

                if (selectedIsGroup && selectedIsRescheduled) {
                  return (
                    <div className="space-y-3">
                      <ClassDetailSection title="Class Information">
                        <ClassDetailsGrid items={commonClassInformation} />
                        <p className="mt-3 text-[10px] text-[#26354D]">
                          <span className="mb-1 block text-[#64748B]">Class Description</span>
                          {detail.description ||
                            "Introduction to video editing tools and basic editing techniques."}
                        </p>
                      </ClassDetailSection>
                      <div className="grid gap-3 md:grid-cols-2">
                        <ClassDetailSection title="First Schedule Information">
                          <ClassDetailsGrid
                            items={scheduleSnapshotItems(firstSchedule)}
                          />
                        </ClassDetailSection>
                        <ClassDetailSection title="Rescheduled Information">
                          <ClassDetailsGrid
                            items={[
                              ...scheduleSnapshotItems(currentSchedule),
                              {
                                label: "Reason for Rescheduling",
                                value:
                                  detail.rescheduleReason || "Teacher Unavailable",
                              },
                            ]}
                          />
                        </ClassDetailSection>
                      </div>
                      <StudentAttendanceList
                        students={attendanceStudents}
                        attendanceCount={detail.attendanceCount ?? 34}
                        totalStudents={detail.totalStudents}
                      />
                    </div>
                  );
                }

                if (selectedIsOneToOne && selectedIsRescheduled) {
                  return (
                    <div className="space-y-3">
                      <ClassDetailSection title="Class Information">
                        <ClassDetailsGrid items={commonClassInformation} />
                        <p className="mt-3 text-[10px] text-[#26354D]">
                          <span className="mb-1 block text-[#64748B]">Class Description</span>
                          {detail.description ||
                            "Introduction to video editing tools and basic editing techniques."}
                        </p>
                      </ClassDetailSection>
                      <div className="grid gap-3 md:grid-cols-2">
                        <ClassDetailSection title="First Schedule Information">
                          <ClassDetailsGrid
                            items={scheduleSnapshotItems(firstSchedule)}
                          />
                        </ClassDetailSection>
                        <ClassDetailSection title="Rescheduled Information">
                          <ClassDetailsGrid
                            items={[
                              ...scheduleSnapshotItems(currentSchedule),
                              {
                                label: "Reason for Rescheduling",
                                value:
                                  detail.rescheduleReason || "Teacher Unavailable",
                              },
                            ]}
                          />
                        </ClassDetailSection>
                      </div>
                      <StudentInfoCard
                        student={detail.studentInfo || sampleOneToOneStudent}
                      />
                    </div>
                  );
                }

                if (selectedIsGroup && selectedIsOngoing) {
                  return (
                    <div className="space-y-3">
                      <ClassDetailSection title="Class Information">
                        <ClassDetailsGrid
                          items={[
                            { label: "Class ID", value: detail.classId },
                            { label: "Course Name", value: detail.course.courseName },
                            { label: "Class Mode", value: detail.classMode },
                            { label: "Class Type", value: selectedClassType },
                            { label: "Teacher Name", value: detail.teacher.teacherName },
                            { label: "Class Topic", value: detail.subject },
                            { label: "Date", value: formatScheduleDate(detail.startDate) },
                            { label: "Scheduled Time", value: scheduledTime },
                            { label: "Platform", value: detail.platform || "Google Meet" },
                            {
                              label: "Meeting Link",
                              value:
                                detail.meetingLink ||
                                detail.classLink ||
                                "meet.google.com/abc-defg-hij",
                            },
                          ]}
                        />
                        <p className="mt-3 text-[10px] text-[#26354D]">
                          <span className="mb-1 block text-[#64748B]">Class Description</span>
                          {detail.description ||
                            "Introduction to video editing tools and basic editing techniques."}
                        </p>
                      </ClassDetailSection>
                      <StudentAttendanceList
                        students={attendanceStudents}
                        attendanceCount={detail.attendanceCount ?? 12}
                        totalStudents={detail.totalStudents ?? 34}
                      />
                    </div>
                  );
                }

                if (selectedIsOneToOne && selectedIsOngoing) {
                  return (
                    <div className="space-y-3">
                      <ClassDetailSection title="Class Information">
                        <ClassDetailsGrid
                          items={[
                            { label: "Class ID", value: detail.classId },
                            { label: "Batch Name", value: detail.batchName || "Batch UX-A1" },
                            { label: "Course Name", value: detail.course.courseName },
                            { label: "Class Mode", value: detail.classMode },
                            { label: "Teacher Name", value: detail.teacher.teacherName },
                            { label: "Class Type", value: selectedClassType },
                            { label: "Date", value: formatScheduleDate(detail.startDate) },
                            { label: "Scheduled Time", value: scheduledTime },
                            { label: "Platform", value: detail.platform || "Google Meet" },
                            { label: "Duration", value: detail.duration || "35 Minutes" },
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
                        student={detail.studentInfo || sampleOneToOneStudent}
                      />
                    </div>
                  );
                }

                if (selectedIsGroup && selectedIsScheduled) {
                  return (
                    <div className="space-y-3">
                      <ClassDetailSection title="Class Information">
                        <ClassDetailsGrid items={commonClassInformation} />
                        <p className="mt-3 text-[10px] text-[#26354D]">
                          <span className="mb-1 block text-[#64748B]">Class Description</span>
                          {detail.description ||
                            "Introduction to video editing tools and basic editing techniques."}
                        </p>
                      </ClassDetailSection>
                      <ClassDetailSection title="Schedule Information">
                        <ClassDetailsGrid items={scheduleInformation} />
                      </ClassDetailSection>
                      <StudentAttendanceList
                        students={attendanceStudents}
                        attendanceCount={detail.attendanceCount ?? 34}
                        totalStudents={detail.totalStudents}
                      />
                    </div>
                  );
                }

                if (selectedIsOneToOne && selectedIsScheduled) {
                  return (
                    <div className="space-y-3">
                      <ClassDetailSection title="Class Information">
                        <ClassDetailsGrid items={commonClassInformation} />
                      </ClassDetailSection>
                      <ClassDetailSection title="Schedule Information">
                        <ClassDetailsGrid items={scheduleInformation} />
                      </ClassDetailSection>
                      <StudentInfoCard
                        student={detail.studentInfo || sampleOneToOneStudent}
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
                          { label: "Date", value: formatScheduleDate(detail.startDate) },
                          { label: "Scheduled Time", value: scheduledTime },
                          { label: "Status", value: detail.scheduleStatus },
                        ]}
                      />
                    </ClassDetailSection>
                  </div>
                );
              })()}
            </section>
          </div>
        )}

        {selectedFeedbackDetails && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setSelectedFeedbackDetails(null);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="feedback-details-title"
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-4 shadow-xl dark:bg-[#252525] sm:p-5"
            >
              <button
                type="button"
                aria-label="Close feedback details"
                onClick={() => setSelectedFeedbackDetails(null)}
                className="absolute right-4 top-3 text-2xl text-gray-500 hover:text-gray-800 dark:hover:text-white"
              >
                &times;
              </button>
              <h2
                id="feedback-details-title"
                className="mb-4 text-sm font-semibold text-[#010E30] dark:text-white"
              >
                Class Feedback Details
              </h2>
              {(() => {
                const isGroupFeedback =
                  formatClassType(selectedFeedbackDetails.classType) ===
                  "Group Class";
                const classFeedbacks = demoFeedbacks.filter(
                  (feedback) =>
                    feedback.id === selectedFeedbackDetails.id &&
                    feedback.classType === selectedFeedbackDetails.classType
                );
                const averageRating =
                  classFeedbacks.reduce(
                    (total, feedback) => total + feedback.rating,
                    0
                  ) / Math.max(classFeedbacks.length, 1);
                const classInformation = isGroupFeedback
                  ? [
                      { label: "Teacher", value: selectedFeedbackDetails.teacher },
                      { label: "Batch Name", value: selectedFeedbackDetails.batchName },
                      { label: "Course Name", value: selectedFeedbackDetails.courseName },
                      { label: "Total Feedbacks", value: String(classFeedbacks.length) },
                      {
                        label: "Average Rating",
                        value: `${averageRating.toFixed(1)} / 5`,
                      },
                      { label: "Class Topic", value: selectedFeedbackDetails.classTopic },
                    ]
                  : [
                      { label: "Teacher", value: selectedFeedbackDetails.teacher },
                      { label: "Batch Name", value: selectedFeedbackDetails.batchName },
                      { label: "Course Name", value: selectedFeedbackDetails.courseName },
                      { label: "Class Mode", value: selectedFeedbackDetails.classMode },
                      { label: "Class Topic", value: selectedFeedbackDetails.classTopic },
                      {
                        label: "Average Rating",
                        value: `${averageRating.toFixed(1)} / 5`,
                      },
                    ];

                return (
                  <div className="space-y-3">
                    <ClassDetailSection title="Class Information">
                      <ClassDetailsGrid items={classInformation} />
                    </ClassDetailSection>
                    {isGroupFeedback ? (
                      <ClassDetailSection title="Feedback">
                        <p className="mb-3 text-[9px] text-[#4568DA]">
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
                      </ClassDetailSection>
                    ) : (
                      <ClassDetailSection title="Student Feedback Details">
                        <FeedbackCommentCard feedback={selectedFeedbackDetails} />
                      </ClassDetailSection>
                    )}
                  </div>
                );
              })()}
            </section>
          </div>
        )}

        {/* Pagination */}
        <div className="flex justify-end">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>

      </div>
    </div>
  </BaseLayout3>
);

};

export default ManageTeacher;

