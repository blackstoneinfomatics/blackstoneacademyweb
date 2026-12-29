"use client";

import { useTheme } from "@/context/ThemeContext";
import { CalendarDays, Bell, Sun, Moon, User,  ChevronRight, LogOut, UserRound, X } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import LeaveForm from "@/app/(tenant)/modules/users/Academic-coach/components/leaveRequest";
import StudentForm from "@/app/(tenant)/modules/users/Academic-coach/components/addNewStudent";
import { getSocket } from "@/app/utils/socket";
import axios from "axios";
import { IoArrowBackCircleSharp } from "react-icons/io5";
import AddMeeting from "@/app/(tenant)/modules/users/Academic-coach/components/addMeeting";
import AddGroupAssignClass from "@/app/(tenant)/modules/users/Academic-coach/components/addGroupAssignClass";
import UpgradeClassForm from "./upgradeClass";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";
import { toast } from "react-toastify";
import { AppValidationMessages } from "@/app/_components/contents/validation_message";
import "react-toastify/dist/ReactToastify.css";
type Props = {
  readonly currentSection: string;
  readonly onAddStudent?: () => void;
  readonly showBackButton?: boolean;
  readonly showBackPath?: string;
  readonly students?: Student[];
  readonly course?: string;
  readonly packageName?: string;
  readonly totalHours?: number;
};
export interface Student {
  _id: string;
  teacherName: string;
  sessionClassType: string;
  username: string;
  password: string;
  role: string;
  status: string;
  createdDate: string | number | Date;
  createdBy: string;
  updatedDate: string | number | Date;
  __v: number;
  student: {
    studentId: string;
    studentEmail: string;
    studentPhone: string | number;
    course: string;
    package: string;
    city: string;
    country: string;
    gender: string;
  };
}
type NotificationType = {
  _id: string;
  senderId: string;
  senderName: string;
  messages: string;
  createdDate: string;
  notificationType: string;
  notificationStatus: "Seen" | "Unseen";
  isRead: boolean;
};

type AcademicCoachAttendanceSession = {
  checkInTime?: string | null;
  checkInTimeLocal?: string | null;
  checkOutTime?: string | null;
  checkOutTimeLocal?: string | null;
};

type AcademicCoachAttendanceRecord = {
  attendanceDate?: string;
  createdAt?: string;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  sessions?: AcademicCoachAttendanceSession[];
};

type AcademicCoachAttendanceHistoryResponse = {
  success: boolean;
  message?: string;
  data: AcademicCoachAttendanceRecord[];
};

