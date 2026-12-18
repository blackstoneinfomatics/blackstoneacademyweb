export type MeetingAttendanceStatus = "present" | "absent";

export interface MeetingAttendanceValue {
  attendanceStatus: MeetingAttendanceStatus;
  minutesAttended: number;
}

export interface MeetingRosterPerson {
  participantId?: string | number | null;
  studentId?: string | number | null;
  teacherId?: string | number | null;
  id?: string | number | null;
  _id?: string | number | null;
  attendanceStatus?: string | null;
  attendee?: string | null;
  organizerId?: string | number | null;
  supervisorId?: string | number | null;
  adminId?: string | number | null;
  participantName?: string | null;
  studentName?: string | null;
  teacherName?: string | null;
  organizerName?: string | null;
  supervisorName?: string | null;
  adminName?: string | null;
  name?: string | null;
  participantEmail?: string | null;
  studentEmail?: string | null;
  teacherEmail?: string | null;
}

export interface MeetingRosterEntry {
  key: string;
  participantId: string;
  name: string;
  isOrganizer: boolean;
  attendanceStatus?: MeetingAttendanceStatus;
}

export interface MeetingAttendanceTracker {
  id: string | null;
  studentId: string;
  name: string;
  startTime: string | null;
  endTime: string | null;
  joined: boolean;
  currentlyJoined: boolean;
  joinedAtMs: number | null;
  totalAttendedMs: number;
  joinTime: string;
  leaveTime: string;
}

interface MeetingRosterSource {
  participants?: MeetingRosterPerson | MeetingRosterPerson[] | null;
  teacher?: MeetingRosterPerson | MeetingRosterPerson[] | null;
  organizer?: MeetingRosterPerson | null;
  supervisor?: MeetingRosterPerson | null;
  admin?: MeetingRosterPerson | null;
}

const normalizeMeetingAttendanceStatus = (
  status?: string | null,
): MeetingAttendanceStatus | undefined => {
  const normalized = status?.trim().toLowerCase();
  return normalized === "present" || normalized === "absent"
    ? normalized
    : undefined;
};

const normalizeMeetingPersonName = (name: string): string =>
  name.trim().replace(/\s+/g, " ").toLowerCase();

