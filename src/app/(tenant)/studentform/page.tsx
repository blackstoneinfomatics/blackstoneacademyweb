"use client";

import React, { useState } from "react";
import Swal from "sweetalert2";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";
import BasicInformationStep from "./components/BasicInformationStep";
import ProfessionalDetailsStep from "./components/ProfessionalDetailsStep";
import ReviewConfirmStep from "./components/ReviewConfirmStep";
import StudentProgress from "./components/StudentProgress";
import TrialClassStep from "./components/TrialClassStep";
import type {
  BasicInformation,
  FieldUpdater,
  ProfessionalDetails,
  TrialClassDetails,
} from "./components/form-types";
import "react-datepicker/dist/react-datepicker.css";
import "react-phone-input-2/lib/style.css";
import "sweetalert2/dist/sweetalert2.min.css";
import "./studentform-datepicker.css";

const stepTitles = [
  "Basic Information",
  "Professional Details",
  "Trial Class Selection",
  "Review & Confirm",
];

export default function StudentForm() {
  const [activeStep, setActiveStep] = useState(1);
  const [basic, setBasic] = useState<BasicInformation>({
    firstName: "",
    lastName: "",
    email: "",
    gender: "",
    dateOfBirth: null,
    mobileNumber: "",
    mobileCountryCode: "91",
    country: "",
    state: "",
    city: "",
    whatsappNumber: "",
    whatsappCountryCode: "91",
  });
  const [professional, setProfessional] = useState<ProfessionalDetails>({
    currentStatus: "",
    qualification: "",
    degree: "",
    specialization: "",
    institutionName: "",
    graduationYear: "",
    companyName: "",
    designation: "",
    industry: "",
    totalExperience: "",
  });
  const [trial, setTrial] = useState<TrialClassDetails>({
    course: "",
    trialClassMode: "",
    selectedTrialDate: null,
    selectedTimeSlot: "",
  });
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stepError, setStepError] = useState("");
  const [locationError, setLocationError] = useState("");

  const updateBasic: FieldUpdater<BasicInformation> = (field, value) => {
    setBasic((current) => ({ ...current, [field]: value }));
    if (field === "gender") setStepError("");
    if (field === "country" || field === "state" || field === "city") {
      setLocationError("");
    }
  };
  const updateProfessional: FieldUpdater<ProfessionalDetails> = (
    field,
    value,
  ) => {
    setProfessional((current) => ({ ...current, [field]: value }));
    if (field === "currentStatus") setStepError("");
  };
  const updateTrial: FieldUpdater<TrialClassDetails> = (field, value) => {
    setTrial((current) => ({ ...current, [field]: value }));
  };

  const goToNextStep = () => {
    setStepError("");
    setLocationError("");
    setActiveStep((current) => Math.min(current + 1, stepTitles.length));
  };

  const goToPreviousStep = () => {
    setStepError("");
    setLocationError("");
    setActiveStep((current) => Math.max(current - 1, 1));
  };

  const handleBasicNext = () => {
    if (!basic.gender) {
      setStepError("Please select your gender.");
      return;
    }
    if (!basic.country || !basic.state || !basic.city) {
      setLocationError("Please select your country, state, and city.");
      return;
    }
    goToNextStep();
  };

  const handleProfessionalNext = () => {
    if (!professional.currentStatus) {
      setStepError("Please select your current status.");
      return;
    }
    goToNextStep();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const { selectedTrialDate, selectedTimeSlot } = trial;
    if (!isConfirmed || !selectedTrialDate || !selectedTimeSlot) return;

    setIsSubmitting(true);

    try {
      const tenantId = localStorage.getItem("tenantId");
      const academicCoachId = localStorage.getItem("AcademicCoachPortalId");

      if (!tenantId || !academicCoachId) {
        throw new Error(
          "Your tenant or academic coach information is missing. Please sign in again and retry.",
        );
      }

      const [startSlot, endSlotWithMeridiem] = selectedTimeSlot.split(" - ");
      const endMatch = endSlotWithMeridiem.match(
        /^(\d{1,2})\.(\d{2})\s*(AM|PM)$/i,
      );
      const startMatch = startSlot.match(/^(\d{1,2})\.(\d{2})$/);

      if (!startMatch || !endMatch) {
        throw new Error("The selected trial time could not be processed.");
      }

      const endHour = Number(endMatch[1]);
      const startHour = Number(startMatch[1]);
      const meridiem = endMatch[3].toUpperCase();
      const startMeridiem =
        meridiem === "PM" && endHour === 12 && startHour < 12
          ? "AM"
          : meridiem;
      const to24HourTime = (
        hour: number,
        minute: string,
        period: string,
      ) => {
        const normalizedHour = hour % 12 + (period === "PM" ? 12 : 0);
        return `${String(normalizedHour).padStart(2, "0")}:${minute}`;
      };
      const availableFromTime = to24HourTime(
        startHour,
        startMatch[2],
        startMeridiem,
      );
      const availableToTime = to24HourTime(
        endHour,
        endMatch[2],
        meridiem,
      );
      const trialClassDateTime = new Date(selectedTrialDate);
      const [trialHours, trialMinutes] = availableFromTime
        .split(":")
        .map(Number);
      trialClassDateTime.setHours(trialHours, trialMinutes, 0, 0);

      const mobileDigits = basic.mobileNumber.replace(/\D/g, "");
      const mobileNationalDigits = mobileDigits.startsWith(
        basic.mobileCountryCode,
      )
        ? mobileDigits.slice(basic.mobileCountryCode.length)
        : mobileDigits;
      const parsedPhoneNumber = Number(mobileNationalDigits);
      const whatsappDigits = basic.whatsappNumber.replace(/\D/g, "");
      const whatsappNationalDigits = whatsappDigits.startsWith(
        basic.whatsappCountryCode,
      )
        ? whatsappDigits.slice(basic.whatsappCountryCode.length)
        : whatsappDigits;
      const whatsappHasNumber =
        whatsappDigits.length > basic.whatsappCountryCode.length;
      const parsedWhatsappNumber = Number(
        basic.whatsappCountryCode === basic.mobileCountryCode
          ? whatsappNationalDigits
          : whatsappDigits,
      );

      if (
        !mobileNationalDigits ||
        !Number.isSafeInteger(parsedPhoneNumber) ||
        parsedPhoneNumber <= 0
      ) {
        throw new Error("Please enter a valid mobile number.");
      }
      if (
        whatsappHasNumber &&
        (!Number.isSafeInteger(parsedWhatsappNumber) ||
          parsedWhatsappNumber <= 0)
      ) {
        throw new Error("Please enter a valid WhatsApp number.");
      }

      const graduationYearValue = Number(professional.graduationYear);
      const payload = {
        tenantId,
        firstName: basic.firstName.trim(),
        lastName: basic.lastName.trim(),
        academicCoach: { academicCoachId },
        email: basic.email.trim().toLowerCase(),
        gender: basic.gender,
        phoneNumber: parsedPhoneNumber,
        whatsappNumber: whatsappHasNumber ? parsedWhatsappNumber : null,
        qualification: professional.qualification,
        professionalStatus: professional.currentStatus.toUpperCase(),
        degree: professional.degree,
        specialization:
          professional.currentStatus === "Working"
            ? ""
            : professional.specialization,
        institutionName:
          professional.currentStatus === "Working"
            ? ""
            : professional.institutionName,
        ExpGraduationYear: graduationYearValue,
        YearOfCompletion: graduationYearValue,
        CompanyName:
          professional.currentStatus === "Working"
            ? professional.companyName
            : "",
        Designation:
          professional.currentStatus === "Working"
            ? professional.designation
            : "",
        Industry:
          professional.currentStatus === "Working" ? professional.industry : "",
        TotalExperience:
          professional.currentStatus === "Working"
            ? Number.parseInt(professional.totalExperience, 10) || 0
            : 0,
        trialClassMode: trial.trialClassMode.toUpperCase(),
        trialClassSchedule: trialClassDateTime.toISOString(),
        availableFromTime,
        availableToTime,
        city: basic.city,
        state: basic.state,
        country: basic.country,
        countryCode: `+${basic.mobileCountryCode}`,
        learningInterest: trial.course.trim(),
        numberOfStudents: 1,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        startDate: selectedTrialDate.toISOString(),
        status: "Active",
        createdDate: new Date().toISOString(),
        createdBy: "SYSTEM",
        lastUpdatedBy: "SYSTEM",
      };

      const response = await fetch(
        `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.STUDENT.CREATE}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        const responseMessage = await response.text();
        throw new Error(
          responseMessage || `Server returned ${response.status}`,
        );
      }

      await Swal.fire({
        icon: "success",
        title: "Registration submitted",
        text: "Student registration submitted successfully.",
        confirmButtonText: "OK",
        confirmButtonColor: "#5873bd",
        allowOutsideClick: false,
        allowEscapeKey: false,
      });
      window.location.reload();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to submit the student registration.";
      await Swal.fire({
        icon: "error",
        title: "Registration failed",
        text: message,
        confirmButtonText: "Try again",
        confirmButtonColor: "#5873bd",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main
      className="relative min-h-screen overflow-hidden bg-[#e4eaff] bg-cover bg-center bg-fixed bg-no-repeat p-4 text-[#172344]"
      style={{
        backgroundImage:
          "linear-gradient(rgba(198, 209, 250, 0.34), rgba(198, 209, 250, 0.34)), url('/assets/images/stformbg.png')",
      }}
    >
      <div className="relative z-10 mx-auto max-w-[1040px]">
        <StudentProgress activeStep={activeStep} />

        <section className="mt-4 rounded-xl bg-gradient-to-r from-[#F7F8FE] to-[#ced8fe] p-4 shadow-[0_8px_25px_rgba(75,96,160,0.10)] backdrop-blur-xl sm:p-4">
          <div className="rounded-xl bg-gradient-to-r from-[#e5e9fa] to-[#c9d3fb] p-[18px]">
            <h2 className="mb-6 text-base font-semibold text-[#010e30]">
              {stepTitles[activeStep - 1]}
            </h2>

            {activeStep === 1 && (
              <BasicInformationStep
                data={basic}
                onChange={updateBasic}
                stepError={stepError}
                locationError={locationError}
                onNext={handleBasicNext}
              />
            )}
            {activeStep === 2 && (
              <ProfessionalDetailsStep
                data={professional}
                onChange={updateProfessional}
                stepError={stepError}
                onBack={goToPreviousStep}
                onNext={handleProfessionalNext}
              />
            )}
            {activeStep === 3 && (
              <TrialClassStep
                data={trial}
                onChange={updateTrial}
                onBack={goToPreviousStep}
                onNext={goToNextStep}
              />
            )}
            {activeStep === 4 && (
              <ReviewConfirmStep
                basic={basic}
                professional={professional}
                trial={trial}
                isConfirmed={isConfirmed}
                isSubmitting={isSubmitting}
                onConfirmationChange={setIsConfirmed}
                onBack={goToPreviousStep}
                onSubmit={handleSubmit}
              />
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
