import React from "react";
import {
  ProfileCard,
  DetailRow,
  SkillGroup,
} from "../ProfileShared";

const PersonalInformation = () => {
  const personalDetails = [
    { label: "First Name", value: "Arjun Kumar" },
    { label: "Last Name", value: "Arjun Kumar" },
    { label: "Email", value: "arjun@gmail.com" },
    { label: "Mobile Number", value: "+91 00000 00000" },
    { label: "Emergency Contact", value: "+91 00000 00000" },
    { label: "ID Type", value: "Aadhaar" },
    { label: "ID Proof", value: "0000 0000 0000" },
    { label: "Gender", value: "Male" },
    { label: "Date of Birth", value: "02-07-2000" },
    { label: "Blood Group", value: "O+" },
    { label: "Marital Status", value: "Single" },
  ];

  const professionalDetails = [
    { label: "Supervisor ID", value: "SUP-0012" },
    { label: "Role", value: "Supervisor" },
    { label: "Employment Type", value: "Full-time" },
    { label: "Salary Type", value: "Monthly" },
    { label: "Salary Amount", value: "₹24,500" },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

      {/* Left Section */}
      <ProfileCard title="Personal Information">

        <div className="space-y-2">
          {personalDetails.map((detail) => (
            <DetailRow
              key={detail.label}
              label={detail.label}
              value={detail.value}
            />
          ))}

          <DetailRow
            label="Address"
            value={
              <>
                No. 12, Mariamman Koil Street
                <br />
                Kumbakonam, Thanjavur - 612001
                <br />
                Tamil Nadu, India
              </>
            }
          />
        </div>

      </ProfileCard>

      {/* Right Section */}
      <div className="flex flex-col gap-4">

        {/* Professional Details */}
        <ProfileCard title="Professional Details">
          <div className="space-y-2">
            {professionalDetails.map((detail) => (
              <DetailRow
                key={detail.label}
                label={detail.label}
                value={detail.value}
              />
            ))}
          </div>
        </ProfileCard>

        {/* Skills & Expertise */}
        <ProfileCard
          title="Skills & Expertise"
          className="flex-1"
        >
          <div className="space-y-3">

            <SkillGroup
              title="Technical Skills"
              skills={["Python", "MS Excel"]}
            />

            <SkillGroup
              title="Teaching Skills"
              skills={["Lesson Planning"]}
            />

            <SkillGroup
              title="Language Proficiency"
              skills={["Tamil", "English"]}
            />

          </div>
        </ProfileCard>

      </div>
    </div>
  );
};

export default PersonalInformation;