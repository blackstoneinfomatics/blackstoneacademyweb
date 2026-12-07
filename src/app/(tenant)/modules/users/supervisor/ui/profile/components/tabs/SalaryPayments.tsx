import React from "react";
import {
  ProfileCard,
  DetailRow,
} from "../ProfileShared";

const SalaryPayments = () => {
  return (
    <div className="space-y-4">

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        {[
          { label: "Monthly Salary", value: "₹24,500" },
          { label: "Total Earnings", value: "₹0" },
          { label: "Pending Payment", value: "₹0" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-lg bg-white p-4 dark:bg-[#30343f]"
          >
            <p className="text-sm text-[#667085] dark:text-gray-400">
              {item.label}
            </p>

            <h3 className="mt-2 text-2xl font-semibold text-[#010e30] dark:text-white">
              {item.value}
            </h3>
          </div>
        ))}

      </div>

      <ProfileCard title="Salary Details">
        <div className="space-y-3">
          <DetailRow label="Salary Type" value="Monthly" />
          <DetailRow label="Basic Salary" value="₹24,500" />
          <DetailRow label="Payment Method" value="Bank Transfer" />
        </div>
      </ProfileCard>

      <ProfileCard title="Payment History">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="bg-[#f1f2f8] text-[#010e30] dark:bg-[#414654] dark:text-white">
              <tr>
                {["Month", "Amount", "Payment Date", "Status", "Payslip"].map(
                  (heading) => (
                    <th key={heading} className="p-3 font-medium">
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              <tr>
                <td
                  colSpan={5}
                  className="p-8 text-center text-gray-500"
                >
                  No payment records available
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </ProfileCard>

    </div>
  );
};

export default SalaryPayments;