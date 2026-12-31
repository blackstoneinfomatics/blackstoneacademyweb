import { ChevronRight } from "lucide-react";

type EmploymentDetailsProps = {
  onViewSalaryHistory: () => void;
};

const informationColumns = [
  [
    { label: "Employee ID", value: "AC-0012" },
    { label: "Reporting Admin", value: "Dr. Anitha Krishnan, Director – Admin" },
    { label: "Employment Status", value: "Active" },
    { label: "Probation Status", value: "Completed" },
  ],
  [
    { label: "Designation", value: "Academic Coach – UI/UX Designer" },
    { label: "Employment Type", value: "Full-time · Permanent" },
    { label: "Work Location", value: "Academic Campus, Chennai (Main)" },
  ],
  [
    { label: "Department", value: "Academic Operations" },
    { label: "Joining Date", value: "14 Jun 2019" },
    { label: "Work Email", value: "arjunkumar.sundaram@academia.edu.in" },
  ],
];

const employmentHistory = [
  {
    designation: "Academic Coach – UI/UX Designer",
    from: "01 Apr 2024",
    to: "Present",
    change: "Promotion",
  },
  {
    designation: "Senior Teacher – UI/UX Designer",
    from: "01 Apr 2022",
    to: "31 Mar 2024",
    change: "Promotion",
  },
  {
    designation: "Teacher – UI/UX Designer",
    from: "05 Sep 2019",
    to: "31 Mar 2022",
    change: "Joined",
  },
];

const EmploymentDetails = ({
  onViewSalaryHistory,
}: EmploymentDetailsProps) => {
  return (
    <div className="space-y-3">
      <section className="rounded-lg bg-white p-3 dark:bg-[#30343f]">
        <h2 className="mb-3 text-sm font-semibold text-[#010e30] dark:text-white">
          Teacher Information
        </h2>
        <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {informationColumns.map((column, columnIndex) => (
            <div key={columnIndex} className="space-y-3">
              {column.map((item) => (
                <div key={item.label} className="min-w-0">
                  <p className="text-[12px] font-medium text-[#101828] dark:text-gray-200">
                    {item.label}
                  </p>
                  <p className="mt-1 break-words text-[11px] leading-4 text-[#344054] dark:text-gray-400">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg bg-white p-3 dark:bg-[#30343f]">
        <div className="mb-3 flex items-center justify-between gap-3 px-1">
          <h2 className="text-[13px] font-semibold text-[#101828] dark:text-white">
            Employment History
          </h2>
          <button
            type="button"
            onClick={onViewSalaryHistory}
            className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#063b9e] hover:underline dark:text-blue-300"
          >
            View salary history
            <ChevronRight aria-hidden="true" size={14} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-left">
            <thead>
              <tr className="bg-[#49658d] text-white">
                <th className="w-[30%] px-3 py-3 text-[11px] font-medium">
                  Designation
                </th>
                <th className="w-[30%] px-3 py-3 text-[11px] font-medium">
                  From
                </th>
                <th className="w-[24%] px-3 py-3 text-[11px] font-medium">
                  To
                </th>
                <th className="w-[16%] px-3 py-3 text-[11px] font-medium">
                  Change
                </th>
              </tr>
            </thead>
            <tbody>
              {employmentHistory.map((item, index) => (
                <tr
                  key={`${item.designation}-${item.from}`}
                  className={
                    index % 2 === 0
                      ? "bg-white dark:bg-[#30343f]"
                      : "bg-[#f6f6f6] dark:bg-[#292d37]"
                  }
                >
                  <td className="px-3 py-3 text-[11px] text-[#17223e] dark:text-gray-300">
                    {item.designation}
                  </td>
                  <td className="px-3 py-3 text-[11px] text-[#17223e] dark:text-gray-300">
                    {item.from}
                  </td>
                  <td className="px-3 py-3 text-[11px] text-[#17223e] dark:text-gray-300">
                    {item.to}
                  </td>
                  <td className="px-3 py-3 text-[11px] text-[#17223e] dark:text-gray-300">
                    {item.change}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default EmploymentDetails;
