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
import BaseLayout3 from "../../components/BaseLayout3";
import SupervisorHeader from "../../components/supervisorHeader";

const Page = () => {
  const [activeTab, setActiveTab] =
    useState<ProfileTab>("Personal Information");

  const renderTabContent = () => {
    switch (activeTab) {
      case "Personal Information":
        return <PersonalInformation />;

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
    <BaseLayout3>
    <SupervisorHeader currentSection="Profile" />
    
    <div className="min-h-screen space-y-4 bg-[#e3e5f2] p-3 dark:bg-[#20232c]">

      <ProfileCompletion percentage={85} />

      <ProfileSummary />

      <ProfileTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <div className="rounded-xl bg-[#f1f2f8] p-3 dark:bg-[#292d38]">
        {renderTabContent()}
      </div>

    </div>
    </BaseLayout3>
  );
};

export default Page;