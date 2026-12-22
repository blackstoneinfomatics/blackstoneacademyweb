"use client";

import React, { useState, useEffect } from "react";
import { JitsiMeeting } from "@jitsi/react-sdk";
import axios from "axios";
import { useSearchParams } from "next/navigation";
import AdminHeader from "../../components/AdminHeader";
import BaseLayout4 from "../../components/BaseLayout4";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";
import MeetingAttendanceSummary from "@/app/_components/MeetingAttendanceSummary";
import {
  createMeetingAttendanceTracker,
  getMeetingEndTimestamp,
  getMeetingMinutesErrorMessage,
  getMeetingRoster,
  getMeetingRosterAttendance,
  getTrackedMeetingAttendance,
  getUnlistedMeetingAttendees,
  recordMeetingParticipantJoined,
  recordMeetingParticipantLeft,
} from "@/app/utils/meeting-attendance";
import type { MeetingAttendanceTracker, MeetingRosterPerson } from "@/app/utils/meeting-attendance";

interface Admin {
  adminId: string;
  adminName: string;
  adminEmail: string;
  adminRole: string;
  attendanceStatus?: string;
  attendee?: string;
}

interface Teacher extends MeetingRosterPerson {
  attendee?: string;
}

interface Meeting {
  _id: string;
  meetingName: string;
  meetingId: string;
  admin: Admin;
  organizer?: {
    organizerId?: string;
    organizerName?: string;
    organizerEmail?: string;
    attendanceStatus?: string;
    attendee?: string;
  };
  participants?: MeetingRosterPerson[] | MeetingRosterPerson;
  selectedDate: string;
  startTime: string;
  endTime: string;
  teacher: Teacher[] | Teacher;
  description: string;
  meetingStatus: string;
  status: string;
  createdDate: string;
  createdBy: string;
  updatedDate: string;
  updatedBy: string;
  __v: number;
}

type MeetingRecord = Meeting | { data: Meeting };
type MeetingGroup =
  | MeetingRecord
  | { meetingId?: string; records: MeetingRecord[] };
type MeetingListResponse =
  | MeetingGroup[]
  | {
      data?: { meetings?: MeetingGroup[] } | MeetingGroup[];
      meetings?: MeetingGroup[];
    };

