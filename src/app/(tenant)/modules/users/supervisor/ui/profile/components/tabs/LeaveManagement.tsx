import React from "react";
import { LuPlus } from "react-icons/lu";
import { ProfileCard } from "../ProfileShared";

const LeaveManagement = () => {
  const leaveCards = [
    { label: "Total Leaves", value: 12 },
    { label: "Used Leaves", value: 4 },
    { label: "Available Leaves", value: 8 },
  ];

  return (
    <div className="space-y-4">

      <div className="flex items-center justify-between">

        <h2 className="font-semibold text-[#010e30] dark:text-white">
          Leave Management
        </h2>

        <button className="flex items-center gap-2 rounded-lg bg-[#576CBC] px-4 py-2 text-sm text-white">
          <LuPlus size={16} />
          Apply Leave
        </button>

      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {leaveCards.map((item) => (
          <div
            key={item.label}
            className="rounded-lg bg-white p-4 dark:bg-[#30343f]"
          >
            <p className="text-sm text-[#667085] dark:text-gray-400">
              {item.label}
            </p>

            <h3 className="mt-2 text-2xl font-semibold text-[#576CBC]">
              {item.value}
            </h3>
          </div>
        ))}

      </div>

      <ProfileCard title="Leave History">

        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="bg-[#f1f2f8] text-[#010e30] dark:bg-[#414654] dark:text-white">
              <tr>
                {[
                  "Leave Type",
                  "From Date",
                  "To Date",
                  "Total Days",
                  "Reason",
                  "Status",
                ].map((heading) => (
                  <th key={heading} className="p-3 font-medium">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              <tr>
                <td
                  colSpan={6}
                  className="p-8 text-center text-gray-500"
                >
                  No leave requests available
                </td>
              </tr>
            </tbody>
          </table>
        </div>

      </ProfileCard>

    </div>
  );
};

export default LeaveManagement;