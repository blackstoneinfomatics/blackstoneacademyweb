"use client";

import BaseLayout1 from "@/app/(tenant)/modules/users/Academic-coach/components/BaseLayout1";
import AcademicHeader from "../../components/academicHeader";

export default function LeaveManagementPage() {
  return (
    <BaseLayout1>
      <AcademicHeader currentSection="Leave Management" />
      <section className="rounded-xl bg-white p-5 shadow-sm dark:bg-[#343434]">
        <h2 className="text-lg font-semibold">Leave Management</h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Submit a leave request using the Request for Leave button above.
        </p>
      </section>
    </BaseLayout1>
  );
}
