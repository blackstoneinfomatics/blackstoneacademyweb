"use client";

import BaseLayout3 from "@/app/(tenant)/modules/users/supervisor/components/BaseLayout3";
import SupervisorHeader from "../../../../components/supervisorHeader";
import { getLeaveRequest } from "../../leaveData";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  FileText,
  GraduationCap,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import Link from "next/link";

const teacherProfiles: Record<
  string,
  { id: string; email: string; phone: string; joined: string; employment: string }
> = {
  "Arjun Kumar": {
    id: "TCH-1001",
    email: "arjun.kumar@academia.in",
    phone: "+91 98765 43210",
    joined: "12 Feb 2026",
    employment: "Full-time",
  },
  "Priya Devi": {
    id: "TCH-1002",
    email: "priya.devi@academia.in",
    phone: "+91 98765 43211",
    joined: "18 Mar 2025",
    employment: "Full-time",
  },
  "Karthik Raj": {
    id: "TCH-1003",
    email: "karthik.raj@academia.in",
    phone: "+91 98765 43212",
    joined: "05 Jun 2024",
    employment: "Full-time",
  },
  "Suresh Babu": {
    id: "TCH-1004",
    email: "suresh.babu@academia.in",
    phone: "+91 98765 43213",
    joined: "21 Jan 2025",
    employment: "Full-time",
  },
};

export default function ReviewLeaveRequestPage() {
  const { requestId } = useParams<{ requestId: string }>();
  const request = getLeaveRequest(requestId);

  if (!request) {
    return (
      <BaseLayout3>
        <SupervisorHeader
          currentSection="Leave Management"
          showBackButton
          showBackPath="/modules/users/supervisor/ui/Leavemanagement"
        />
        <main className="min-h-screen bg-[#F2F3FA] p-5 dark:bg-[#252525]">
          <section className="rounded-lg bg-white p-6 text-sm text-gray-600 dark:bg-[#1d1d1d] dark:text-gray-300">
            Leave request not found.{" "}
            <Link
              href="/modules/users/supervisor/ui/Leavemanagement"
              className="font-medium text-[#576CBC] hover:underline"
            >
              Return to Leave Management
            </Link>
          </section>
        </main>
      </BaseLayout3>
    );
  }

  return <ReviewLeaveRequest request={request} />;
}

