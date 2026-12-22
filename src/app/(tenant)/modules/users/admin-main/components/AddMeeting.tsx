"use client";

import React, { useState, useEffect } from "react";
import { Plus, X } from "lucide-react";
import { Dialog } from "@headlessui/react";
import axios from "axios";
import { FaUserCircle } from "react-icons/fa";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";

interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
  isTeacher?: boolean;
}

interface MeetingTeacher {
  teacherId: string;
  teacherName: string;
  teacherEmail: string;
  attendee: string;
  role?: string;
  timeSlot?: TeacherAvailabilitySlot;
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

interface MeetingData {
  _id?: string;
  meetingName: string;
  selectedDate: string;
  startTime: string;
  endTime: string;
  description: string;
  teachers: MeetingTeacher[];
  meetingminutes: string;
  status?: string;
  meetingStatus?: string;
  createdDate?: string;
  createdBy?: string;
  updatedDate?: string;
  duration?: string;
}

interface AddMeetingProps {
  onClose: () => void;
  onMeetingCreated: () => void;
  meetingToEdit?: MeetingData | null;
}

const AddMeeting = ({ onClose, onMeetingCreated, meetingToEdit }: AddMeetingProps) => {
  const [formData, setFormData] = useState<MeetingData>({
    meetingName: meetingToEdit?.meetingName || "",
    selectedDate: meetingToEdit?.selectedDate || new Date().toISOString().split('T')[0],
    startTime: meetingToEdit?.startTime || "",
    endTime: meetingToEdit?.endTime || "",
    description: meetingToEdit?.description || "",
    teachers: meetingToEdit?.teachers || [],
    meetingminutes: meetingToEdit?.meetingminutes || "",
    status: "Active",
    meetingStatus: "Scheduled",
    createdBy: "Admin",
    duration: "1h"
  });

  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showUserList, setShowUserList] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [success, setSuccess] = useState(false);
  const [activeRole, setActiveRole] = useState("ADMIN");
  const [availableTeacherSlots, setAvailableTeacherSlots] = useState<TeacherAvailabilitySlot[]>([]);
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("AdminAuthToken");
        if (!token) {
          setError("Authentication token not found");
          return;
        }

        const response = await axios.get(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.USER.GET}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const usersArray = Array.isArray(response.data) 
          ? response.data 
          : response.data.users || response.data.data || [];

        const processedUsers = usersArray
          .map((user: any) => {
            const roles = Array.isArray(user.role) ? user.role : [user.role];
            const normalizedRole = roles
              .map((role: string) => role?.toString().toUpperCase())
              .find((role: string) => role) || "USER";
            const isTeacher = normalizedRole.includes("TEACHER");
            const id = user.userId || user._id;

            if (!id) {
              console.error("Missing ID for meeting participant:", user);
              return null;
            }

            return {
              id,
              name: user.userName || user.name || "Unknown",
              email: user.email || "no-email@example.com",
              role: normalizedRole,
              isTeacher
            };
          })
          .filter(Boolean) as User[];