export const getMeetingEndTimestamp = (
  selectedDate?: string | null,
  endTime?: string | null,
): number | null => {
  if (!selectedDate || !endTime) return null;

  const isoDate = selectedDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  const parsedDate = new Date(selectedDate);
  if (!isoDate && Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  const year = isoDate ? Number(isoDate[1]) : parsedDate.getFullYear();
  const month = isoDate ? Number(isoDate[2]) : parsedDate.getMonth() + 1;
  const day = isoDate ? Number(isoDate[3]) : parsedDate.getDate();
  const timeParts = endTime
    .trim()
    .match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (!timeParts) return null;

  let hours = Number(timeParts[1]);
  const minutes = Number(timeParts[2]);
  const seconds = Number(timeParts[3] || 0);
  const meridiem = timeParts[4]?.toUpperCase();
  if (
    minutes > 59 ||
    seconds > 59 ||
    (meridiem ? hours < 1 || hours > 12 : hours > 23)
  ) {
    return null;
  }
  if (meridiem) {
    hours = (hours % 12) + (meridiem === "PM" ? 12 : 0);
  }

  const timestamp = new Date(
    year,
    month - 1,
    day,
    hours,
    minutes,
    seconds,
  );
  if (
    timestamp.getFullYear() !== year ||
    timestamp.getMonth() !== month - 1 ||
    timestamp.getDate() !== day
  ) {
    return null;
  }
  return timestamp.getTime();
};

export const getMeetingRoster = (
  meeting: MeetingRosterSource | null | undefined,
): MeetingRosterEntry[] => {
  if (!meeting) return [];

  const people = [meeting.participants, meeting.teacher].flatMap((value) =>
    Array.isArray(value) ? value : value ? [value] : [],
  );
  const participantsById = new Map<string, MeetingRosterEntry>();
  const participantsWithoutId: MeetingRosterEntry[] = [];

  people.forEach((person, index) => {
    const participantId =
      [
        person.participantId,
        person.teacherId,
        person.studentId,
        person.organizerId,
        person.supervisorId,
        person.adminId,
        person.id,
        person._id,
      ]
        .map((id) => (id === null || id === undefined ? "" : String(id).trim()))
        .find(Boolean) ?? "";
    const name =
      person.participantName ||
      person.teacherName ||
      person.studentName ||
      person.organizerName ||
      person.supervisorName ||
      person.adminName ||
      person.name ||
      participantId ||
      "Participant";
    const attendanceStatus = normalizeMeetingAttendanceStatus(
      person.attendanceStatus || person.attendee,
    );
    const entry: MeetingRosterEntry = {
      key: participantId ? `participant:${participantId}` : `missing:${index}`,
      participantId,
      name,
      isOrganizer: false,
      attendanceStatus,
    };

    if (!participantId) {
      participantsWithoutId.push(entry);
    } else if (!participantsById.has(participantId.toLowerCase())) {
      participantsById.set(participantId.toLowerCase(), entry);
    } else {
      const existing = participantsById.get(participantId.toLowerCase());
      if (existing && !existing.attendanceStatus && attendanceStatus) {
        participantsById.set(participantId.toLowerCase(), {
          ...existing,
          attendanceStatus,
        });
      }
    }
  });

  const roster = Array.from(participantsById.values()).concat(
    participantsWithoutId,
  );
  const organizerId =
    [
      meeting.organizer?.organizerId,
      meeting.supervisor?.supervisorId,
      meeting.admin?.adminId,
      meeting.organizer?.participantId,
      meeting.organizer?.teacherId,
      meeting.organizer?.studentId,
      meeting.organizer?.id,
      meeting.organizer?._id,
    ]
      .map((id) => (id === null || id === undefined ? "" : String(id).trim()))
      .find(Boolean) ?? "";
  const organizerName =
    meeting.organizer?.organizerName ||
    meeting.supervisor?.supervisorName ||
    meeting.admin?.adminName ||
    meeting.organizer?.participantName ||
    meeting.organizer?.teacherName ||
    meeting.organizer?.studentName ||
    meeting.organizer?.name ||
    "Organizer";
  const organizerAttendanceStatus = normalizeMeetingAttendanceStatus(
    meeting.organizer?.attendanceStatus ||
      meeting.organizer?.attendee ||
      meeting.supervisor?.attendanceStatus ||
      meeting.supervisor?.attendee ||
      meeting.admin?.attendanceStatus ||
      meeting.admin?.attendee,
  );
  const existingOrganizerIndex = roster.findIndex(
    (person) =>
      (organizerId &&
        person.participantId.toLowerCase() === organizerId.toLowerCase()) ||
      normalizeMeetingPersonName(person.name) ===
        normalizeMeetingPersonName(organizerName),
  );

  if (existingOrganizerIndex >= 0) {
    roster[existingOrganizerIndex] = {
      ...roster[existingOrganizerIndex],
      isOrganizer: true,
      attendanceStatus:
        organizerAttendanceStatus ??
        roster[existingOrganizerIndex].attendanceStatus,
    };
  } else {
    roster.unshift({
      key: organizerId ? `organizer:${organizerId}` : "organizer:unknown",
      participantId: organizerId,
      name: organizerName,
      isOrganizer: true,
      attendanceStatus: organizerAttendanceStatus,
    });
  }

  return roster;
};

export const createMeetingAttendanceTracker = (
  roster: MeetingRosterEntry[],
): MeetingAttendanceTracker[] =>
  roster.map((person) => ({
    id: null,
    studentId: person.participantId,
    name: person.name,
    startTime: null,
    endTime: null,
    joined: false,
    currentlyJoined: false,
    joinedAtMs: null,
    totalAttendedMs: 0,
    joinTime: "",
    leaveTime: "",
  }));

export const recordMeetingParticipantJoined = (
  attendance: MeetingAttendanceTracker[],
  jitsiId: string,
  displayName: string,
  joinTime: string,
  nowMs: number,
): MeetingAttendanceTracker[] => {
  const marker = "| ID :";
  const markerIndex = displayName.indexOf(marker);
  const name =
    (markerIndex >= 0 ? displayName.slice(0, markerIndex) : displayName).trim() ||
    "Guest";
  const extractedId =
    markerIndex >= 0
      ? displayName
          .slice(markerIndex + marker.length)
          .replace(/\s/g, "")
          .trim()
      : "";
  const normalizedId = extractedId.toLowerCase();
  const normalizedName = normalizeMeetingPersonName(name);
  const rosterIndex = extractedId
    ? attendance.findIndex(
        (person) => person.studentId.trim().toLowerCase() === normalizedId,
      )
    : -1;
  const nameIndex = attendance.findIndex(
    (person) => normalizeMeetingPersonName(person.name) === normalizedName,
  );
  const jitsiIndex = attendance.findIndex((person) => person.id === jitsiId);
  const index =
    rosterIndex >= 0 ? rosterIndex : nameIndex >= 0 ? nameIndex : jitsiIndex;
  const updated = [...attendance];

  if (index >= 0) {
    const person = updated[index];
    if (person.currentlyJoined) return attendance;
    updated[index] = {
      ...person,
      id: jitsiId,
      studentId: person.studentId || extractedId || jitsiId,
      name: person.name || name,
      joined: true,
      currentlyJoined: true,
      joinedAtMs: nowMs,
      joinTime,
      leaveTime: "",
    };
    return updated;
  }

  updated.push({
    id: jitsiId,
    studentId: extractedId || jitsiId,
    name,
    startTime: null,
    endTime: null,
    joined: true,
    currentlyJoined: true,
    joinedAtMs: nowMs,
    totalAttendedMs: 0,
    joinTime,
    leaveTime: "",
  });
  return updated;
};

export const recordMeetingParticipantLeft = (
  attendance: MeetingAttendanceTracker[],
  jitsiId: string,
  leaveTime: string,
  nowMs: number,
): MeetingAttendanceTracker[] =>
  attendance.map((person) => {
    if (
      (person.id !== jitsiId &&
        person.studentId.trim().toLowerCase() !== jitsiId.trim().toLowerCase()) ||
      !person.currentlyJoined
    ) {
      return person;
    }
    const elapsedMs =
      person.joinedAtMs === null
        ? 0
        : Math.max(0, nowMs - person.joinedAtMs);
    return {
      ...person,
      joined: true,
      currentlyJoined: false,
      joinedAtMs: null,
      totalAttendedMs: person.totalAttendedMs + elapsedMs,
      leaveTime,
    };
  });

export const getMeetingAttendanceValue = (
  joinedAtMs: number | null,
  endedAtMs: number | null,
): MeetingAttendanceValue => ({
  attendanceStatus: joinedAtMs === null ? "absent" : "present",
  minutesAttended:
    joinedAtMs === null
      ? 0
      : Math.floor(
          Math.max(0, (endedAtMs ?? Date.now()) - joinedAtMs) / 60000,
        ),
});

export const getParticipantMeetingAttendance = (
  participantId: string,
  attendance: MeetingAttendanceTracker[],
  endedAtMs: number | null,
): MeetingAttendanceValue => {
  const normalizedId = participantId.trim().toLowerCase();
  const person = attendance.find(
    (attendee) => attendee.studentId.trim().toLowerCase() === normalizedId,
  );
  if (!person?.joined) {
    return { attendanceStatus: "absent", minutesAttended: 0 };
  }

  const ongoingDuration =
    person.currentlyJoined && person.joinedAtMs !== null
      ? Math.max(0, (endedAtMs ?? Date.now()) - person.joinedAtMs)
      : 0;
  return {
    attendanceStatus: "present",
    minutesAttended: Math.floor(
      Math.max(0, person.totalAttendedMs + ongoingDuration) / 60000,
    ),
  };
};

export const getTrackedMeetingAttendance = (
  attendee: MeetingAttendanceTracker,
  endedAtMs: number | null,
): MeetingAttendanceValue => {
  if (!attendee.joined) {
    return { attendanceStatus: "absent", minutesAttended: 0 };
  }

  const ongoingDuration =
    attendee.currentlyJoined && attendee.joinedAtMs !== null
      ? Math.max(0, (endedAtMs ?? Date.now()) - attendee.joinedAtMs)
      : 0;
  return {
    attendanceStatus: "present",
    minutesAttended: Math.floor(
      Math.max(0, attendee.totalAttendedMs + ongoingDuration) / 60000,
    ),
  };
};

export const getMeetingRosterAttendance = (
  person: MeetingRosterEntry,
  attendance: MeetingAttendanceTracker[],
  endedAtMs: number | null,
  meetingDurationMs = 0,
): MeetingAttendanceValue => {
  const normalizedId = person.participantId.trim().toLowerCase();
  const normalizedName = normalizeMeetingPersonName(person.name);
  const attendee = attendance.find((entry) =>
    normalizedId
      ? entry.studentId.trim().toLowerCase() === normalizedId
      : normalizeMeetingPersonName(entry.name) === normalizedName,
  );

  if (!attendee?.joined && person.attendanceStatus === "present") {
    return {
      attendanceStatus: "present",
      minutesAttended: Math.floor(Math.max(0, meetingDurationMs) / 60000),
    };
  }
  if (!attendee?.joined) {
    return { attendanceStatus: "absent", minutesAttended: 0 };
  }

  return getTrackedMeetingAttendance(attendee, endedAtMs);
};

export const getUnlistedMeetingAttendees = (
  roster: MeetingRosterEntry[],
  attendance: MeetingAttendanceTracker[],
): MeetingAttendanceTracker[] =>
  attendance.filter(
    (attendee) =>
      attendee.joined &&
      !roster.some(
        (person) =>
          (person.participantId &&
            person.participantId.trim().toLowerCase() ===
              attendee.studentId.trim().toLowerCase()) ||
          normalizeMeetingPersonName(person.name) ===
            normalizeMeetingPersonName(attendee.name),
      ),
  );

export const getMeetingMinutesErrorMessage = (
  responseBody: string,
  status: number,
): string => {
  const fallback = responseBody.trim() || `Request failed (${status}).`;

  if (!responseBody.trim()) return fallback;

  const getMessages = (value: unknown): string[] => {
    if (typeof value === "string" && value.trim()) return [value.trim()];
    if (Array.isArray(value)) return value.flatMap(getMessages);
    if (!value || typeof value !== "object") return [];

    const record = value as Record<string, unknown>;
    const directMessages = [
      record.message,
      record.error,
      record.validationMessage,
      record.validationErrors,
      record.detail,
    ].flatMap(getMessages);
    if (directMessages.length) return directMessages;

    if (Array.isArray(record.errors)) return getMessages(record.errors);
    if (record.errors && typeof record.errors === "object") {
      const errors = record.errors as Record<string, unknown>;
      return Object.keys(errors).flatMap((key) =>
        getMessages(errors[key]).map((message) => `${key}: ${message}`),
      );
    }

    return [];
  };

  try {
    const parsed: unknown = JSON.parse(responseBody);
    const bodyMessages = getMessages(parsed);
    if (bodyMessages.length) return bodyMessages.join(", ");

    if (parsed && typeof parsed === "object" && "data" in parsed) {
      const nestedMessages = getMessages(
        (parsed as Record<string, unknown>).data,
      );
      if (nestedMessages.length) return nestedMessages.join(", ");
    }

    if (typeof parsed === "string" && parsed.trim()) return parsed.trim();
  } catch {
    return fallback;
  }

  return fallback;
};