function ReviewLeaveRequest({ request }: { request: NonNullable<ReturnType<typeof getLeaveRequest>> }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const assignedQuery = Number(searchParams.get("assignedClasses") ?? 0);
  const assignedCount = Number.isFinite(assignedQuery)
    ? Math.min(request.classesAffected, Math.max(0, assignedQuery))
    : 0;
  const unassignedCount = Math.max(0, request.classesAffected - assignedCount);
  const profile = teacherProfiles[request.teacherName] ?? {
    id: "TCH-1020",
    email: "teacher@academia.in",
    phone: "+91 98765 43210",
    joined: "12 Feb 2026",
    employment: "Full-time",
  };
  const documents =
    request.leaveType === "Medical Leave"
      ? [
          { name: "Discharge_Summary_Apollo.pdf", size: "248 KB" },
          { name: "Doctor_Certificate.pdf", size: "132 KB" },
        ]
      : [];
  const reason =
    request.leaveType === "Medical Leave"
      ? "Minor surgery scheduled at Apollo Hospital, Chennai. Doctor has advised three days of rest. Discharge summary attached."
      : request.leaveType === "Family Emergency"
        ? "I need time away to attend to an urgent family matter."
        : request.leaveType === "Personal Reasons"
          ? "I am requesting leave to attend to a personal commitment."
          : "Please review my leave request for the dates listed above.";
  const statusClass =
    request.status === "Approved"
      ? "bg-[#eaf8ed] text-[#328344]"
      : request.status === "Rejected"
        ? "bg-[#f9e5e5] text-[#d84a4a]"
        : request.status === "Cancelled"
          ? "bg-[#e8f0f3] text-[#577c8a]"
          : "bg-[#fff4df] text-[#c77a00]";

  return (
    <BaseLayout3>
      <SupervisorHeader
        currentSection="Leave Management"
        showBackButton
        showBackPath="/modules/users/supervisor/ui/Leavemanagement"
      />
      <main className="min-h-screen bg-[#F2F3FA] rounded-md p-2 dark:bg-[#252525] sm:p-4">
        <h1 className="mb-3 text-lg font-semibold text-[#111c38] dark:text-white">
          Review request
        </h1>

        <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[minmax(0,1.8fr)_minmax(290px,1fr)]">
          <div className="grid min-w-0 gap-3">
            <section className="rounded-lg border border-[#e7e9ef] bg-white p-4 dark:border-[#3c3c3c] dark:bg-[#1d1d1d]">
              <h2 className="mb-3 text-sm font-semibold">Teacher Information</h2>
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#edf2ff] text-lg font-semibold text-[#2445a1]">
                  {request.teacherName
                    .split(" ")
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-semibold text-[#111c38] dark:text-white">
                      {request.teacherName}
                    </h3>
                    <span className="rounded-full bg-[#d9f3df] px-2.5 py-1 text-[10px] font-medium text-[#318345]">
                      Present
                    </span>
                    <span className="rounded-full bg-[#eef0f5] px-2.5 py-1 text-[10px] text-[#47516a] dark:bg-[#353535] dark:text-gray-300">
                      ● {profile.employment}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Joined {profile.joined}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-slate-500 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <UserRound size={12} /> {profile.id}
                    </span>
                    <span className="flex items-center gap-1">
                      <GraduationCap size={12} /> {request.courseName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Mail size={12} /> {profile.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone size={12} /> {profile.phone}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-lg border border-[#e7e9ef] bg-white p-4 dark:border-[#3c3c3c] dark:bg-[#1d1d1d]">
              <h2 className="mb-4 text-sm font-semibold">Leave Information</h2>
              <div className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
                <InfoField label="Leave Type" value={request.leaveType} />
                <InfoField label="Start Date" value={request.fromDate} />
                <InfoField label="End Date" value={request.toDate} />
                <InfoField label="Total Leave Days" value={`${request.days} ${request.days === "1" ? "day" : "days"}`} />
                <InfoField label="Request Submitted" value={`${request.requestedDate}, 04:10 PM`} />
                <div>
                  <p className="mb-1 text-xs text-slate-400">Current Status</p>
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-medium ${statusClass}`}>
                    {request.status}
                  </span>
                </div>
                <InfoField label="Leave Balance" value="Casual 4 · Medical 7" />
              </div>
              <div className="mt-4 rounded-md bg-[#f2f3f6] p-3 dark:bg-[#292929]">
                <p className="mb-1 text-[10px] font-medium text-slate-500 dark:text-gray-400">
                  Reason for leave
                </p>
                <p className="text-xs leading-relaxed text-[#26324d] dark:text-gray-200">
                  {reason}
                </p>
              </div>
            </section>

            <section className="min-h-[190px] rounded-lg border border-[#e7e9ef] bg-white p-4 dark:border-[#3c3c3c] dark:bg-[#1d1d1d]">
              <h2 className="mb-3 text-sm font-semibold">Supporting Documents</h2>
              {documents.length > 0 ? (
                <div className="grid gap-2">
                  {documents.map((document) => (
                    <div
                      key={document.name}
                      className="flex items-center justify-between gap-3 rounded-md border border-[#e7e9ef] px-3 py-2 dark:border-[#3c3c3c]"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <FileText size={16} className="shrink-0 text-[#576CBC]" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium">{document.name}</p>
                          <p className="text-[10px] text-slate-400">
                            {document.size} · uploaded {request.requestedDate}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="shrink-0 text-xs font-medium text-[#576CBC] hover:underline"
                      >
                        View
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-md bg-[#f7f8fa] p-3 text-xs text-slate-500 dark:bg-[#292929] dark:text-gray-400">
                  No supporting documents were attached to this request.
                </p>
              )}
            </section>
          </div>

          <aside className="grid min-w-0 gap-3">
            <section className="rounded-lg border border-[#e7e9ef] bg-white p-4 dark:border-[#3c3c3c] dark:bg-[#1d1d1d]">
              <h2 className="mb-3 text-sm font-semibold">Impact on classes</h2>
              <div className="rounded-md bg-[#fff9e9] p-3 text-[#b77700] dark:bg-[#39301e] dark:text-[#f3c36c]">
                <p className="text-sm font-semibold">
                  {request.classesAffected} scheduled classes affected
                </p>
                <p className="mt-1 text-[10px] leading-relaxed">
                  {request.fromDate} – {request.toDate} · Substitutes must be assigned before this leave can be approved.
                </p>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <MetricCard label="Unassigned" value={unassignedCount} color="text-[#d88400]" />
                <MetricCard label="Assigned" value={assignedCount} color="text-[#328344]" />
                <MetricCard label="Reschedule" value="0" color="text-[#173c9a]" />
              </div>
            </section>

            <section className="rounded-lg border border-[#e7e9ef] bg-white p-4 dark:border-[#3c3c3c] dark:bg-[#1d1d1d]">
              <h2 className="mb-3 text-sm font-semibold">Actions</h2>
              <button
                type="button"
                onClick={() =>
                  router.push(
                    `/modules/users/supervisor/ui/Leavemanagement/reassign/${encodeURIComponent(request.requestId)}`,
                  )
                }
                className="flex h-9 w-full items-center justify-center rounded-md bg-[#576CBC] px-3 text-xs font-medium text-white hover:bg-[#465ba9]"
              >
                Reassign Classes
              </button>
              <button
                type="button"
                disabled={assignedCount < request.classesAffected}
                className="mt-2 h-9 w-full rounded-md bg-[#e6e8ed] px-3 text-xs font-medium text-[#9ba1ad] disabled:cursor-not-allowed dark:bg-[#343434] dark:text-gray-500"
              >
                Approve Leave
              </button>
              <p className="mt-2 text-[10px] leading-relaxed text-slate-400">
                Assign a substitute teacher to each affected class to enable leave approval.
              </p>
              <button
                type="button"
                className="mt-3 h-9 w-full rounded-md border border-[#e84a4a] px-3 text-xs font-medium text-[#d83d3d] hover:bg-[#fff5f5] dark:hover:bg-[#3b2525]"
              >
                Reject Leave
              </button>
            </section>

            <section className="rounded-lg border border-[#e7e9ef] bg-white p-4 dark:border-[#3c3c3c] dark:bg-[#1d1d1d]">
              <h2 className="mb-3 text-sm font-semibold">Request Timeline</h2>
              <div className="border-l border-[#d7dce5] pl-3">
                <p className="text-xs font-medium">Request submitted</p>
                <p className="mt-1 text-[10px] text-slate-400">
                  {request.requestedDate} · 04:10 PM
                </p>
                <div className="mt-3">
                  <p className="text-xs font-medium">Request status</p>
                  <p className={`mt-1 text-[10px] font-medium ${statusClass.replace(/bg-\S+/g, "")}`}>
                    {request.status}
                  </p>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </main>
    </BaseLayout3>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-xs text-slate-400">{label}</p>
      <p className="truncate text-xs font-medium text-[#26324d] dark:text-gray-200">
        {value}
      </p>
    </div>
  );
}

function MetricCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number | string;
  color: string;
}) {
  return (
    <div className="rounded-md bg-[#f7f8fa] p-2.5 dark:bg-[#292929]">
      <p className="truncate text-[10px] text-slate-500 dark:text-gray-400">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${color}`}>{value}</p>
    </div>
  );
}
