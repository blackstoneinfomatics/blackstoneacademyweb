import React from "react";
import {
  ProfileCard,
  DetailRow,
} from "../ProfileShared";

const EmploymentDetails = () => {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

      <ProfileCard title="Employment Information">
        <div className="space-y-3">
          <DetailRow label="Employee ID" value="SUP-0012" />
          <DetailRow label="Designation" value="Supervisor" />
          <DetailRow label="Department" value="Academic" />
          <DetailRow label="Employment Type" value="Full-time" />
          <DetailRow label="Joining Date" value="12 Feb 2026" />
          <DetailRow label="Employment Status" value="Active" />
        </div>
      </ProfileCard>

      <ProfileCard title="Working Details">
        <div className="space-y-3">
          <DetailRow label="Working Days" value="Monday - Friday" />
          <DetailRow label="Working Hours" value="8 Hours" />
          <DetailRow label="Shift Start" value="09:00 AM" />
          <DetailRow label="Shift End" value="06:00 PM" />
          <DetailRow label="Reporting Manager" value="Admin" />
        </div>
      </ProfileCard>

    </div>
  );
};

export default EmploymentDetails;