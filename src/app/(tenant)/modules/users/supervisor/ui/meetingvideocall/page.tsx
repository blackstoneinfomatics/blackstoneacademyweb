"use client";

import React, { useState, useEffect } from "react";
import { JitsiMeeting } from "@jitsi/react-sdk";
import axios from "axios";
import BaseLayout3 from "@/app/(tenant)/modules/users/supervisor/components/BaseLayout3";
import SupervisorHeader from "../../components/supervisorHeader";
import { useSearchParams } from "next/navigation";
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

interface Meeting {
  _id: string;
  meetingName: string;
  meetingId: string;
  selectedDate: string;
  startTime: string;
  endTime: string;
  description?: string;
  meetingStatus: "Completed" | "Scheduled" | "Pending" | string;
  duration?: string;
  status: "Active" | "Inactive" | string;
  createdDate: string;
  createdBy: string;
  updatedDate?: string;
  updatedBy?: string;
  __v?: number;
  supervisor?: {
    supervisorId: string;
    supervisorName: string;
    supervisorEmail: string;
    attendanceStatus?: string;
    attendee?: string;
  };
  organizer?: {
    organizerId?: string;
    organizerName?: string;
    organizerEmail?: string;
    attendanceStatus?: string;
    attendee?: string;
  };
  admin?: {
    adminId: string;
    adminName: string;
    adminEmail: string;
    adminRole: string;
    attendanceStatus?: string;
    attendee?: string;
  };
  teacher: MeetingRosterPerson[] | MeetingRosterPerson;
  participants?: MeetingRosterPerson[] | MeetingRosterPerson;
}

