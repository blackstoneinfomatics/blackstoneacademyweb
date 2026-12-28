"use client";

import React, { useState } from "react";

import ProfileCompletion from "./components/ProfileCompletion";
import ProfileSummary from "./components/ProfileSummary";
import ProfileTabs, { ProfileTab } from "./components/ProfileTabs";
import PersonalInformation from "./components/tabs/PersonalInformation";
import Documents from "./components/tabs/Documents";
import EmploymentDetails from "./components/tabs/EmploymentDetails";
import SalaryPayments from "./components/tabs/SalaryPayments";
import Attendance from "./components/tabs/Attendance";
import LeaveManagement from "./components/tabs/LeaveManagement";
import BaseLayout1 from "../../components/BaseLayout1";
import AcademicHeader from "../../components/academicHeader";
import EditProfileModal from "./components/EditProfileModel";

const Page = () => {
  const [activeTab, setActiveTab] =
    useState<ProfileTab>("Personal Information");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [profileRefreshKey, setProfileRefreshKey] = useState(0);

  const renderTabContent = () => {
    switch (activeTab) {
      case "Personal Information":
        return <PersonalInformation key={profileRefreshKey} />;

      case "Documents":
        return <Documents />;

      case "Employment Details":
        return (
          <EmploymentDetails
            onViewSalaryHistory={() => setActiveTab("Salary & Payments")}
          />
        );

      case "Salary & Payments":
        return <SalaryPayments />;

      case "Attendance":
        return <Attendance />;

      case "Leave Management":
        return <LeaveManagement />;

      default:
        return <PersonalInformation />;
    }
  };

  return (
    <BaseLayout1>
    <AcademicHeader currentSection="Profile" />
    
    <div className="min-h-screen space-y-4 bg-[#E4E7F4] p-3 dark:bg-[#20232c]">

      <ProfileCompletion refreshKey={profileRefreshKey} />

      <ProfileSummary
        key={profileRefreshKey}
        onEdit={() => setIsEditOpen(true)}
      />

      <ProfileTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <div className="rounded-xl bg-[#f1f2f8] p-3 dark:bg-[#292d38]">
        {renderTabContent()}
      </div>

    </div>
    {isEditOpen && (
      <EditProfileModal
        onClose={() => setIsEditOpen(false)}
        onSaved={() => {
          setIsEditOpen(false);
          setProfileRefreshKey((key) => key + 1);
        }}
      />
    )}
    </BaseLayout1>
  );
};

export default Page;