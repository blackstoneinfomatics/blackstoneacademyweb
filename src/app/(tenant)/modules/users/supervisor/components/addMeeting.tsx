"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { Dialog } from "@headlessui/react";
import { Plus } from "lucide-react";
import axios, { AxiosError } from "axios";
import SuccessPopup from "@/app/(tenant)/modules/users/supervisor/components/successPopup";
import FailedPopup from "@/app/(tenant)/modules/users/supervisor/components/failedPopup";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";
import { AppValidationMessages } from "@/app/_components/contents/validation_message";
import { toast, ToastContainer } from "react-toastify";

type Props = {
  readonly onClose: () => void;
};

type UserRoleTab = "ADMIN" | "SUPERVISOR" | "ACADEMICCOACH" | "TEACHER";

interface MeetingUser {
  _id?: string;
  userId: string;
  userName: string;
  email: string;
  role: string | string[];
}

interface SelectedMeetingUser {
  user: MeetingUser;
  role: UserRoleTab;
  timeSlot?: TeacherAvailabilitySlot;
}

interface UsersResponse {
  users?: MeetingUser[];
}

interface TeacherAvailabilitySlot {
  teacherId: string;
  name?: string;
  teacherName?: string;
  email?: string;
  fromTime: string;
  toTime: string;
  isStatus?: boolean;
}

type TeacherAvailabilityResponse =
  | TeacherAvailabilitySlot[]
  | {
      data?: TeacherAvailabilitySlot[];
      teachers?: TeacherAvailabilitySlot[];
    };

const normalizeRole = (role: string) =>
  role.replace(/[\s_-]/g, "").toUpperCase();

const getMeetingRole = (role: UserRoleTab) =>
  role === "ACADEMICCOACH" ? "academiccoach" : role.toLowerCase();