export default function Page() {
  const [startTime, setStartTime] = useState<string | null>(null);
  const [endTime, setEndTime] = useState<string | null>(null);
  const [classData, setClassData] = useState<Meeting | null>(null);
  const [roomName, setRoomName] = useState("");
  const [meetingLoadError, setMeetingLoadError] = useState<string | null>(null);
  const [attendance, setAttendance] = useState<MeetingAttendanceTracker[]>([]);
  const [meetingStartedAtMs, setMeetingStartedAtMs] = useState<number | null>(null);
  const [meetingEndedAtMs, setMeetingEndedAtMs] = useState<number | null>(null);
  const [hasJoinedMeeting, setHasJoinedMeeting] = useState(false);
  const [meetingEndCheck, setMeetingEndCheck] = useState(0);
  const [meetingUpdateError, setMeetingUpdateError] = useState<string | null>(
    null,
  );
  const seacrh = useSearchParams();
  const meetingId = seacrh.get("meetingId");
  const [meetingUpdate, setMeetingUpdate] = useState(false);
  const [currentUser, setCurrentUser] = useState({
    name: "Guest",
    id: "UNKNOWN",
    email: "guest@alfurqan.com",
    role: "guest",
  });

  useEffect(() => {
    if (!meetingId) {
      setMeetingLoadError("Meeting ID is missing.");
      return;
    }

    const fetchClassData = async () => {
      setMeetingLoadError(null);
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("AdminAuthToken")
            : null;
        if (!token) {
          console.error("❌ AdminAuthToken not found");
          setMeetingLoadError("Please sign in again to join this meeting.");
          return;
        }

        const response = await axios.get<MeetingListResponse>(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.MEETING.GET_SUPERVISOR_MEETING}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const payload = response.data;
        const meetingGroups = Array.isArray(payload)
          ? payload
          : Array.isArray(payload.data)
            ? payload.data
            : payload.data?.meetings ?? payload.meetings ?? [];
        const getMeetingRecords = (group: MeetingGroup): Meeting[] => {
          const records = "records" in group ? group.records : [group];
          return records.map((record) =>
            "data" in record ? record.data : record,
          );
        };
        const requestedId = meetingId.trim().toLowerCase();
        const matchingGroup = meetingGroups.find((group) => {
          const groupMeetingId =
            "meetingId" in group ? group.meetingId?.trim().toLowerCase() : "";
          const records = getMeetingRecords(group);
          return (
            groupMeetingId === requestedId ||
            records.some(
              (record) =>
                record.meetingId?.trim().toLowerCase() === requestedId ||
                record._id?.trim().toLowerCase() === requestedId,
            )
          );
        });
        const meetingRecords = matchingGroup
          ? getMeetingRecords(matchingGroup)
          : [];
        const meeting =
          meetingRecords.find(
            (record) =>
              record.meetingId?.trim().toLowerCase() === requestedId ||
              record._id?.trim().toLowerCase() === requestedId,
          ) ??
          meetingRecords[0] ??
          (matchingGroup && !("records" in matchingGroup)
            ? matchingGroup
            : undefined);

        if (!meeting) {
          setClassData(null);
          setRoomName("");
          setMeetingLoadError("Meeting details could not be found.");
          return;
        }

        const teachers = Array.isArray(meeting.teacher)
          ? meeting.teacher
          : meeting.teacher
            ? [meeting.teacher]
            : [];
        const resolvedMeetingId =
          meeting.meetingId ||
          (matchingGroup && "meetingId" in matchingGroup
            ? matchingGroup.meetingId
            : "") ||
          meeting._id ||
          meetingId;
        const meetingDetails = {
          ...meeting,
          meetingId: resolvedMeetingId,
          teacher: teachers,
        };
        setClassData(meetingDetails);
        setRoomName(resolvedMeetingId);
        setMeetingStartedAtMs(null);
        setMeetingEndedAtMs(null);
        setHasJoinedMeeting(false);
        setAttendance(
          createMeetingAttendanceTracker(getMeetingRoster(meetingDetails)),
        );
      } catch (err) {
        console.error("Error loading class details:", err);
        setMeetingLoadError("Unable to load meeting details. Please try again.");
      }
    };

    fetchClassData();
  }, [meetingId]);

  useEffect(() => {
    const endTimestamp = getMeetingEndTimestamp(
      classData?.selectedDate,
      classData?.endTime,
    );
    if (endTimestamp === null || endTimestamp <= Date.now()) return;

    const timeout = window.setTimeout(
      () => setMeetingEndCheck((check) => check + 1),
      Math.min(endTimestamp - Date.now() + 1, 2147483647),
    );
    return () => window.clearTimeout(timeout);
  }, [classData?.selectedDate, classData?.endTime, meetingEndCheck]);

  // Function to handle API update
  const handleMeetingMinutesUpdate = async () => {
    console.log("\uD83D\uDCCC Submit clicked");
    setMeetingUpdateError(null);
    const actualMeetingDurationMs =
      meetingStartedAtMs === null
        ? 0
        : Math.max(
            0,
            (meetingEndedAtMs ?? Date.now()) - meetingStartedAtMs,
          );
    const actualDurationMinutes = Math.floor(actualMeetingDurationMs / 60000);
    const duration =
      meetingStartedAtMs !== null
        ? `${Math.floor(actualDurationMinutes / 60)}h ${actualDurationMinutes % 60}m`
        : startTime && endTime
          ? calculateDuration(startTime, endTime)
          : "";

    if (!startTime || !endTime) {
      console.warn("Missing start or end time for duration calculation");
    } else {
      console.log("Actual elapsed meeting duration:", duration);
    }

    const roster = getMeetingRoster(classData);
    const organizer = roster.find((person) => person.isOrganizer);
    const participants = roster.filter((person) => !person.isOrganizer);
    if (participants.some((person) => !person.participantId)) {
      setMeetingUpdateError(
        "A meeting participant is missing their participant ID.",
      );
      return;
    }

    const payload = {
      duration,
      meetingStatus: "Completed",
      teacher: participants.map((person) => ({
        teacherId: person.participantId,
        teacherName: person.name,
        attendee: getMeetingRosterAttendance(
          person,
          attendance,
          meetingEndedAtMs,
          actualMeetingDurationMs,
        ).attendanceStatus,
      })),
      organizer: getMeetingRosterAttendance(
        organizer || {
          key: "organizer:unknown",
          participantId: "",
          name: "Organizer",
          isOrganizer: true,
        },
        attendance,
        meetingEndedAtMs,
        actualMeetingDurationMs,
      ),
      participants: participants.map((person) => ({
          participantId: person.participantId,
          ...getMeetingRosterAttendance(
            person,
            attendance,
            meetingEndedAtMs,
            actualMeetingDurationMs,
          ),
        })),
    };

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("AdminAuthToken")
          : null;
      if (!token) {
        console.error("AdminAuthToken not found");
        setMeetingUpdateError("Please sign in again before saving meeting minutes.");
        return;
      }

      const response = await fetch(
        `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.MEETING_MINUTES.UPDATE_MINUTES}/${meetingId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        },
      );
      console.log("pay", payload);

      if (!response.ok) {
        const errorDetails = await response.text();
        throw new Error(getMeetingMinutesErrorMessage(errorDetails, response.status));
      }

      const result = await response.json();
      console.log(" Meeting Minutes Updated:", result);

      setMeetingUpdate(false); // close modal
    } catch (error) {
      console.error(" Error updating meeting minutes:", error);
      setMeetingUpdateError(
        error instanceof Error ? error.message : "Failed to update meeting minutes.",
      );
    }
  };
  const calculateDuration = (startTime: string, endTime: string): string => {
    const today = new Date().toDateString(); // use today's date to construct full datetime

    const start = new Date(`${today} ${startTime}`);
    const end = new Date(`${today} ${endTime}`);

    const diffMs = end.getTime() - start.getTime(); // difference in milliseconds

    if (diffMs < 0) return "Invalid";

    const diffMins = Math.floor(diffMs / 60000); // convert to minutes
    const hours = Math.floor(diffMins / 60);
    const minutes = diffMins % 60;

    return `${hours}h ${minutes}m`;
  };

  const getCurrentUserInfo = () => {
    // Admin
    const adminId =
      localStorage.getItem("AdminPortalId") || localStorage.getItem("AdminId");
    const adminName =
      localStorage.getItem("AdminPortalName") || localStorage.getItem("AdminName");
    const adminEmail =
      localStorage.getItem("AdminPortalEmail") || localStorage.getItem("AdminEmail");

    if (adminId && adminName) {
      return {
        name: adminName,
        id: adminId,
        email: adminEmail || "admin@alfurqan.com",
        role: "admin",
      };
    }

    // Academic Coach
    const acId = localStorage.getItem("AcademicCoachPortalId");
    const acName = localStorage.getItem("AcademicCoachName");
    const acEmail = localStorage.getItem("AcademicCoachEmail");

    if (acId && acName) {
      return {
        name: acName,
        id: acId,
        email: acEmail || "coach@alfurqan.com",
        role: "academicCoach",
      };
    }

    // Supervisor
    const supId = localStorage.getItem("SupervisorId");
    const supName = localStorage.getItem("SupervisorName");
    const supEmail = localStorage.getItem("SupervisorEmail");

    if (supId && supName) {
      return {
        name: supName,
        id: supId,
        email: supEmail || "supervisor@alfurqan.com",
        role: "supervisor",
      };
    }

    // Teacher
    const teacherId = localStorage.getItem("TeacherId");
    const teacherName = localStorage.getItem("TeacherName");
    const teacherEmail = localStorage.getItem("TeacherEmail");

    if (teacherId && teacherName) {
      return {
        name: teacherName,
        id: teacherId,
        email: teacherEmail || "teacher@alfurqan.com",
        role: "teacher",
      };
    }

    // Student
    const studentId = localStorage.getItem("StudentId");
    const studentName = localStorage.getItem("StudentName");
    const studentEmail = localStorage.getItem("StudentEmail");

    if (studentId && studentName) {
      return {
        name: studentName,
        id: studentId,
        email: studentEmail || "student@alfurqan.com",
        role: "student",
      };
    }

    // Fallback
    return {
      name: "Guest",
      id: "UNKNOWN",
      email: "guest@alfurqan.com",
      role: "guest",
    };
  };

  useEffect(() => {
    setCurrentUser(getCurrentUserInfo());
  }, []);

  const meetingRoster = getMeetingRoster(classData);
  const meetingEndTimestamp = getMeetingEndTimestamp(
    classData?.selectedDate,
    classData?.endTime,
  );
  const meetingHasEnded =
    meetingEndTimestamp !== null && Date.now() > meetingEndTimestamp;
  const meetingJoinBlocked = meetingHasEnded && !hasJoinedMeeting;
  const actualMeetingDurationMs =
    meetingStartedAtMs === null
      ? 0
      : Math.max(
          0,
          (meetingEndedAtMs ?? Date.now()) - meetingStartedAtMs,
        );
  const organizer = meetingRoster.find((person) => person.isOrganizer) ?? {
    key: "organizer:unknown",
    participantId: "",
    name: "Organizer",
    isOrganizer: true,
  };
  const participantRoster = meetingRoster.filter((person) => !person.isOrganizer);
  const unlistedAttendees = getUnlistedMeetingAttendees(meetingRoster, attendance);

  return (
    <BaseLayout4>
      <AdminHeader
        currentSection="Live Meeting"
        showBackButton={true}
        showBackPath="/modules/users/admin-main/ui/meeting"
      />
      <div className="flex flex-col min-h-screen px-4 sm:px-6 md:px-8">
        {/* Page Content */}
        <div className="flex flex-col lg:flex-row gap-6 flex-1 w-full max-w-screen-xl">
          <div className="flex-1 overflow-auto">
            <div className="p-1 sm:p-2 relative">
              <div className="bg-white dark:bg-[#343434] rounded-xl p-4">
                <div className="p-4">
                  {/* Meeting Name */}
                  <h2 className="font-semibold text-black text-[18px] px-3 dark:text-white">
                    {classData?.meetingName}
                  </h2>
                  {meetingLoadError && (
                    <p className="px-3 text-sm text-red-600" role="alert">
                      {meetingLoadError}
                    </p>
                  )}

                  {/* Info Row */}
                  <div className="mt-2 flex flex-wrap items-center gap-4 px-3">
                    {/* Meeting Name (again) */}
                    <span className="text-sm text-[#676666] dark:text-white opacity-60 border-r-2 border-r-[#676666] pr-4">
                      {classData?.meetingName}
                    </span>

                    {/* Time */}
                    <span className="text-sm text-[#676666] dark:text-white opacity-60 border-r-2 border-r-[#676666] pr-4">
                      {classData?.startTime} - {classData?.endTime}
                    </span>

                    {/* Date */}
                    <span className="text-sm text-[#676666] dark:text-white opacity-60">
                      {classData?.selectedDate &&
                        new Date(classData.selectedDate).toLocaleDateString()}
                    </span>

                    {/* Attendance Dropdown */}
                    <div className="ml-auto w-64">
                      <label
                        htmlFor="attendance-select"
                        className="block text-sm font-semibold mb-1 dark:text-white "
                      >
                        Attendance
                      </label>
                      <select
                        id="attendance-select"
                        className="w-full border p-2 rounded focus:outline-none text-[10px] dark:bg-[#252525] "
                      >
                        {attendance
                          .filter((s) => s.joined)
                          .map((s) => {
                            const statusLabel = s.leaveTime
                              ? `🚪 Left at ${s.leaveTime}`
                              : `✅ Joined at ${s.joinTime}`;

                            return (
                              <option
                                className="text-[12px]"
                                key={s.id}
                                value={s.id || ""}
                              >
                                {s.name} – {statusLabel}
                              </option>
                            );
                          })}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Jitsi Video Box */}
                <div className="flex-1 min-w-0 w-full h-[50vh] md:h-[60vh] rounded-md overflow-hidden shadow-inner border border-gray-300">
                  {meetingJoinBlocked ? (
                    <div
                      role="alert"
                      className="flex h-full items-center justify-center p-4 text-center text-sm text-red-600"
                    >
                      This meeting has already ended.
                    </div>
                  ) : roomName ? (
                    <JitsiMeeting
                      userInfo={{
                        displayName: `${currentUser.name} | ID : ${currentUser.id}`,
                        email: currentUser.email,
                      }}
                      roomName={roomName}
                      domain="meet.blackstoneinfomaticstech.com"
                      configOverwrite={{
                        startWithAudioMuted: false,
                        startWithVideoMuted: false,
                        toolbarButtons: [
                          "microphone",
                          "camera",
                          "closedcaptions",
                          "desktop",
                          "fullscreen",
                          "fodeviceselection",
                          "hangup",
                          "profile",
                          "chat",
                          "settings",
                          "raisehand",
                          "videoquality",
                          "filmstrip",
                          "shortcuts",
                          "tileview",
                          "recording",
                        ],
                      }}
                      onApiReady={(externalApi) => {
                        externalApi.addListener(
                          "participantJoined",
                          (event) => {
                            const joinedAtMs = Date.now();
                            const joinTime = new Date(
                              joinedAtMs,
                            ).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            });
                            setAttendance((prev) =>
                              recordMeetingParticipantJoined(
                                prev,
                                event.id,
                                event.displayName || "Guest",
                                joinTime,
                                joinedAtMs,
                              ),
                            );
                          },
                        );

                        externalApi.addListener("participantLeft", (event) => {
                          const leftAtMs = Date.now();
                          const leaveTime = new Date(leftAtMs).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          });
                          setAttendance((prev) =>
                            recordMeetingParticipantLeft(
                              prev,
                              event.id,
                              leaveTime,
                              leftAtMs,
                            ),
                          );
                        });

                        externalApi.addListener("videoConferenceJoined", () => {
                          setHasJoinedMeeting(true);
                          const joinedAtMs = Date.now();
                          setMeetingStartedAtMs(joinedAtMs);
                          const localUserId =
                            localStorage.getItem("AdminPortalId") ||
                            localStorage.getItem("AdminId") ||
                            currentUser.id;
                          const localUserName =
                            localStorage.getItem("AdminPortalName") ||
                            localStorage.getItem("AdminName") ||
                            currentUser.name;
                          const localUserKey =
                            localUserId ||
                            `local:${localUserName.trim().toLowerCase()}`;
                          const startCallTime = new Date().toLocaleTimeString(
                            [],
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            },
                          );

                          console.log("Call started at", startCallTime);
                          setStartTime(startCallTime);
                          setAttendance((prev) =>
                            recordMeetingParticipantJoined(
                              prev,
                              localUserKey,
                              localUserId
                                ? `${localUserName} | ID : ${localUserId}`
                                : localUserName,
                              startCallTime,
                              joinedAtMs,
                            ),
                          );
                        });
                        externalApi.addListener("videoConferenceLeft", () => {
                          setHasJoinedMeeting(false);
                          const endedAtMs = Date.now();
                          const localUserId =
                            localStorage.getItem("AdminPortalId") ||
                            localStorage.getItem("AdminId") ||
                            currentUser.id;
                          const localUserName =
                            localStorage.getItem("AdminPortalName") ||
                            localStorage.getItem("AdminName") ||
                            currentUser.name;
                          const localUserKey =
                            localUserId ||
                            `local:${localUserName.trim().toLowerCase()}`;
                          const startCallTime = new Date().toLocaleTimeString(
                            [],
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            },
                          );
                          setEndTime(startCallTime);
                          setAttendance((prev) =>
                            recordMeetingParticipantLeft(
                              prev,
                              localUserKey,
                              startCallTime,
                              endedAtMs,
                            ),
                          );
                          setMeetingEndedAtMs(endedAtMs);
                          setMeetingUpdateError(null);
                          setMeetingUpdate(true);
                        });
                      }}
                      getIFrameRef={(iframeRef) => {
                        iframeRef.style.border = "0px";
                        iframeRef.style.height = "100%";
                        iframeRef.style.width = "100%";
                      }}
                    />
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Meeting minutes popup  */}
      {meetingUpdate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ">
          <div className="bg-white rounded-xl p-6 w-full max-w-3xl shadow-lg space-y-5 dark:bg-[#252525]">
            {/* Header */}
            <h2 className="text-lg font-semibold text-gray-800 dark:text-[#fff]">
              Update Meeting Minutes
            </h2>
            {meetingUpdateError && (
              <p className="text-sm text-red-600" role="alert">
                {meetingUpdateError}
              </p>
            )}

            {/* Content */}
            <div className="flex flex-col md:flex-row gap-6">
              <div className="md:w-1/2 border border-[#343434] rounded-lg p-4 h-72 overflow-y-auto space-y-3">
                <h3 className="text-base font-medium text-gray-700 dark:text-[#fff]">
                  Attendance:
                </h3>
                <MeetingAttendanceSummary
                  label={`Organizer - ${organizer.name}`}
                  value={getMeetingRosterAttendance(
                    organizer,
                    attendance,
                    meetingEndedAtMs,
                    actualMeetingDurationMs,
                  )}
                />
                {participantRoster.length > 0 || unlistedAttendees.length > 0 ? (
                  <>
                    {participantRoster.map((person) => (
                      <MeetingAttendanceSummary
                        key={person.key}
                        label={`Participant - ${person.name}`}
                        value={getMeetingRosterAttendance(
                          person,
                          attendance,
                          meetingEndedAtMs,
                          actualMeetingDurationMs,
                        )}
                      />
                    ))}
                    {unlistedAttendees.map((attendee) => (
                      <MeetingAttendanceSummary
                        key={`attendee:${attendee.id || attendee.studentId}`}
                        label={`Attendee - ${attendee.name}`}
                        value={getTrackedMeetingAttendance(
                          attendee,
                          meetingEndedAtMs,
                        )}
                      />
                    ))}
                  </>
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-300">
                    No participants in this meeting.
                  </p>
                )}
              </div>

              {/* Meeting Minutes Textarea */}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setMeetingUpdate(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleMeetingMinutesUpdate}
                className="px-4 py-2 bg-[#576CBC] text-white rounded hover:bg-[#43569e] text-sm font-medium"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </BaseLayout4>
  );
}