export default function Page() {
  console.log("🚀 PAGE LOADED");

  const [startTime, setStartTime] = useState<string | null>(null);
  const [endTime, setEndTime] = useState<string | null>(null);
  const [classData, setClassData] = useState<Meeting | null>(null);
  const [roomName, setRoomName] = useState("");
  const [isLoadingMeeting, setIsLoadingMeeting] = useState(true);
  const [meetingLoadError, setMeetingLoadError] = useState<string | null>(null);
  const [attendance, setAttendance] = useState<MeetingAttendanceTracker[]>([]);
  const [meetingStartedAtMs, setMeetingStartedAtMs] = useState<number | null>(null);
  const [hasJoinedMeeting, setHasJoinedMeeting] = useState(false);
  const [meetingEndCheck, setMeetingEndCheck] = useState(0);
  const [meetingEndedAtMs, setMeetingEndedAtMs] = useState<number | null>(null);
  const [meetingUpdateError, setMeetingUpdateError] = useState<string | null>(
    null,
  );
  const seacrh = useSearchParams();
  const meetingId = seacrh.get("id");
  const [meetingUpdate, setMeetingUpdate] = useState(false);
  const [meetingMinutes, setMeetingMinutes] = useState<string>("");
  const [jitsiUserInfo, setJitsiUserInfo] = useState({
    displayName: "Supervisor",
    email: "",
  });

  useEffect(() => {
    const supervisorName = localStorage.getItem("SupervisorPortalName");
    const supervisorId = localStorage.getItem("SupervisorPortalId");
    const supervisorEmail = localStorage.getItem("SupervisorPortalEmail");

    setJitsiUserInfo({
      displayName: supervisorId
        ? `${supervisorName || "Supervisor"} | ID : ${supervisorId}`
        : supervisorName || "Supervisor",
      email: supervisorEmail || "",
    });
  }, []);

  useEffect(() => {
    if (!meetingId) {
      setMeetingLoadError("Meeting ID is missing.");
      setIsLoadingMeeting(false);
      return;
    }

    let cancelled = false;
    const fetchClassData = async () => {
      setIsLoadingMeeting(true);
      setMeetingLoadError(null);
      try {
        const token = localStorage.getItem("SupervisorAuthToken");
        if (!token) {
          if (!cancelled) {
            setMeetingLoadError("Please sign in again to join this meeting.");
          }
          return;
        }

        const response = await axios.get(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.TEACHERMEETING.GET_MEETING}`,
          {
            params: { meetingId },
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const meetingResult = response?.data?.meetings?.[0];
        const meeting = meetingResult?.data ?? meetingResult;
        if (!meeting) {
          if (!cancelled) {
            setMeetingLoadError("Meeting details could not be found.");
          }
          return;
        }

        if (cancelled) return;
        const supervisorId = localStorage.getItem("SupervisorPortalId");
        const supervisorName = localStorage.getItem("SupervisorPortalName");
        const meetingDetails = {
          ...meeting,
          supervisor: meeting.supervisor || (supervisorId || supervisorName
            ? {
                supervisorId: supervisorId || "",
                supervisorName: supervisorName || "Supervisor",
                supervisorEmail: localStorage.getItem("SupervisorPortalEmail") || "",
              }
            : undefined),
        };
        setClassData(meetingDetails);
        setRoomName(meeting.meetingId || meetingId);
        setMeetingStartedAtMs(null);
        setHasJoinedMeeting(false);
        setMeetingEndedAtMs(null);
        setAttendance(
          createMeetingAttendanceTracker(getMeetingRoster(meetingDetails)),
        );
      } catch (err) {
        console.error("Failed to load meeting details:", err);
        if (!cancelled) {
          setMeetingLoadError("Unable to load meeting details. Please try again.");
        }
      } finally {
        if (!cancelled) setIsLoadingMeeting(false);
      }
    };

    fetchClassData();
    return () => {
      cancelled = true;
    };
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
    setMeetingUpdateError(null);
    console.log("═══════════════════════════════════════════════════");
    console.log("📌 SUBMIT CLICKED - UPDATING MEETING MINUTES");
    console.log("═══════════════════════════════════════════════════");

    console.log("⏰ START TIME:", startTime);
    console.log("⏰ END TIME:", endTime);
    console.log("📋 CLASS DATA:", classData);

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
    console.log("⏱️ ACTUAL ELAPSED DURATION:", duration);

    console.log("════ CURRENT ATTENDANCE STATE ════");
    console.log(JSON.stringify(attendance, null, 2));

    const roster = getMeetingRoster(classData);
    const organizer = roster.find((person) => person.isOrganizer) ?? {
      key: "organizer:unknown",
      participantId: "",
      name: "Organizer",
      isOrganizer: true,
    };
    const participants = roster.filter((person) => !person.isOrganizer);
    if (participants.some((person) => !person.participantId)) {
      setMeetingUpdateError(
        "A meeting participant is missing their participant ID.",
      );
      return;
    }

    const meetingParticipants = [
      ...(Array.isArray(classData?.participants)
        ? classData.participants
        : classData?.participants
          ? [classData.participants]
          : []),
      ...(Array.isArray(classData?.teacher)
        ? classData.teacher
        : classData?.teacher
          ? [classData.teacher]
          : []),
    ];
    const teacherPayload = participants.map((rosterPerson) => {
      const sourcePerson = meetingParticipants.find((person) => {
        const sourceId =
          person.participantId ||
          person.studentId ||
          person.teacherId ||
          person._id;
        return (
          String(sourceId || "") === rosterPerson.participantId ||
          (person.name || person.participantName || person.teacherName || "")
            .trim()
            .toLowerCase() === rosterPerson.name.trim().toLowerCase()
        );
      });
      return {
        teacherId: rosterPerson.participantId,
        teacherName:
          sourcePerson?.participantName ||
          sourcePerson?.studentName ||
          sourcePerson?.teacherName ||
          sourcePerson?.name ||
          rosterPerson.name,
        teacherEmail:
          sourcePerson?.participantEmail ||
          sourcePerson?.studentEmail ||
          sourcePerson?.teacherEmail ||
          "no email",
        attendee: getMeetingRosterAttendance(
          rosterPerson,
          attendance,
          meetingEndedAtMs,
          actualMeetingDurationMs,
        ).attendanceStatus,
      };
    });

    const payload = {
      meetingminutes: meetingMinutes,
      duration,
      meetingStatus: "Completed",
      teacher: teacherPayload,
      organizer: getMeetingRosterAttendance(
        organizer,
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

    console.log("════ FINAL PAYLOAD TO SEND ════");
    console.log(JSON.stringify(payload, null, 2));
    console.log("════════════════════════════════");

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("SupervisorAuthToken")
          : null;

      console.log("🔑 TOKEN EXISTS:", !!token);

      if (!token) {
        console.error("❌ NO TOKEN FOUND");
        setMeetingUpdateError("Please sign in again before saving meeting minutes.");
        return;
      }

      console.log("📤 SENDING PUT REQUEST");
      console.log("URL:", `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.MEETING_MINUTES.UPDATE_MINUTES}/${meetingId}`);
      console.log("METHOD: PUT");
      console.log("BODY:", JSON.stringify(payload, null, 2));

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

      console.log("📨 RESPONSE STATUS:", response.status);

      if (!response.ok) {
        const errorData = await response.text();
        console.error("❌ RESPONSE ERROR:", errorData);
        throw new Error(
          getMeetingMinutesErrorMessage(errorData, response.status),
        );
      }

      const result = await response.json();
      console.log("✅ MEETING MINUTES UPDATED SUCCESSFULLY:");
      console.log(JSON.stringify(result, null, 2));

      setMeetingUpdate(false);
    } catch (error) {
      console.error("❌ ERROR UPDATING MEETING MINUTES:", error);
      setMeetingUpdateError(
        error instanceof Error ? error.message : "Failed to update meeting minutes.",
      );
    }
  };

  const calculateDuration = (startTime: string, endTime: string): string => {
    const today = new Date().toDateString();
    const start = new Date(`${today} ${startTime}`);
    const end = new Date(`${today} ${endTime}`);
    if (!startTime || !endTime) {
  return "0h 0m";
}
if (isNaN(start.getTime()) || isNaN(end.getTime())) {
  return "Invalid";
}
    const diffMs = end.getTime() - start.getTime();
    if (diffMs < 0) return "Invalid";
    const diffMins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMins / 60);
    const minutes = diffMins % 60;
    return `${hours}h ${minutes}m`;
  };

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
    <BaseLayout3>
      <SupervisorHeader
        currentSection="Weekly Meeting"
        showBackButton={true}
        showBackPath="/modules/users/supervisor/ui/meetingandtraining"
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
                            let statusLabel = "";

                            if (s.leaveTime) {
                              statusLabel = `🚪 Left at ${s.leaveTime}`;
                            } else {
                              statusLabel = `✅ Joined at ${s.joinTime}`;
                            }

                            return (
                              <option
                                className="text-[12px]"
                                key={s.studentId}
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
                  {isLoadingMeeting ? (
                    <div className="flex h-full items-center justify-center text-sm text-gray-500 dark:text-gray-300">
                      Loading meeting...
                    </div>
                  ) : meetingLoadError ? (
                    <div
                      role="alert"
                      className="flex h-full items-center justify-center p-4 text-center text-sm text-red-600"
                    >
                      {meetingLoadError}
                    </div>
                  ) : meetingJoinBlocked ? (
                    <div
                      role="alert"
                      className="flex h-full items-center justify-center p-4 text-center text-sm text-red-600"
                    >
                      This meeting has already ended.
                    </div>
                  ) : roomName.trim() ? (
                    <JitsiMeeting
                      roomName={roomName}
                      domain="meet.blackstoneinfomaticstech.com"
                      userInfo={jitsiUserInfo}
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
                        console.log("🎥 JITSI API READY");

                        externalApi.addListener(
                          "participantJoined",
                          (event) => {
                            console.log("👤 PARTICIPANT JOINED:", event);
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
                          console.log("👤 PARTICIPANT LEFT:", event);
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
                          const supervisorId =
                            localStorage.getItem("SupervisorPortalId") || "";
                          const supervisorName =
                            localStorage.getItem("SupervisorPortalName") ||
                            "Supervisor";
                          const localUserKey =
                            supervisorId ||
                            `local:${supervisorName.trim().toLowerCase()}`;
                          const joinTime = new Date(joinedAtMs).toLocaleTimeString(
                            [],
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            },
                          );
                          const startCallTime = new Date().toLocaleTimeString(
                            [],
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            },
                          );

                          console.log("🎥 VIDEO CONFERENCE JOINED");
                          console.log("⏰ CALL START TIME:", startCallTime);
                          setStartTime(startCallTime);
                          setAttendance((prev) =>
                            recordMeetingParticipantJoined(
                              prev,
                              localUserKey,
                              jitsiUserInfo.displayName,
                              joinTime,
                              joinedAtMs,
                            ),
                          );
                        });

                        externalApi.addListener("videoConferenceLeft", () => {
                          setHasJoinedMeeting(false);
                          const endedAtMs = Date.now();
                          const supervisorId =
                            localStorage.getItem("SupervisorPortalId") || "";
                          const supervisorName =
                            localStorage.getItem("SupervisorPortalName") ||
                            "Supervisor";
                          const localUserKey =
                            supervisorId ||
                            `local:${supervisorName.trim().toLowerCase()}`;
                          const endCallTime = new Date().toLocaleTimeString(
                            [],
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            },
                          );

                          console.log("🎥 VIDEO CONFERENCE LEFT");
                          console.log("⏰ CALL END TIME:", endCallTime);
                          setEndTime(endCallTime);
                          setAttendance((prev) =>
                            recordMeetingParticipantLeft(
                              prev,
                              localUserKey,
                              endCallTime,
                              endedAtMs,
                            ),
                          );
                          setMeetingEndedAtMs(endedAtMs);
                          console.log("📋 OPENING MEETING UPDATE MODAL");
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
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-gray-500 dark:text-gray-300">
                      Meeting room is not available.
                    </div>
                  )}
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
              <div className="md:w-1/2 border border-[#343434] rounded-lg p-4 h-72 flex flex-col">
                <label
                  htmlFor="meeting-minutes"
                  className="text-base font-medium text-gray-700 mb-2 dark:text-[#fff]"
                >
                  Meeting Minutes
                </label>
                <textarea
                  id="meeting-minutes"
                  value={meetingMinutes}
                  onChange={(e) => {
                    console.log("✍️ MEETING MINUTES UPDATED:", e.target.value);
                    setMeetingMinutes(e.target.value);
                  }}
                  className="flex-grow rounded p-2 text-sm resize-none focus:outline-none dark:bg-[#252525] border border-gray-300"
                  placeholder="Enter your notes here..."
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  console.log("❌ MEETING UPDATE CANCELLED");
                  setMeetingUpdate(false);
                }}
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
    </BaseLayout3>
  );
}