const isValidEmail = (email: string | undefined): email is string =>
  typeof email === "string" &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export default function AddMeeting({ onClose }: Props) {
const [meetingTitle, setMeetingTitle] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [description, setDescription] = useState("");
  const [success, setSuccess] = useState(false);
  const [failed, setFailed] = useState(false);
  const [failedMessage, setFailedMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<UserRoleTab>("ADMIN");
  const [selectedUsers, setSelectedUsers] = useState<SelectedMeetingUser[]>([]);
  const [users, setUsers] = useState<MeetingUser[]>([]);
  const [availableTeacherSlots, setAvailableTeacherSlots] = useState<
    TeacherAvailabilitySlot[]
  >([]);
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (activeTab === "TEACHER") return;

    const fetchUsers = async () => {
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("SupervisorAuthToken")
            : null;
        if (!token) {
          toast.error("Please login again.");
          setUsers([]);
          return;
        }

        const response = await axios.get<UsersResponse | MeetingUser[]>(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.USER.GET}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            params: { role: activeTab },
          },
        );
        const responseUsers = Array.isArray(response.data)
          ? response.data
          : response.data.users ?? [];
        setUsers(responseUsers);
      } catch (error) {
        console.error("Failed to fetch meeting users:", error);
        setUsers([]);
        toast.error("Failed to load users.");
      }
    };
    fetchUsers();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== "TEACHER") return;
    if (!selectedDate) {
      setAvailableTeacherSlots([]);
      setIsLoadingAvailability(false);
      return;
    }

    let cancelled = false;
    const fetchTeacherAvailability = async () => {
      setIsLoadingAvailability(true);
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("SupervisorAuthToken")
            : null;
        if (!token) {
          toast.error("Please login again.");
          setAvailableTeacherSlots([]);
          return;
        }

        const [availabilityResponse, teacherUsersResponse] = await Promise.all([
          axios.get<TeacherAvailabilityResponse>(
            `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.AVAILABLE_TIME_SLOT.GET}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              params: { scheduleDate: selectedDate },
            },
          ),
          axios.get<UsersResponse | MeetingUser[]>(
            `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.USER.GET}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              params: { role: "TEACHER" },
            },
          ),
        ]);
        const responseData = availabilityResponse.data;
        const slots = Array.isArray(responseData)
          ? responseData
          : responseData.data ?? responseData.teachers ?? [];
        const teacherUsers = Array.isArray(teacherUsersResponse.data)
          ? teacherUsersResponse.data
          : teacherUsersResponse.data.users ?? [];
        if (!cancelled) {
          setUsers(teacherUsers);
          setAvailableTeacherSlots(slots);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to fetch teacher availability and details:", error);
          setAvailableTeacherSlots([]);
          setUsers([]);
          toast.error("Failed to load teacher availability and details.");
        }
      } finally {
        if (!cancelled) setIsLoadingAvailability(false);
      }
    };

    fetchTeacherAvailability();
    return () => {
      cancelled = true;
    };
  }, [activeTab, selectedDate]);

  const visibleUsers = users.filter((user) => {
    const roles = Array.isArray(user.role) ? user.role : [user.role];
    return roles.some((role) => normalizeRole(role) === activeTab);
  });
  const availableTeachers = Array.from(
    new Map(
      availableTeacherSlots
        .filter((slot) => slot.isStatus !== false)
        .map((slot) => [slot.teacherId, slot]),
    ).values(),
  );
  const selectedTeacher = availableTeachers.find(
    (teacher) => teacher.teacherId === selectedTeacherId,
  );
  const hasSelectedTeacher = selectedUsers.some(
    (selected) => selected.role === "TEACHER",
  );

  const toggleUser = (user: MeetingUser) => {
    const existingSelection = selectedUsers.find(
      (selected) => selected.user.userId === user.userId,
    );
    if (existingSelection) {
      const remainingSelections = selectedUsers.filter(
        (selected) => selected.user.userId !== user.userId,
      );
      setSelectedUsers(remainingSelections);
      if (
        existingSelection.role === "TEACHER" &&
        !remainingSelections.some((selected) => selected.role === "TEACHER")
      ) {
        setStartTime("");
        setEndTime("");
      }
      return;
    }

    setSelectedUsers((previous) => [...previous, { user, role: activeTab }]);
  };

  const selectTeacherSlot = (slot: TeacherAvailabilitySlot) => {
    const differentTeacherAtAnotherTime = selectedUsers.some(
      (selected) =>
        selected.role === "TEACHER" &&
        selected.user.userId !== slot.teacherId &&
        selected.timeSlot &&
        (selected.timeSlot.fromTime !== slot.fromTime ||
          selected.timeSlot.toTime !== slot.toTime),
    );
    if (differentTeacherAtAnotherTime) {
      toast.error("Select teachers with the same available time.");
      return;
    }

    const teacherDirectoryEntry = users.find(
      (teacher) =>
        teacher.userId === slot.teacherId || teacher._id === slot.teacherId,
    );
    const teacherEmail = isValidEmail(slot.email)
      ? slot.email.trim()
      : isValidEmail(teacherDirectoryEntry?.email)
        ? teacherDirectoryEntry.email.trim()
        : "";
    const user: MeetingUser = {
      userId: slot.teacherId,
      userName:
        slot.name ?? slot.teacherName ?? teacherDirectoryEntry?.userName ?? "Teacher",
      email: teacherEmail,
      role: "TEACHER",
    };
    setSelectedUsers((previous) => [
      ...previous.filter((selected) => selected.user.userId !== slot.teacherId),
      { user, role: "TEACHER", timeSlot: slot },
    ]);
    setStartTime(slot.fromTime);
    setEndTime(slot.toTime);
  };

  const validateForm = () => {
  if (!meetingTitle.trim()) {
    console.log("TITLE FAILED");
    toast.error(
      AppValidationMessages.MEETING.TITLE_REQUIRED
    );
    return false;
  }

  if (meetingTitle.trim().length < 3) {
    toast.error(AppValidationMessages.MEETING.TITLE_MIN);
    return false;
  }

  if (!selectedDate) {
    toast.error(AppValidationMessages.MEETING.DATE_REQUIRED);
    return false;
  }

  if (!startTime) {
    toast.error(AppValidationMessages.MEETING.START_TIME_REQUIRED);
    return false;
  }

  if (!endTime) {
    toast.error(AppValidationMessages.MEETING.END_TIME_REQUIRED);
    return false;
  }

  if (startTime >= endTime) {
    toast.error(AppValidationMessages.MEETING.INVALID_TIME);
    return false;
  }

  if (selectedUsers.length === 0) {
    toast.error(AppValidationMessages.MEETING.PARTICIPANT_REQUIRED);
    return false;
  }

  const participantWithoutValidEmail = selectedUsers.find(
    ({ user }) => !isValidEmail(user.email),
  );
  if (participantWithoutValidEmail) {
    toast.error(
      `${participantWithoutValidEmail.user.userName} does not have a valid email address.`,
    );
    return false;
  }

  if (!description.trim()) {
    toast.error(AppValidationMessages.MEETING.DESCRIPTION_REQUIRED);
    return false;
  }

  if (description.trim().length < 10) {
    toast.error(AppValidationMessages.MEETING.DESCRIPTION_MIN);
    return false;
  }

  return true;
};
 const handleSubmit = async (
  event: FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

 if (!validateForm()) {
    console.log("VALIDATION FAILED");
    return;
  }

  console.log("VALIDATION PASSED");

    if (
      !meetingTitle ||
      !selectedDate ||
      !startTime ||
      !endTime ||
      selectedUsers.length === 0
    ) {
      alert("Please fill all required fields!");
      return;
    }

    const tenantId = localStorage.getItem("tenantId")?.trim();
    if (!tenantId || tenantId === "undefined" || tenantId === "null") {
      toast.error("Tenant information is missing. Please sign in again.");
      return;
    }

    const formattedDate = new Date(selectedDate).toISOString();
    const createdDate = new Date().toISOString();

    const participants = selectedUsers.map(({ user, role }) => ({
      participantId: user.userId,
      participantName: user.userName,
      participantEmail: user.email.trim(),
      role: getMeetingRole(role),
    }));

    const requestData = {
      tenantId,
      meetingId: "",
      meetingName: meetingTitle,
      selectedDate: formattedDate,
      startTime,
      endTime,
      meetingStatus: "Scheduled",
      organizer: {
        organizerId: localStorage.getItem("SupervisorPortalId"),
        organizerName: localStorage.getItem("SupervisorPortalName"),
        organizerEmail: localStorage.getItem("SupervisorPortalEmail"),
        role: "supervisor",
      },
      participants,
      meetingminutes: " ",
      description,
      status: "Active",
      createdDate,
      createdBy: localStorage.getItem("SupervisorPortalName"),
    };

    const token = localStorage.getItem("SupervisorAuthToken");
    if (!token) {
      toast.error("Please login again.");
      return;
    }

    if (
      selectedUsers.some(
        (selected) => selected.role === "TEACHER" && !selected.timeSlot,
      )
    ) {
      toast.error("Choose an available time slot for each selected teacher.");
      return;
    }

    const teacherSlotsToBook = selectedUsers
      .filter(
        (selected): selected is SelectedMeetingUser & {
          timeSlot: TeacherAvailabilitySlot;
        } => selected.role === "TEACHER" && Boolean(selected.timeSlot),
      )
      .map(({ timeSlot }) => timeSlot);
    let bookedTeacherSlotCount = 0;

    setIsSubmitting(true);
    try {
      for (const slot of teacherSlotsToBook) {
        await axios.post(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.AVAILABLE_TIME_SLOT.BOOK}`,
          {
            date: selectedDate,
            teacherId: slot.teacherId,
            from: slot.fromTime,
            to: slot.toTime,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          },
        );
        bookedTeacherSlotCount += 1;
      }

      const response = await axios.post(
        `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.MEETING.CREATE}`,
        requestData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if ([200, 201].includes(response.status)) {
        setSuccess(true);
        setTimeout(() => {
          setMeetingTitle("");
          setSelectedDate("");
          setStartTime("");
          setEndTime("");
          setSelectedUsers([]);
          setSelectedTeacherId(null);
          setDescription("");
          onClose();
        }, 2000);
      }
    } catch (err) {
      const error = err as AxiosError<{ error?: string; message?: string }>;
      const status = error.response?.status;
      const backendMessage =
        error.response?.data?.error || error.response?.data?.message;

      const errorMessage =
        backendMessage ||
        (status === 401
          ? "Please login again."
          : status === 403
            ? "You don't have permission to perform this action."
            : status === 500
              ? "Server error. Please try again."
              : "Failed to book the teacher slot or create the meeting. Please try again.");
      setFailedMessage(
        bookedTeacherSlotCount > 0
          ? `${errorMessage} ${bookedTeacherSlotCount} teacher slot(s) remain reserved.`
          : errorMessage,
      );
      setFailed(true);
      if (!error.response) {
        console.error("Failed to create meeting:", error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm z-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#1D1D1D] rounded-lg shadow-xl p-5 w-full max-w-2xl mx-3 text-sm"
        style={{ maxHeight: "90vh", overflowY: "auto" }}
      >
        <h1 className="text-lg font-normal text-gray-800 mb-3 dark:text-white">
          Add Meeting
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left */}
          <div>
            <div className="mb-3">
              <label
                htmlFor="uyvuhvyuc"
                className="block text-sm text-gray-600 dark:text-white"
              >
                Meeting Name
              </label>
              <input
                value={meetingTitle}
                onChange={(e) => setMeetingTitle(e.target.value)}
                type="text"
                className="w-full border rounded px-3 py-2 text-xs dark:text-white dark:bg-[#343434] dark:border-[#5C5C5C]"
              />
            </div>
            <div className="mb-3">
              <label
                htmlFor="uyvuhvyuc"
                className="block text-sm text-gray-600 dark:text-white"
              >
                Start Time
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                readOnly={hasSelectedTeacher}
                className="w-full border rounded px-3 py-2 text-xs dark:text-white dark:bg-[#343434] dark:border-[#5C5C5C]"
              />
            </div>
            <div className="mb-4">
              <label
                htmlFor="uyvuhvyuc"
                className="text-sm text-gray-600 dark:text-white flex justify-between"
              >
                Add Participant
              </label>
              <div className="relative flex items-center border rounded px-2 py-1 dark:bg-[#343434] dark:border-[#5C5C5C]">
                <div className="flex-1 text-xs px-2 py-1.5 dark:text-white">
                  Select User
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  className="text-[#576CBC] hover:text-blue-700 ml-2"
                >
                  <Plus size={18} />
                </button>
              </div>
              <Dialog
                open={open}
                onClose={() => setOpen(false)}
                className="relative z-50"
              >
                <div className="fixed inset-0 bg-black/50" />
                <div className="fixed inset-0 flex items-center justify-center p-4">
                  <section className="bg-white dark:bg-[#1D1D1D] rounded-lg p-5 w-full max-w-md">
                    <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
                      Select Users
                    </h2>
                    <div
                      role="tablist"
                      aria-label="Filter users by role"
                      className="flex flex-wrap gap-2 mb-4"
                    >
                      {([
                        ["ADMIN", "Admin"],
                        ["SUPERVISOR", "Supervisor"],
                        ["ACADEMICCOACH", "Academic Coach"],
                        ["TEACHER", "Teacher"],
                      ] as const).map(([role, label]) => (
                        <button
                          key={role}
                          type="button"
                          role="tab"
                          aria-selected={activeTab === role}
                          onClick={() => {
                            setActiveTab(role);
                            setSelectedTeacherId(null);
                          }}
                          className={`px-3 py-2 text-xs rounded ${
                            activeTab === role
                              ? "bg-[#576CBC] text-white"
                              : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <div className="space-y-2 max-h-40 overflow-y-auto text-sm">
                      {activeTab === "TEACHER" ? (
                        !selectedDate ? (
                          <p className="text-xs text-gray-500 dark:text-gray-300">
                            Select a meeting date to view available teacher
                            times.
                          </p>
                        ) : isLoadingAvailability ? (
                          <p className="text-xs text-gray-500 dark:text-gray-300">
                            Loading available times...
                          </p>
                        ) : availableTeachers.length === 0 ? (
                          <p className="text-xs text-gray-500 dark:text-gray-300">
                            No available teacher times for this date.
                          </p>
                        ) : selectedTeacherId ? (
                          <>
                            <label className="block">
                              <span className="mb-1 block text-xs text-gray-600 dark:text-gray-300">
                                Select teacher
                              </span>
                              <select
                                value={selectedTeacherId}
                                onChange={(event) =>
                                  setSelectedTeacherId(event.target.value)
                                }
                                className="w-full rounded border px-2 py-2 text-xs dark:border-[#5C5C5C] dark:bg-[#343434] dark:text-white"
                              >
                                {availableTeachers.map((teacher) => {
                                  const slotCount =
                                    availableTeacherSlots.filter(
                                      (slot) =>
                                        slot.teacherId === teacher.teacherId &&
                                        slot.isStatus !== false,
                                    ).length;
                                  return (
                                    <option
                                      key={teacher.teacherId}
                                      value={teacher.teacherId}
                                    >
                                      {teacher.name ??
                                        teacher.teacherName ??
                                        "Teacher"}{" "}
                                      ({slotCount} available times)
                                    </option>
                                  );
                                })}
                              </select>
                            </label>
                            <p className="text-xs font-medium text-gray-700 dark:text-gray-200">
                              Available times for{" "}
                              {selectedTeacher?.name ??
                                selectedTeacher?.teacherName ??
                                "Teacher"}
                            </p>
                            {availableTeacherSlots
                              .filter(
                                (slot) =>
                                  slot.teacherId === selectedTeacherId &&
                                  slot.isStatus !== false,
                              )
                              .map((slot) => {
                                const chosenSlot = selectedUsers.find(
                                  (selected) =>
                                    selected.user.userId === slot.teacherId,
                                )?.timeSlot;
                                const isChosen =
                                  chosenSlot?.fromTime === slot.fromTime &&
                                  chosenSlot?.toTime === slot.toTime;

                                return (
                                  <label
                                    key={`${slot.teacherId}-${slot.fromTime}-${slot.toTime}`}
                                    className="flex items-center justify-between gap-2"
                                  >
                                    <span className="flex items-center gap-2 dark:text-white">
                                      <input
                                        type="radio"
                                        name="teacher-available-time"
                                        checked={isChosen}
                                        onChange={() =>
                                          selectTeacherSlot(slot)
                                        }
                                      />
                                      {slot.fromTime} - {slot.toTime}
                                    </span>
                                  </label>
                                );
                              })}
                          </>
                        ) : (
                          <label className="block">
                            <span className="mb-1 block text-xs text-gray-600 dark:text-gray-300">
                              Select teacher
                            </span>
                            <select
                              value=""
                              onChange={(event) =>
                                setSelectedTeacherId(event.target.value || null)
                              }
                              className="w-full rounded border px-2 py-2 text-xs dark:border-[#5C5C5C] dark:bg-[#343434] dark:text-white"
                            >
                              <option value="">Choose a teacher</option>
                              {availableTeachers.map((teacher) => {
                                const slotCount = availableTeacherSlots.filter(
                                  (slot) =>
                                    slot.teacherId === teacher.teacherId &&
                                    slot.isStatus !== false,
                                ).length;
                                return (
                                  <option
                                    key={teacher.teacherId}
                                    value={teacher.teacherId}
                                  >
                                    {teacher.name ??
                                      teacher.teacherName ??
                                      "Teacher"}{" "}
                                    ({slotCount} available times)
                                  </option>
                                );
                              })}
                            </select>
                          </label>
                        )
                      ) : (
                        visibleUsers.map((user) => (
                          <label
                            key={user.userId}
                            className="flex items-center gap-2"
                          >
                            <input
                              type="checkbox"
                              checked={selectedUsers.some(
                                (selected) =>
                                  selected.user.userId === user.userId,
                              )}
                              onChange={() => toggleUser(user)}
                            />
                            <span className="dark:text-white">
                              {user.userName}
                            </span>
                          </label>
                        ))
                      )}
                    </div>
                    <div className="flex justify-end mt-4 gap-2">
                      <button
  type="button"
  disabled={isSubmitting}
  onClick={() => setOpen(false)}
  className="px-3 py-1 border text-[#576CBC] rounded disabled:opacity-50"
>
  Cancel
</button>

<button
  type="button"
  disabled={isSubmitting}
  onClick={() => setOpen(false)}
  className="px-4 py-1 bg-[#576CBC] text-white rounded disabled:opacity-50"
>
  Done
</button>
                    </div>
                  </section>
                </div>
              </Dialog>
              {selectedUsers.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedUsers.map(({ user }) => (
                    <span
                      key={user.userId}
                      className="text-xs px-2 py-1 rounded bg-[#E9EEF7] text-[#344055] dark:bg-[#2E2E2E] dark:text-white flex items-center gap-1"
                    >
                      {user.userName}
                      <button
                        type="button"
                        onClick={() => toggleUser(user)}
                        className="text-red-500 hover:text-red-700"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right */}
          <div>
            <div className="mb-3">
              <label
                htmlFor="uyvuhvyuc"
                className="block text-sm text-gray-600 dark:text-white"
              >
                Meeting Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedTeacherId(null);
                  setSelectedUsers((previous) =>
                    previous.filter((selected) => selected.role !== "TEACHER"),
                  );
                  setStartTime("");
                  setEndTime("");
                }}
                className="w-full border rounded px-3 py-2 text-xs dark:text-white dark:bg-[#343434] dark:border-[#5C5C5C]"
              />
            </div>
            <div className="mb-3">
              <label
                htmlFor="uyvuhvyuc"
                className="block text-sm text-gray-600 dark:text-white"
              >
                End Time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                readOnly={hasSelectedTeacher}
                className="w-full border rounded px-3 py-2 text-xs dark:text-white dark:bg-[#343434] dark:border-[#5C5C5C]"
              />
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mb-4 mt-2">
          <label
            htmlFor="uyvuhvyuc"
            className="block text-sm text-gray-600 dark:text-white"
          >
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full border rounded px-3 py-2 text-xs dark:text-white dark:bg-[#343434] dark:border-[#5C5C5C]"
            placeholder="Write meeting details..."
          />
        </div>

        {/* Actions */}
        <div className="border-t pt-4 mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-3 py-1 border border-[#576CBC] text-[#576CBC] rounded hover:bg-gray-100 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-3 py-1 bg-[#576CBC] text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </div>
      </form>
  <ToastContainer
    position="top-right"
    autoClose={3000}
    hideProgressBar={false}
    newestOnTop
    closeOnClick
    pauseOnHover
    draggable
    closeButton={false}
    theme="colored"
  />
      {success && (
        <SuccessPopup onClose={() => setSuccess(false)} title="Meeting" />
      )}
      {failed && (
        <FailedPopup onClose={() => setFailed(false)} title={failedMessage} />
      )}
    </div>
  );
}
