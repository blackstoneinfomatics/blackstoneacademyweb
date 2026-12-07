import React from "react";
import { LuFileText, LuUpload } from "react-icons/lu";
import { ProfileCard } from "../ProfileShared";

const Documents = () => {
  const documents = [
    { id: 1, name: "Identity Proof", status: "Pending" },
    { id: 2, name: "Educational Certificate", status: "Pending" },
    { id: 3, name: "Experience Certificate", status: "Pending" },
  ];

  return (
    <ProfileCard title="Documents">
      <div className="space-y-3">

        {documents.map((document) => (
          <div
            key={document.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e7eaf2] p-4 dark:border-[#454a57]"
          >
            <div className="flex items-center gap-3">

              <div className="rounded-lg bg-[#eef0fa] p-3 text-[#576CBC]">
                <LuFileText size={22} />
              </div>

              <div>
                <p className="text-sm font-medium text-[#010e30] dark:text-white">
                  {document.name}
                </p>

                <span className="text-xs text-amber-600">
                  {document.status}
                </span>
              </div>

            </div>

            <button className="flex items-center gap-2 rounded-md border border-[#576CBC] px-4 py-2 text-sm text-[#576CBC]">
              <LuUpload size={15} />
              Upload
            </button>

          </div>
        ))}

      </div>
    </ProfileCard>
  );
};

export default Documents;