"use client";

import { useState, type ReactNode } from "react";
import { MoreVertical, X } from "lucide-react";
import {
  formatDate,
  SessionModeLabel,
  SessionStatusPill,
  StudentStack,
} from "./SessionShared";
import type { SessionKind, SessionRow, SessionTab } from "./types";

interface SessionTabTableProps {
  tab: SessionTab;
  sessionKind: SessionKind;
  rows: SessionRow[];
  detailsTitle: string;
  detailsClassName?: string;
  renderDetails: (session: SessionRow) => ReactNode;
}

export default function SessionTabTable({
  tab,
  sessionKind,
  rows,
  detailsTitle,
  detailsClassName = "max-w-3xl p-5",
  renderDetails,
}: SessionTabTableProps) {
  const [actionMenuFor, setActionMenuFor] = useState<string | null>(null);
  const [selectedSession, setSelectedSession] = useState<SessionRow | null>(
    null,
  );
  const headings =
    tab === "upcoming"
      ? [
          "Class ID",
          sessionKind === "group" ? "Student List" : "Student Name",
          "Course Name",
          "Class Mode",
          "Teacher Name",
          "Class Topic",
          "Course Duration",
          "Date & Time",
          "Action",
        ]
      : tab === "rescheduled"
        ? [
            "Class ID",
            sessionKind === "group" ? "Student List" : "Student Name",
            "Course Name",
            "Teacher Name",
            "Class Mode",
            sessionKind === "group"
              ? "Class Topic & Day"
              : "Class Topic & Duration",
            "Previous Date",
            "Rescheduled Date & Time",
            "Rescheduled Reason",
            "Action",
          ]
        : tab === "completed"
          ? [
              "Class ID",
              sessionKind === "group" ? "Student List" : "Student Name",
              "Course Name",
              "Teacher Name",
              "Class Mode",
              "Class Topic & Day",
              "Class Date & Time",
              "Class Duration",
              "Completion Status",
              "Action",
            ]
          : [
              "Class ID",
              sessionKind === "group" ? "Student List" : "Student Name",
              "Course Name",
              "Teacher Name",
              "Class Mode",
              "Class Topic & Day",
              "Class Date & Time",
              "Cancellation Reason",
              "Cancel Status",
              "Action",
            ];

  return (
    <>
      <div className="overflow-x-auto rounded-md">
        <table className="w-full min-w-[1050px] table-auto text-left">
          <thead className="bg-[#4C6993] text-[11px] text-white dark:bg-[#6087C0]">
            <tr>
              {headings.map((heading) => (
                <th
                  key={heading}
                  className="whitespace-nowrap border border-[#4C6993] px-2.5 py-3 font-medium dark:border-[#6087C0]"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-[11px] text-[#17243E] dark:text-[#FDFDFD]">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={headings.length}
                  className="px-4 py-10 text-center text-[#7b8494] dark:text-gray-300"
                >
                  No sessions match your search.
                </td>
              </tr>
            ) : (
              rows.map((session, index) => (
                <tr
                  key={session.id}
                  className={
                    index % 2 === 0
                      ? "bg-white dark:bg-[#2C2C2C]"
                      : "bg-[#F8F8F8] dark:bg-[#303030]"
                  }
                >
                  <td className="whitespace-nowrap px-2.5 py-2.5">
                    {session.classId}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-2">
                    {sessionKind === "group" ? (
                      <StudentStack students={session.students || []} />
                    ) : (
                      session.studentName
                    )}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-2">
                    {session.courseName}
                  </td>
                  {tab === "upcoming" ? (
                    <>
                      <td className="whitespace-nowrap px-2.5 py-2">
                        <SessionModeLabel mode={session.classMode} />
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-2">
                        {session.teacherName}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-2">
                        {session.classTopic}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-2">
                        {session.completedDuration} / {session.courseDuration}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-2">
                        <div className="font-medium">{session.classDays}</div>
                        <div className="mt-0.5 text-[9px] text-[#526078] dark:text-gray-400">
                          {session.startTime} – {session.endTime}
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="whitespace-nowrap px-2.5 py-2">
                        {session.teacherName}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-2">
                        <SessionModeLabel mode={session.classMode} />
                      </td>
                      <td className="min-w-[145px] px-2.5 py-2">
                        <div className="font-medium">
                          {session.completedDuration} / {session.courseDuration}
                        </div>
                        <div className="mt-0.5 text-[9px] text-[#526078] dark:text-gray-400">
                          {session.classTopic}
                          {sessionKind === "group" && ` · ${session.classDays}`}
                        </div>
                      </td>
                      {tab === "rescheduled" ? (
                        <>
                          <td className="whitespace-nowrap px-2.5 py-2">
                            {formatDate(session.previousDate || "")}
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-2">
                            <div className="font-medium">
                              {formatDate(session.rescheduledDate || "")}
                            </div>
                            <div className="mt-0.5 text-[9px] text-[#526078] dark:text-gray-400">
                              {session.startTime} – {session.endTime}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-2">
                            {session.rescheduledReason}
                          </td>
                        </>
                      ) : tab === "completed" ? (
                        <>
                          <td className="whitespace-nowrap px-2.5 py-2">
                            <div className="font-medium">
                              {formatDate(session.classDate || "")}
                            </div>
                            <div className="mt-0.5 text-[9px] text-[#526078] dark:text-gray-400">
                              {session.startTime} – {session.endTime}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-2">
                            {session.classDuration}
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-2">
                            <SessionStatusPill
                              status={session.completionStatus || "Regular"}
                              kind="completion"
                            />
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="whitespace-nowrap px-2.5 py-2">
                            <div className="font-medium">
                              {formatDate(session.classDate || "")}
                            </div>
                            <div className="mt-0.5 text-[9px] text-[#526078] dark:text-gray-400">
                              {session.startTime} – {session.endTime}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-2">
                            {session.cancellationReason}
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-2">
                            <SessionStatusPill
                              status={session.cancelStatus || "Regular"}
                              kind="cancellation"
                            />
                          </td>
                        </>
                      )}
                    </>
                  )}
                  <td className="w-10 px-2 py-2 text-center">
                    <div className="relative inline-block">
                      <button
                        type="button"
                        aria-label={`Actions for ${session.classId}`}
                        aria-expanded={actionMenuFor === session.id}
                        onClick={() =>
                          setActionMenuFor((current) =>
                            current === session.id ? null : session.id,
                          )
                        }
                        className="rounded p-1 text-[#596273] hover:bg-[#edf1f8] dark:text-white dark:hover:bg-[#3a3a3a]"
                      >
                        <MoreVertical size={15} />
                      </button>
                      {actionMenuFor === session.id && (
                        <div className="absolute right-0 top-full z-20 w-36 rounded-md border border-[#e4e6eb] bg-white py-1 shadow-lg dark:border-[#5F5959] dark:bg-[#252525]">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSession(session);
                              setActionMenuFor(null);
                            }}
                            className="w-full px-3 py-2 text-left text-xs text-[#344054] hover:bg-[#f4f6fa] dark:text-white dark:hover:bg-[#343434]"
                          >
                            View Details
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedSession && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedSession(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="regular-session-details-title"
            className={`w-full ${detailsClassName} rounded-lg bg-white text-[#17233c] shadow-xl dark:bg-[#252525] dark:text-white`}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="regular-session-details-title"
                className="text-sm font-semibold"
              >
                {detailsTitle}
              </h2>
              <button
                type="button"
                aria-label="Close session details"
                onClick={() => setSelectedSession(null)}
                className="rounded p-1 text-[#667085] hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-[#343434]"
              >
                <X size={15} />
              </button>
            </div>
            {renderDetails(selectedSession)}
          </section>
        </div>
      )}
    </>
  );
}