function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function getAttendanceDateKey(record: AcademicCoachAttendanceRecord): string {
  const value = record.attendanceDate || record.createdAt;
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : getLocalDateKey(date);
}
function formatAttendanceActionTime(value?: string | null): string {
  const timeValue = value?.trim();
  if (!timeValue) return "";

  const timeOnly = timeValue.match(
    /^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i
  );
  const parsedHour = timeOnly ? Number(timeOnly[1]) : 0;
  const hour = timeOnly
    ? timeOnly[3]
      ? (parsedHour % 12) + (timeOnly[3].toUpperCase() === "PM" ? 12 : 0)
      : parsedHour
    : 0;
  const date = timeOnly
    ? new Date(
        2000,
        0,
        1,
        hour,
        Number(timeOnly[2])
      )
    : new Date(timeValue);
  if (Number.isNaN(date.getTime())) return timeValue;
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function AcademicHeader({
  currentSection,
  onAddStudent,
  showBackButton = false,
  showBackPath = "",
  students = [],
  course = "",
  packageName = "",
  totalHours = 0,
}: Props) {
  const theme: any = useTheme();
  const darkMode = theme?.darkMode ?? false;
  const toggleDarkMode = theme?.toggleDarkMode ?? (() => { });
  const [showNotification, setShowNotification] = useState(false);
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [showAddMeeting, setAddMeetings] = useState(false);
  const [showAddApplicant, setAddApplicant] = useState(false);
  const [showAssignGroupClass, setAssignGroupClass] = useState(false);
  const [showUpgradeClass, setShowUpgradeClass] = useState(false);
  const router = useRouter();
  const notificationRef = useRef(null);
  const [activeTab, setActiveTab] = useState<"Seen" | "Unseen">("Unseen");
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [dashboardWrite, setDashboardWrite] = useState(true); // For Notifications - Default true
  const [leaveWrite, setLeaveWrite] = useState(true); // For Leave Request - Default true
  const [trailWrite, setTrailWrite] = useState(true); // For Add New Student - Default true
  const [calendarWrite, setCalendarWrite] = useState(true); // For Add Meeting - Default true
  const [studentListWrite, setStudentListWrite] = useState(true); // For Assign Group Class - Default true

  useEffect(() => {
    const roleAccessRaw = localStorage.getItem("AcademicRolePermission");
    if (roleAccessRaw) {
      try {
        const roleAccess = JSON.parse(roleAccessRaw);
        const modules = roleAccess?.academicmodules || roleAccess;

        console.log("✅ Modules being used:", modules);
        console.log("🔐 Dashboard write:", modules?.dashboard?.write);
        console.log("🔐 Leave write:", modules?.leave);


        setDashboardWrite(modules?.dashboard?.write !== false);
        setLeaveWrite(modules?.leave ?? modules?.dashboard?.write ?? false);
        setTrailWrite(modules?.trialmanagement?.write !== false);
        setCalendarWrite(modules?.schedule?.write !== false);
        setStudentListWrite(modules?.managestudents?.write !== false);
      } catch (error) {
        console.error("❌ Invalid AcademicRolePermission JSON", error);
      }
    }
  }, []);

  const userId =
    typeof window !== "undefined"
      ? localStorage.getItem("AcademicCoachPortalId")
      : null;
  const userName =
    typeof window !== "undefined"
      ? localStorage.getItem("AcademicCoachPortalName")
      : null;
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("AcademicCoachAuthToken")
            : null;
        const userId =
          typeof window !== "undefined"
            ? localStorage.getItem("AcademicCoachPortalId")
            : null;
        const { data } = await axios.get(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.NOTIFICATION.GET_LIST}?receiverId=${userId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const notifications = data?.data?.notifications ?? [];
        setNotifications(notifications);

        const unreadCount = notifications.filter((n: any) => !n.isRead).length;
        setNotificationCount(unreadCount);
      } catch (error) {
        console.error("❌ Failed to fetch notifications:", error);
      }
    };
    fetchNotifications();
  }, []);
  const handleNotificationClick = async (notificationId: string) => {
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("AcademicCoachAuthToken")
          : null;

      if (!token) {
        console.error("❌ AcademicAuthToken not found");
        return;
      }

      await axios.put(
           `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.NOTIFICATION.UPDATE}/${notificationId}`,
        {
          isRead: true,
          notificationStatus: "Seen",
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNotifications((prev) =>
        prev.map((n) =>
          n._id === notificationId
            ? { ...n, isRead: true, notificationStatus: "Seen" }
            : n
        )
      );

      setNotificationCount((prev) => Math.max(prev - 1, 0));
    } catch (error) {
      console.error("❌ Failed to mark as seen:", error);
    }
  };
  const [open, setOpen] = useState(false);
  const [loginTime, setLoginTime] = useState("");
  const [attendanceStatus, setAttendanceStatus] = useState<
    "checked-in" | "checked-out"
  >("checked-out");
  const [attendanceStatusLoaded, setAttendanceStatusLoaded] = useState(false);
  const [attendanceActionTime, setAttendanceActionTime] = useState("");
  const [attendanceSubmitting, setAttendanceSubmitting] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      let isCurrent = true;
  
      const loadAttendanceStatus = async () => {
        const token = localStorage.getItem("AcademicCoachAuthToken");
        if (!token) {
          setAttendanceStatusLoaded(true);
          return;
        }
  
        try {
          const response =
            await axios.get<AcademicCoachAttendanceHistoryResponse>(
              `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.SUPERVISOR_ATTENDANCE.GET_MY_HISTORY}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
              }
            );
          if (!response.data.success || !Array.isArray(response.data.data)) {
            throw new Error(
              response.data.message || "Unable to load attendance status."
            );
          }
  
          const todayKey = getLocalDateKey(new Date());
          const todayRecords = response.data.data
            .filter((record) => getAttendanceDateKey(record) === todayKey)
            .sort((left, right) => {
              const leftDate = new Date(
                left.attendanceDate || left.createdAt || 0
              ).getTime();
              const rightDate = new Date(
                right.attendanceDate || right.createdAt || 0
              ).getTime();
              return rightDate - leftDate;
            });
          const latestRecord = todayRecords[0];
  
          if (latestRecord) {
            const latestSession =
              latestRecord.sessions?.[latestRecord.sessions.length - 1];
            const checkInTime = latestSession
              ? latestSession.checkInTimeLocal || latestSession.checkInTime
              : latestRecord.checkInTime;
            const checkOutTime = latestSession
              ? latestSession.checkOutTimeLocal || latestSession.checkOutTime
              : latestRecord.checkOutTime;
            const isCheckedIn = Boolean(checkInTime && !checkOutTime);
  
            if (isCurrent) {
              setAttendanceStatus(isCheckedIn ? "checked-in" : "checked-out");
              setAttendanceActionTime(
                formatAttendanceActionTime(
                  (isCheckedIn ? checkInTime : checkOutTime) || ""
                )
              );
            }
          } else if (isCurrent) {
            setAttendanceStatus("checked-out");
            setAttendanceActionTime("");
          }
        } catch (requestError: unknown) {
          if (isCurrent) {
            const message = axios.isAxiosError<{
              message?: string;
              error?: string;
            }>(requestError)
              ? requestError.response?.data?.message ||
                requestError.response?.data?.error
              : requestError instanceof Error
                ? requestError.message
                : undefined;
            toast.error(message || "Unable to load attendance status.");
          }
        } finally {
          if (isCurrent) setAttendanceStatusLoaded(true);
        }
      };
  
      void loadAttendanceStatus();
      return () => {
        isCurrent = false;
      };
    }, []);
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

    useEffect(() => {
      setLoginTime(
        new Date().toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        })
      );
    }, []);

  const handleLogOut = async () => {
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("AcademicCoachAuthToken")
          : null;
      await axios.post(
        `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.AUTH.LOGOUT}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      localStorage.removeItem("AcademicCoachAuthToken");

      router.push("/modules/users/Academic-coach/ui/login");
    } catch (err) {
      console.error("Logout failed:", err);

      localStorage.removeItem("AcademicCoachAuthToken");
      router.push("/modules/users/Academic-coach/ui/login");
    }
  };
    const handleAttendanceToggle = async (
      status: "checked-in" | "checked-out"
    ) => {
      if (
        status === attendanceStatus ||
        attendanceSubmitting ||
        !attendanceStatusLoaded
      ) {
        return;
      }
  
      const token = localStorage.getItem("AcademicCoachAuthToken");
      if (!token) {
        toast.error(AppValidationMessages.AUTH.TOKEN_REQUIRED);
        return;
      }
  
      setAttendanceSubmitting(true);
      try {
        const response = await axios.post<{
          success?: boolean;
          message?: string;
          error?: string;
        }>(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.SUPERVISOR_ATTENDANCE.RECORD}`,
          { action: status === "checked-in" ? "CHECK_IN" : "CHECK_OUT" },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        if (response.data?.success === false) {
          toast.error(
            response.data.message ||
              response.data.error ||
              "The attendance action was rejected."
          );
          return;
        }
  
        setAttendanceStatus(status);
        setAttendanceActionTime(
          new Date().toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit",
          })
        );
        toast.success(status === "checked-in" ? "Checked in successfully." : "Checked out successfully.");
      } catch (requestError: unknown) {
        const responseMessage = axios.isAxiosError<{
          message?: string;
          error?: string;
        }>(requestError)
          ? requestError.response?.data?.message ||
            requestError.response?.data?.error
          : undefined;
        toast.error(
          responseMessage ||
            (axios.isAxiosError(requestError) && !requestError.response
              ? "Unable to reach the attendance service."
              : "Unable to record attendance. Please try again.")
        );
      } finally {
        setAttendanceSubmitting(false);
      }
    };
  useEffect(() => {
    const socket = getSocket(userId ?? "");

    const handleNotification = (newNotification: NotificationType) => {
      console.log("Received new notification:", newNotification);
      setNotifications((prev) => [newNotification, ...prev]);

      if (!newNotification.isRead) {
        setNotificationCount((prev) => prev + 1);
      }
    };

    socket.on("notification", handleNotification);

    return () => {
      socket.off("notification", handleNotification);
    };
  }, [userId]);
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "STUDENT_NOTIFICATION":
        return "🎓";
      case "TEACHER_ADDED":
        return "👩‍🏫";
      case "SYSTEM_ALERT":
        return "⚠️";
      case "REQUEST_RESCHEDULE_TEACHER":
        return "📅";
      case "MESSAGE":
        return "💬";
      case "ADMIN_MEETING_SCHEDULED":
        return "📝";
      default:
        return "🔔";
    }
  };

  const handleNotificationRedirect = (notification: NotificationType) => {
    const { notificationType, senderId } = notification;

    switch (notificationType) {
      case "STUDENT_NOTIFICATION":
        router.push(`/modules/users/Academic-coach/ui/managestudentview?id=${senderId}`);
        break;

      case "TEACHER_ADDED":
        router.push(`/modules/users/Academic-coach/ui/teacherDetails?teacherId=${senderId}`);
        break;

      case "ADMIN_NOTIFICATION":
        router.push(`/modules/users/admin-main/ui/dashboard?alertId=${senderId}`);
        break;

      case "REQUEST_RESCHEDULE_TEACHER":
        router.push(`/modules/users/Academic-coach/ui/teacherDetails?teacherId=${senderId}`);
        break;

      case "REQUEST_RESCHEDULE_STUDENT":
        router.push(`/modules/users/Academic-coach/ui/managestudentview?id=${senderId}`);
        break;

      case "ADMIN_MEETING_SCHEDULED":
        router.push('/modules/users/Academic-coach/ui/schedule');
        break;


      default:
        console.warn("Unknown notification type:", notificationType);
        break;
    }
  };


  const renderButton = () => {
    if (currentSection === "Trial Session") {
      return (
        <button
          onClick={onAddStudent ?? (() => setAddApplicant(true))}
          className="bg-[#576CBC] hover:bg-[#4459A9] text-white text-sm px-4 py-2 rounded-lg"
          disabled={!trailWrite}
        >
          Add New
        </button>
      );
    }
    if (currentSection === "Regular Session") {
      return (
        <button
          onClick={onAddStudent}
          className="rounded-lg bg-[#576CBC] px-4 py-2 text-sm text-white hover:bg-[#4459A9]"
        >
          Add New
        </button>
      );
    }
    if (currentSection === "Dashboard") {
      return (
        <button
          onClick={() => setShowLeaveForm(true)}
          className="bg-[#576CBC] hover:bg-[#4459A9] text-white text-sm px-4 py-2 rounded-lg"
          disabled={!leaveWrite}
        >
          Request for Leave
        </button>
      );
    }
    if (currentSection === "Trial Management") {
      return (
        <button
          onClick={() => setAddApplicant(true)}
          className="bg-[#576CBC] hover:bg-[#4459A9] text-white text-sm px-4 py-2 rounded-lg"
          disabled={!trailWrite}
        >
          Add New Student
        </button>
      );
    }
    if (currentSection === "Calendar") {
      return (
        <button
          onClick={() => setAddMeetings(true)}
          className="bg-[#576CBC] hover:bg-[#4459A9] text-white text-sm px-4 py-2 rounded-lg"
          disabled={!calendarWrite}
        >
          Add Meeting
        </button>
      );
    }
    if (currentSection === "Student List") {
      return (
        <button
          onClick={() => setAssignGroupClass(true)}
          className="bg-[#576CBC] hover:bg-[#4459A9] text-white text-sm px-4 py-2 rounded-lg"
          disabled={!studentListWrite}
        >
          Assign Group Class
        </button>
      );
    }
    if (currentSection === "Student") {
      return (
        <button
          onClick={() => setShowUpgradeClass(true)}
          className="bg-[#576CBC] hover:bg-[#4459A9] text-white text-sm px-4 py-2 rounded-lg"
          disabled={!studentListWrite}
        >
          Upgrade Class
        </button>
      );
    }
    return null;
  };

  return (
    <div>
      <div className="flex justify-between items-center py-2 pl-1 mb-1">
        <div className="flex items-center gap-2">
          {showBackButton && (
            <IoArrowBackCircleSharp
              className="text-[25px] text-[#012a4a] cursor-pointer dark:text-white"
              onClick={() => router.push(showBackPath)}
            />
          )}
          <h1 className="text-xl font-semibold text-[#000836] dark:text-white">
            {currentSection}
          </h1>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {renderButton()}
          <button
            onClick={() => router.push("/modules/users/Academic-coach/ui/schedule")}
            className="p-2.5 bg-white dark:bg-gray-700 rounded-lg"
          >
            <CalendarDays className="w-4 h-4 text-gray-800 dark:text-white" />
          </button>
          <button
            onClick={() => setShowNotification(true)}
            className="relative p-2.5 bg-white dark:bg-gray-700 rounded-lg"
          >
            <Bell className="w-5 h-5 text-gray-800 dark:text-white" />

            {notificationCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#576CBC] text-white text-[10px] font-normal w-5 h-5 flex items-center justify-center rounded-full animate-bounce shadow-md">
                {notificationCount}
              </span>
            )}
          </button>

          <button
            onClick={toggleDarkMode}
            className="p-2.5 bg-white dark:bg-gray-700 rounded-lg"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-gray-800 dark:text-white" />
            ) : (
              <Moon className="w-4 h-4 text-gray-800 dark:text-white" />
            )}
          </button>
          <div ref={menuRef} className="relative">
            <button
              type="button"
              className="p-2.5 bg-white dark:bg-gray-700 rounded-full"
              onClick={() => setOpen((prev) => !prev)}
              aria-expanded={open}
              aria-label="Open profile menu"
            >
              <User className="w-4 h-4 text-gray-800 dark:text-white" />
            </button>
            {open && (
              <div className="absolute right-0 top-full z-50 mt-2 w-[min(320px,calc(100vw-2rem))] rounded-xl border border-[#DDE2EC] bg-white p-3 shadow-xl dark:border-gray-600 dark:bg-[#252525]">
                <div className="rounded-xl bg-[#F7F8FC] p-2.5 dark:bg-[#30343F]">
                  <div className="flex items-center gap-3">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#D9EEFF] text-[#576CBC]">
                      <UserRound className="h-9 w-9" strokeWidth={1.6} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[17px] font-semibold text-[#101B3C] dark:text-white">
                        {userName || "AcademicCoach"}
                      </p>
                      <p className="mt-0.5 text-xs text-[#46536F] dark:text-gray-300">
                        Academic Coach
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        Login Time : {loginTime || "—"}
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  aria-label="Attendance controls"
                  className="relative mt-3 flex rounded-full bg-[#E8ECFF] p-1 dark:bg-[#363D5D]"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-1 top-1 w-[calc(50%-0.25rem)] rounded-full bg-[#586FC0] shadow-sm transition-transform duration-300 ease-in-out ${
                      attendanceStatus === "checked-out"
                        ? "translate-x-full"
                        : "translate-x-0"
                    }`}
                  />
                  <button
                    type="button"
                    disabled={attendanceSubmitting || !attendanceStatusLoaded}
                    aria-pressed={attendanceStatus === "checked-in"}
                    onClick={() => handleAttendanceToggle("checked-in")}
                    className={`relative z-10 flex-1 rounded-full px-3 py-2 text-sm font-medium transition-colors duration-300 disabled:cursor-wait disabled:opacity-60 ${
                      attendanceStatus === "checked-in"
                        ? "text-white"
                        : "text-[#586FC0] dark:text-[#C1CCFF]"
                    }`}
                  >
                    Check-In
                  </button>
                  <button
                    type="button"
                    disabled={attendanceSubmitting || !attendanceStatusLoaded}
                    aria-pressed={attendanceStatus === "checked-out"}
                    onClick={() => handleAttendanceToggle("checked-out")}
                    className={`relative z-10 flex-1 rounded-full px-3 py-2 text-sm font-medium transition-colors duration-300 disabled:cursor-wait disabled:opacity-60 ${
                      attendanceStatus === "checked-out"
                        ? "text-white"
                        : "text-[#586FC0] dark:text-[#C1CCFF]"
                    }`}
                  >
                    Check-Out
                  </button>
                </div>
                {attendanceActionTime && (
                  <p
                    aria-live="polite"
                    className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400"
                  >
                    {attendanceStatus === "checked-in"
                      ? "Checked in"
                      : "Checked out"}{" "}
                    at {attendanceActionTime}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push("/modules/users/Academic-coach/ui/profile");
                  }}
                  className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-[#34415F] dark:text-gray-200"
                >
                  <User className="h-4 w-4 fill-[#586FC0] text-[#586FC0]" />
                  <span className="flex-1 font-medium">My Profile</span>
                  <ChevronRight className="h-4 w-4" />
                </button>

                <button
                  onClick={handleLogOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-[#34415F] hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  <LogOut className="h-4 w-4 text-[#E24848]" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {showLeaveForm && <LeaveForm onClose={() => setShowLeaveForm(false)} />}

      {showAddMeeting && <AddMeeting onClose={() => setAddMeetings(false)} />}

      {showAddApplicant && (
        <StudentForm onClose={() => setAddApplicant(false)} />
      )}
      {showAssignGroupClass && (
        <AddGroupAssignClass
          onClose={() => setAssignGroupClass(false)}
          students={students}
          course={course}
          packageName={packageName}
          totalHours={totalHours}
        />
      )}
      {showUpgradeClass && (
        <UpgradeClassForm onClose={() => setShowUpgradeClass(false)} />
      )}
      {showNotification && (
        <div
          ref={notificationRef}
          className="absolute pb-6 ml-[810px] w-[90vw] sm:w-[470px] max-w-[95vw] -mt-1 bg-white/90 dark:bg-[#252525]/80 backdrop-blur-md border rounded-lg shadow-2xl z-30 animate-fade-in-up animation-transition-all duration-300"
        >
          <div className="pt-3 pb-2 pl-4 border-b border-white flex justify-between items-center dark:border-[#252525]">
            <h4 className="font-semibold text-[#010E30] text-lg dark:text-[#FFFFFF]">
              Notifications
            </h4>
            <button
              onClick={() => setShowNotification(false)}
              className="text-white hover:text-gray-200"
            >
              <X
                size={18}
                className="text-red-600 mr-3 font-semibold dark:text-white"
              />
            </button>
          </div>

          <div className="flex justify-start backdrop-blur-md px-5">
            <div className="flex w-full justify-start gap-3">
              {["Unseen", "Seen"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as "Seen" | "Unseen")}
                  className={`relative text-sm px-2 py-1 font-medium transition-all text-black ${activeTab === tab
                      ? "text-[#576CBC] dark:text-[#576CBC]"
                      : "dark:text-white"
                    }`}
                >
                  {tab}
                  {activeTab === tab && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-[#576CBC] rounded-full"></span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 overflow-y-auto scrollbar-hide p-1 px-5">
            {notifications && notifications.length > 0 ? (
              notifications
                .filter((n) =>
                  activeTab === "Seen"
                    ? n.notificationStatus === "Seen"
                    : n.notificationStatus !== "Seen"
                )
                .map((notification) => (
                  <button
                    key={notification._id}
                    onClick={() => {
                      if (notification.notificationStatus !== "Seen") {
                        handleNotificationClick(notification._id);
                      }
                    }}
                    disabled={!dashboardWrite}
                    className={`w-full text-left p-2   flex items-start gap-3 transition-all duration-200 border-b border-[#D9D9D9]  ${notification.notificationStatus === "Seen"
                        ? "bg-white/20 text-gray-900 hover:bg-white/50 dark:bg-[#252525]"
                        : " text-gray-900 font-medium hover:bg-[#bfc5e8] dark:bg-[#252525] dark:hover:bg-[#5a5858]"
                      }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#E4E7F4] flex items-center justify-center relative shrink-0 dark:bg-[#343434] ">
                      <span className="text-sm font-semibold text-[#576CBC] ">
                        {notification.senderName?.[0] || "N"}
                      </span>
                      {!notification.isRead && (
                        <span className="absolute bottom-0 right-0 w-2 h-2 bg-[#68D391] rounded-full border-2 border-white dark:bg-[#68D391]"></span>
                      )}
                    </div>

                    <div className="flex-1">
                      <div className="flex justify-between">
                        <h4 className="text-xs font-semibold dark:text-white">
                          {notification.senderName.toLowerCase() || "Unknown"}
                        </h4>
                        <span className="text-xs text-gray-500 dark:text-[#bbb0b099]">
                          {new Date(notification.createdDate)
                            .toLocaleString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            })
                            .replace(",", "")}
                        </span>
                      </div>
                      <div className="text-xs mt-0.5 text-gray-800 flex items-center gap-1">
                        <span>
                          {getNotificationIcon(notification.notificationType)}
                        </span>
                        <span
                          onClick={() =>
                            handleNotificationRedirect(notification)
                          }
                          className="text-xs text-[#43424299] dark:text-[#bbb0b099] dark:hover:text-white cursor-pointer hover:underline transition"
                        >
                          {notification.messages}
                        </span>
                      </div>
                    </div>
                  </button>
                ))
            ) : (
              <div className="p-6 text-center text-gray-800">
                <Bell size={40} className="mx-auto text-gray-300 mb-2" />
                <p className="text-gray-700">No notifications found</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