        setAvailableUsers(processedUsers);
      } catch (err) {
        console.error("Error fetching users:", err);
        setError("Failed to load users. Please try again.");
      }
    };

    fetchUsers();
  }, []);

  useEffect(() => {
    if (activeRole !== "TEACHER" || !formData.selectedDate) {
      setAvailableTeacherSlots([]);
      setIsLoadingAvailability(false);
      return;
    }

    let cancelled = false;
    const fetchAvailability = async () => {
      setIsLoadingAvailability(true);
      try {
        const token = localStorage.getItem("AdminAuthToken");
        if (!token) return;

        const response = await axios.get(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.AVAILABLE_TIME_SLOT.GET}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            params: { scheduleDate: formData.selectedDate },
          }
        );

        const responseData = response.data;
        const slots = Array.isArray(responseData)
          ? responseData
          : responseData.data || responseData.teachers || [];

        if (!cancelled) setAvailableTeacherSlots(slots);
      } catch (err) {
        console.error("Failed to fetch teacher availability:", err);
        if (!cancelled) setAvailableTeacherSlots([]);
      } finally {
        if (!cancelled) setIsLoadingAvailability(false);
      }
    };

    fetchAvailability();
    return () => {
      cancelled = true;
    };
  }, [activeRole, formData.selectedDate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      if (name === "selectedDate") {
        return {
          ...prev,
          selectedDate: value,
          startTime: "",
          endTime: "",
          teachers: prev.teachers.filter(
            (teacher) =>
              !teacher.role?.toUpperCase().replace(/[\s_-]/g, "").includes("TEACHER")
          ),
        };
      }
      return { ...prev, [name]: value };
    });
    if (name === "selectedDate") setSelectedTeacherId(null);
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (timeRegex.test(value) || value === "") {
      setFormData({ ...formData, [name]: value });
    }
  };

  const formatTimeValue = (time: string) => {
    if (!time) return "";
    const [hours, minutes] = time.split(':');
    return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`;
  };

  const toggleUser = (user: User) => {
    setFormData(prev => {
      const isSelected = prev.teachers.some(t => t.teacherId === user.id);
      
      if (isSelected) {
        return {
          ...prev,
          teachers: prev.teachers.filter(t => t.teacherId !== user.id)
        };
      } else {
        return {
          ...prev,
          teachers: [
            ...prev.teachers,
            {
              teacherId: user.id,
              teacherName: user.name,
              teacherEmail: user.email,
              attendee: "present",
              role: user.role
            }
          ]
        };
      }
    });
  };

  const availableTeachers = Array.from(
    new Map(
      availableTeacherSlots
        .filter((slot) => slot.isStatus !== false)
        .map((slot) => [slot.teacherId, slot])
    ).values()
  );

  const selectTeacherSlot = (slot: TeacherAvailabilitySlot) => {
    const conflictingTeacher = formData.teachers.find(
      (teacher) =>
        teacher.role?.toUpperCase().includes("TEACHER") &&
        teacher.teacherId !== slot.teacherId &&
        teacher.timeSlot &&
        (teacher.timeSlot.fromTime !== slot.fromTime ||
          teacher.timeSlot.toTime !== slot.toTime)
    );

    if (conflictingTeacher) {
      setError("Select teachers with the same available time.");
      return;
    }

    const teacherDirectoryEntry = availableUsers.find(
      (teacher) => teacher.id === slot.teacherId
    );
    const teacherEmail =
      slot.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(slot.email)
        ? slot.email
        : teacherDirectoryEntry?.email || "";

    setError("");
    setFormData((prev) => {
      const existingTeacher = prev.teachers.find(
        (teacher) => teacher.teacherId === slot.teacherId
      );
      const updatedTeacher: MeetingTeacher = {
        teacherId: slot.teacherId,
        teacherName:
          slot.name ||
          slot.teacherName ||
          existingTeacher?.teacherName ||
          teacherDirectoryEntry?.name ||
          "Teacher",
        teacherEmail,
        attendee: "present",
        role: "TEACHER",
        timeSlot: slot,
      };

      return {
        ...prev,
        startTime: slot.fromTime,
        endTime: slot.toTime,
        teachers: [
          ...prev.teachers.filter(
            (teacher) => teacher.teacherId !== slot.teacherId
          ),
          updatedTeacher,
        ],
      };
    });
  };

  const removeTeacherSlot = (teacherId: string) => {
    setFormData((prev) => {
      const remainingTeachers = prev.teachers.filter(
        (teacher) => teacher.teacherId !== teacherId
      );
      const remainingSelectedTeachers = remainingTeachers.filter((teacher) =>
        teacher.role?.toUpperCase().includes("TEACHER")
      );

      return {
        ...prev,
        startTime: remainingSelectedTeachers.length > 0 ? prev.startTime : "",
        endTime: remainingSelectedTeachers.length > 0 ? prev.endTime : "",
        teachers: remainingTeachers,
      };
    });
  };

  const calculateDuration = (start: string, end: string): string => {
    const [startHour, startMin] = start.split(':').map(Number);
    const [endHour, endMin] = end.split(':').map(Number);
    
    const totalMinutes = (endHour * 60 + endMin) - (startHour * 60 + startMin);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    return `${hours}h ${minutes > 0 ? `${minutes}m` : ''}`.trim();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!formData.meetingName || !formData.selectedDate || !formData.startTime || !formData.endTime) {
      setError("Please fill all required fields");
      setLoading(false);
      return;
    }

    if (formData.startTime >= formData.endTime) {
      setError("End time must be after start time");
      setLoading(false);
      return;
    }

    if (formData.teachers.length === 0) {
      setError("At least one attendee must be selected");
      setLoading(false);
      return;
    }

    const selectedTeacherSlots = formData.teachers.filter(
      (teacher) => teacher.role?.toUpperCase().includes("TEACHER")
    );
    if (
      selectedTeacherSlots.length > 0 &&
      selectedTeacherSlots.some((teacher) => !teacher.timeSlot)
    ) {
      setError("Choose an available time slot for each selected teacher");
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem("AdminAuthToken");
      if (!token) {
        setError("Authentication token not found");
        setLoading(false);
        return;
      }

      let tenantId =
        localStorage.getItem("tenantId") ||
        localStorage.getItem("tenantCode") ||
        "";

      if (!tenantId) {
        try {
          const payload = token.split(".")[1];
          if (payload) {
            const decoded = JSON.parse(
              decodeURIComponent(
                atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
                  .split("")
                  .map((character) => `%${character.charCodeAt(0).toString(16).padStart(2, "0")}`)
                  .join("")
              )
            );
            tenantId =
              decoded.tenantId ||
              decoded.tenant_id ||
              decoded.tenant?.id ||
              "";
          }
        } catch {
          tenantId = "";
        }
      }

      if (!tenantId) {
        setError("Tenant information is missing. Please sign in again.");
        setLoading(false);
        return;
      }

      const payload = {
        tenantId,
        meetingId: "",
        meetingName: formData.meetingName,
        selectedDate: new Date(formData.selectedDate).toISOString(),
        startTime: formData.startTime,
        endTime: formData.endTime,
        teacher: formData.teachers
          .filter(
            (participant) =>
              !participant.role ||
              participant.role
                .toUpperCase()
                .replace(/[\s_-]/g, "")
                .includes("TEACHER")
          )
          .map(({ teacherId, teacherName, teacherEmail, attendee }) => ({
            teacherId,
            teacherName,
            teacherEmail,
            attendee,
          })),
        participants: formData.teachers.map((participant) => ({
          participantId: participant.teacherId,
          participantName: participant.teacherName,
          participantEmail: participant.teacherEmail,
          role: participant.role
            ? participant.role.toLowerCase().replace(/[\s_-]/g, "")
            : "teacher"
        })),
        organizer: {
          organizerId: localStorage.getItem("AdminPortalId"),
          organizerName: localStorage.getItem("AdminPortalName") || "Admin",
          organizerEmail: localStorage.getItem("AdminPortalEmail"),
          role: "admin"
        },
        description: formData.description,
        meetingminutes: formData.description || "Meeting minutes",
        status: "Active",
        meetingStatus: "Scheduled",
        createdDate: new Date().toISOString(),
        createdBy: localStorage.getItem("AdminPortalName") || "Admin",
        updatedDate: new Date().toISOString(),
        duration: calculateDuration(formData.startTime, formData.endTime)
      };

      const url = meetingToEdit?._id 
        ? `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.ADMIN_MEETING.UPDATE}/${meetingToEdit._id}`
        : `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.MEETING.CREATE}`;

      const method = meetingToEdit?._id ? "PUT" : "POST";

      if (!meetingToEdit?._id) {
        for (const teacher of selectedTeacherSlots) {
          if (!teacher.timeSlot) continue;
          await axios.post(
            `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.AVAILABLE_TIME_SLOT.BOOK}`,
            {
              date: formData.selectedDate,
              teacherId: teacher.timeSlot.teacherId,
              from: teacher.timeSlot.fromTime,
              to: teacher.timeSlot.toTime,
            },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );
        }
      }

      const response = await axios({
        method,
        url,
        data: payload,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      if ([200, 201].includes(response.status)) {
        setSuccess(true);
        setTimeout(() => {
          onMeetingCreated();
          onClose();
        }, 1500);
      }
    } catch (err: any) {
      console.error("API Error:", err);
      
      let errorMessage = "An error occurred while saving the meeting.";
      
      if (err.response?.data?.issues) {
        errorMessage = err.response.data.issues
          .map((issue: any) => issue.message)
          .join(', ');
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = availableUsers.filter((user) => {
    const role = user.role?.toUpperCase().replace(/[\s_-]/g, "") || "";
    const matchesRole =
      activeRole === "All" ||
      (activeRole === "ACADEMICCOACH" &&
        (role.includes("ACADEMIC") || role.includes("COACH"))) ||
      role.includes(activeRole.replace(/[\s_-]/g, ""));

    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesRole && matchesSearch;
  });

  const isUserSelected = (id: string) => {
    return formData.teachers.some(t => t.teacherId === id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#1D1D1D] rounded-lg shadow-xl p-5 w-full max-w-2xl mx-3 text-sm"
        style={{ maxHeight: "90vh", overflowY: "auto" }}
      >
        <h1 className="text-lg font-normal text-gray-800 mb-3 dark:text-white">
          {meetingToEdit ? "Edit Meeting" : "Add Meeting"}
        </h1>
          {error && (
            <div className="p-2 text-sm text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 rounded-md">
              {error}
            </div>
          )}
          
          {success && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/60">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg max-w-sm w-full text-center px-6 py-8 relative">
                <div className="flex justify-center mb-4">
                  <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-green-600 dark:text-green-400"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Scheduled successfully</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-4">
                  You have successfully sent the schedule
                </p>
                <div className="h-1 bg-green-500 rounded-full w-20 mx-auto my-4"></div>
                <button
                  onClick={() => {
                    setSuccess(false);
                    onMeetingCreated();
                    onClose();
                  }}
                  className="bg-[#5B6AC7] text-white text-sm font-medium px-6 py-2 rounded-lg hover:bg-[#4b5ab3] transition"
                >
                  Close
                </button>
              </div>
            </div>
          )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="mb-3">
              <label className="block text-sm text-gray-600 dark:text-white">Meeting Name</label>
              <input
                type="text"
                name="meetingName"
                value={formData.meetingName}
                onChange={handleInputChange}
                className="w-full border rounded px-3 py-2 text-xs dark:text-white dark:bg-[#343434] dark:border-[#5C5C5C]"
                required
                disabled={loading}
              />
            </div>

            <div className="mb-3">
              <label className="block text-sm text-gray-600 dark:text-white">Start Time</label>
              <input
                type="time"
                name="startTime"
                value={formatTimeValue(formData.startTime)}
                onChange={handleTimeChange}
                readOnly={formData.teachers.some((teacher) =>
                  teacher.role?.toUpperCase().includes("TEACHER")
                )}
                className="w-full border rounded px-3 py-2 text-xs dark:text-white dark:bg-[#343434] dark:border-[#5C5C5C]"
                required
              />
            </div>

            <div className="mb-4">
              <label className="text-sm text-gray-600 dark:text-white flex justify-between">
                Add Participant
              </label>
              <div className="relative flex items-center border rounded px-2 py-1 dark:bg-[#343434] dark:border-[#5C5C5C]">
                <div className="flex-1 text-xs px-2 py-1.5 dark:text-white">
                  {formData.teachers.length > 0
                    ? `${formData.teachers.length} selected`
                    : "Select User"}
                </div>
                <button
                  type="button"
                  onClick={() => !loading && setShowUserList(true)}
                  className="text-[#576CBC] hover:text-blue-700 ml-2"
                  disabled={loading}
                >
                  <Plus size={18} />
                </button>
              </div>
              {formData.teachers.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {formData.teachers.map((teacher) => (
                    <span
                      key={teacher.teacherId}
                      className="text-xs px-2 py-1 rounded bg-[#E9EEF7] text-[#344055] dark:bg-[#2E2E2E] dark:text-white flex items-center gap-1"
                    >
                      {teacher.teacherName}
                      <button
                        type="button"
                        onClick={() => toggleUser({
                          id: teacher.teacherId,
                          name: teacher.teacherName,
                          email: teacher.teacherEmail,
                          role: teacher.role,
                        })}
                        className="text-red-500 hover:text-red-700"
                      >
                        x
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="mb-3">
              <label className="block text-sm text-gray-600 dark:text-white">Meeting Date</label>
              <input
                type="date"
                name="selectedDate"
                value={formData.selectedDate}
                onChange={handleInputChange}
                className="w-full border rounded px-3 py-2 text-xs dark:text-white dark:bg-[#343434] dark:border-[#5C5C5C]"
                required
                disabled={loading}
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm text-gray-600 dark:text-white">End Time</label>
              <input
                type="time"
                name="endTime"
                value={formatTimeValue(formData.endTime)}
                onChange={handleTimeChange}
                readOnly={formData.teachers.some((teacher) =>
                  teacher.role?.toUpperCase().includes("TEACHER")
                )}
                className="w-full border rounded px-3 py-2 text-xs dark:text-white dark:bg-[#343434] dark:border-[#5C5C5C]"
                required
              />
            </div>
          </div>
        </div>

        <div className="mb-4 mt-2">
          <label className="block text-sm text-gray-600 dark:text-white">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={3}
            className="w-full border rounded px-3 py-2 text-xs dark:text-white dark:bg-[#343434] dark:border-[#5C5C5C]"
            placeholder="Write meeting details..."
            disabled={loading}
          />
        </div>

        <div className="border-t pt-4 mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-3 py-1 border border-[#576CBC] text-[#576CBC] rounded hover:bg-gray-100 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-3 py-1 bg-[#576CBC] text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit"}
          </button>
        </div>
        </form>

        <Dialog
          open={showUserList}
          onClose={() => setShowUserList(false)}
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
                  aria-label="Filter participants by role"
                  className="flex flex-wrap gap-2 mb-4"
                >
                  {[
                    ["ADMIN", "Admin"],
                    ["SUPERVISOR", "Supervisor"],
                    ["ACADEMICCOACH", "Academic Coach"],
                    ["TEACHER", "Teacher"],
                  ].map(([role, label]) => (
                    <button
                      key={role}
                      type="button"
                      role="tab"
                      aria-selected={activeRole === role}
                      onClick={() => {
                        setActiveRole(role);
                        setSelectedTeacherId(null);
                      }}
                      className={`px-3 py-2 text-xs rounded ${
                        activeRole === role
                          ? "bg-[#576CBC] text-white"
                          : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="overflow-y-auto max-h-[50vh] pr-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
                  {activeRole === "TEACHER" ? (
                    !formData.selectedDate ? (
                      <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">
                        Select a meeting date to view available teacher times.
                      </div>
                    ) : isLoadingAvailability ? (
                      <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">
                        Loading available times...
                      </div>
                    ) : availableTeachers.length === 0 ? (
                      <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">
                        No available teacher times for this date.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <label className="block">
                          <span className="mb-1 block text-xs text-gray-600 dark:text-gray-300">
                            Select teacher
                          </span>
                          <select
                            value={selectedTeacherId || ""}
                            onChange={(event) =>
                              setSelectedTeacherId(event.target.value || null)
                            }
                            className="w-full rounded border px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                          >
                            <option value="">Choose a teacher</option>
                            {availableTeachers.map((teacher) => {
                              const slotCount = availableTeacherSlots.filter(
                                (slot) =>
                                  slot.teacherId === teacher.teacherId &&
                                  slot.isStatus !== false
                              ).length;
                              const teacherUser = availableUsers.find(
                                (user) => user.id === teacher.teacherId
                              );
                              return (
                                <option
                                  key={teacher.teacherId}
                                  value={teacher.teacherId}
                                >
                                  {teacher.name ||
                                    teacher.teacherName ||
                                    teacherUser?.name ||
                                    "Teacher"}{" "}
                                  ({slotCount} available times)
                                </option>
                              );
                            })}
                          </select>
                        </label>

                        {selectedTeacherId &&
                          availableTeacherSlots
                            .filter(
                              (slot) =>
                                slot.teacherId === selectedTeacherId &&
                                slot.isStatus !== false
                            )
                            .map((slot) => {
                              const selectedSlot = formData.teachers.find(
                                (teacher) =>
                                  teacher.teacherId === slot.teacherId
                              )?.timeSlot;
                              const isSelected =
                                selectedSlot?.fromTime === slot.fromTime &&
                                selectedSlot?.toTime === slot.toTime;

                              return (
                                <label
                                  key={`${slot.teacherId}-${slot.fromTime}-${slot.toTime}`}
                                  className="flex items-center justify-between gap-3 rounded-md border p-3 dark:border-gray-600"
                                >
                                  <span className="text-sm dark:text-white">
                                    {slot.fromTime} - {slot.toTime}
                                  </span>
                                  <input
                                    type="radio"
                                    name="teacher-available-time"
                                    checked={isSelected}
                                    onChange={() => selectTeacherSlot(slot)}
                                    className="h-4 w-4 text-blue-600"
                                  />
                                </label>
                              );
                            })}

                        {formData.teachers
                          .filter((teacher) =>
                            teacher.role?.toUpperCase().includes("TEACHER")
                          )
                          .map((teacher) => (
                            <div
                              key={teacher.teacherId}
                              className="flex items-center justify-between rounded-md bg-blue-50 px-3 py-2 text-sm dark:bg-gray-700"
                            >
                              <span className="dark:text-white">
                                {teacher.teacherName}{" "}
                                {teacher.timeSlot &&
                                  `- ${teacher.timeSlot.fromTime} to ${teacher.timeSlot.toTime}`}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  removeTeacherSlot(teacher.teacherId)
                                }
                                className="text-xs text-red-600"
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                      </div>
                    )
                  ) : filteredUsers.length > 0 ? (
                    <div className="space-y-2">
                      {filteredUsers.map((user) => (
                        <div
                          key={user.id}
                          className="flex items-center justify-between p-3 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-md"
                        >
                          <div className="flex items-center gap-3">
                            <FaUserCircle className="text-gray-400 dark:text-gray-500" size={20} />
                            <div>
                              <p className="text-sm font-medium dark:text-white">
                                {user.name}
                                {user.role && ` (${user.role.replace(/_/g, " ")})`}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {user.email} {user.role && `(${user.role})`}
                              </p>
                            </div>
                          </div>
                          <input
                            type="checkbox"
                            checked={isUserSelected(user.id)}
                            onChange={() => toggleUser(user)}
                            className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500 dark:ring-offset-gray-800"
                            disabled={loading}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">
                      No attendees found
                    </div>
                  )}
                </div>

              <div className="flex justify-end mt-4 gap-2">
                <button
                  type="button"
                  onClick={() => setShowUserList(false)}
                  disabled={loading}
                  className="px-3 py-1 border text-[#576CBC] rounded disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setShowUserList(false)}
                  disabled={loading}
                  className="px-4 py-1 bg-[#576CBC] text-white rounded disabled:opacity-50"
                >
                  Done
                </button>
              </div>
            </section>
          </div>
        </Dialog>
      </div>
  );
};

export default AddMeeting;