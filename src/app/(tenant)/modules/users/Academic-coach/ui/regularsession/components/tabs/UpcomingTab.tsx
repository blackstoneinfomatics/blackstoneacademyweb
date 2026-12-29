"use client";

import SessionTabTable from "../SessionTabTable";
import {
  SessionInformationGrid,
  SessionStudentList,
  SessionStudentInformation,
  SessionTeacherInformation,
} from "../SessionShared";
import type {
  SessionKind,
  SessionRow,
  SessionTabComponentProps,
} from "../types";

interface UpcomingTabProps extends SessionTabComponentProps {
  sessionKind: SessionKind;
}

// One-to-One component under the Upcoming tab.
function UpcomingOneToOne({
  rows,
}: SessionTabComponentProps) {
  return (
    <SessionTabTable
      tab="upcoming"
      sessionKind="one-to-one"
      rows={rows}
      detailsTitle="Upcoming Class Details"
      detailsClassName="max-w-xl p-2.5"
      renderDetails={(session) => (
        <UpcomingClassDetails session={session} sessionKind="one-to-one" />
      )}
    />
  );
}

// Group component under the Upcoming tab.
function UpcomingGroup({
  rows,
}: SessionTabComponentProps) {
  return (
    <SessionTabTable
      tab="upcoming"
      sessionKind="group"
      rows={rows}
      detailsTitle="Upcoming Class Details"
      renderDetails={(session) => (
        <UpcomingClassDetails session={session} sessionKind="group" />
      )}
    />
  );
}

export default function UpcomingTab({
  sessionKind,
  ...props
}: UpcomingTabProps) {
  return sessionKind === "group" ? (
    <UpcomingGroup {...props} />
  ) : (
    <UpcomingOneToOne {...props} />
  );
}

function UpcomingClassDetails({
  session,
  sessionKind,
}: {
  session: SessionRow;
  sessionKind: SessionKind;
}) {
  const students =
    sessionKind === "group" ? session.students || [] : [session.studentName];
  const classInformation: [string, string][] = [
    [
      "Course Duration",
      `${session.packageDuration || "2 Month"} - ${session.completedDuration} / ${session.courseDuration}`,
    ],
    ["Class Timing", `${session.startTime} – ${session.endTime}`],
    ["Class Mode", session.classMode],
    ["Class Type", sessionKind === "group" ? "Group" : "One To One"],
    ["Class Topic", session.classTopic],
    ["Class Status", "In Progress"],
  ];

  return (
    <div className="space-y-2.5">
      {sessionKind === "one-to-one" && (
        <SessionStudentInformation session={session} />
      )}
      <SessionTeacherInformation session={session} />
      <section className="rounded-lg border border-[#e5e7eb] p-2.5 dark:border-[#555555]">
        <h3 className="mb-3 text-xs font-semibold">Class Information</h3>
        <SessionInformationGrid items={classInformation} />
      </section>
      {sessionKind === "group" && <SessionStudentList students={students} />}
    </div>
  );
}
