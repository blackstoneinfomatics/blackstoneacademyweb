"use client";

import SessionTabTable from "../SessionTabTable";
import {
  FeedbackPanel,
  SessionInformationGrid,
  SessionStudentInformation,
  SessionStudentList,
  SessionTeacherInformation,
} from "../SessionShared";
import type {
  SessionKind,
  SessionRow,
  SessionTabComponentProps,
} from "../types";

interface CompletedTabProps extends SessionTabComponentProps {
  sessionKind: SessionKind;
}

// One-to-One component under the Completed tab.
function CompletedOneToOne({
  rows,
}: SessionTabComponentProps) {
  return (
    <SessionTabTable
      tab="completed"
      sessionKind="one-to-one"
      rows={rows}
      detailsTitle="Completed Class Details"
      renderDetails={(session) => (
        <CompletedClassDetails session={session} sessionKind="one-to-one" />
      )}
    />
  );
}

// Group component under the Completed tab.
function CompletedGroup({
  rows,
}: SessionTabComponentProps) {
  return (
    <SessionTabTable
      tab="completed"
      sessionKind="group"
      rows={rows}
      detailsTitle="Completed Class Details"
      renderDetails={(session) => (
        <CompletedClassDetails session={session} sessionKind="group" />
      )}
    />
  );
}

export default function CompletedTab({
  sessionKind,
  ...props
}: CompletedTabProps) {
  return sessionKind === "group" ? (
    <CompletedGroup {...props} />
  ) : (
    <CompletedOneToOne {...props} />
  );
}

function CompletedClassDetails({
  session,
  sessionKind,
}: {
  session: SessionRow;
  sessionKind: SessionKind;
}) {
  const completionStatus = session.completionStatus || "Regular";
  const isRescheduled = completionStatus === "Rescheduled";
  const isReassigned = completionStatus === "Reassigned";
  const isOneToOne = sessionKind === "one-to-one";
  const students = isOneToOne
    ? [session.studentName]
    : session.students || [];
  const statusInformation: [string, string][] = [];
  if (isRescheduled) {
    statusInformation.push([
      "Rescheduled Reason",
      session.rescheduledReason || "—",
    ]);
  }
  if (isReassigned) {
    statusInformation.push(
      ["Previous Teacher", session.previousTeacherName || "—"],
      ["Reassign", session.reassignReason || "—"],
    );
  }
  const classInformation: [string, string][] = [
    [
      "Course Duration",
      `${session.packageDuration || "2 Month"} - ${session.completedDuration} / ${session.courseDuration}`,
    ],
    ["Class Timing", `${session.startTime} – ${session.endTime}`],
    ["Class Mode", session.classMode],
    ["Class Type", isOneToOne ? "One To One" : "Group"],
    ["Class Topic", session.classTopic],
    ["Class Status", "In Progress"],
    ["Completion Status", completionStatus],
    ...statusInformation,
  ];

  return (
    <div className="space-y-2.5">
      {isOneToOne && <SessionStudentInformation session={session} />}
      <SessionTeacherInformation
        session={session}
        title={
          isReassigned
            ? "Reassigned Teacher Information"
            : "Teacher Information"
        }
      />
      <section className="rounded-lg border border-[#e5e7eb] p-2.5 dark:border-[#555555]">
        <h3 className="mb-3 text-xs font-semibold">Class Information</h3>
        <SessionInformationGrid items={classInformation} />
      </section>
      {!isOneToOne && <SessionStudentList students={students} />}
      {isOneToOne && (
        <>
          <FeedbackPanel heading="Teacher Feedback" />
          <FeedbackPanel heading="Student Feedback" />
        </>
      )}
    </div>
  );
}
