"use client";

import { FormEvent, ReactNode, useState } from "react";
import { X } from "lucide-react";

export interface TrialStudentDraft {
  studentName: string;
  mode: string;
  course: string;
  date: string;
  fromTime: string;
  toTime: string;
  teacher: string;
  status: string;
}

interface TrialStudentFormModalProps {
  onClose: () => void;
  onCreated: (student: TrialStudentDraft) => void;
}

interface FormValues {
  firstName: string;
  lastName: string;
  email: string;
  countryCode: string;
  phoneNumber: string;
  dateOfBirth: string;
  classEndDate: string;
  gender: string;
  city: string;
  whatsappNumber: string;
  studentType: string;
  qualification: string;
  degree: string;
  specialization: string;
  institutionName: string;
  expectedGraduationYear: string;
  course: string;
  classMode: string;
  trialDate: string;
  fromTime: string;
  toTime: string;
  assignedTeacher: string;
}

const initialValues: FormValues = {
  firstName: "",
  lastName: "",
  email: "",
  countryCode: "+91",
  phoneNumber: "",
  dateOfBirth: "",
  classEndDate: "",
  gender: "",
  city: "",
  whatsappNumber: "",
  studentType: "Student",
  qualification: "",
  degree: "",
  specialization: "",
  institutionName: "",
  expectedGraduationYear: "",
  course: "",
  classMode: "Offline",
  trialDate: "",
  fromTime: "",
  toTime: "",
  assignedTeacher: "",
};

const inputClass =
  "h-9 w-full rounded-md border border-[#d9dce4] bg-white px-2.5 text-xs text-[#344054] outline-none transition focus:border-[#576cbc] focus:ring-2 focus:ring-[#576cbc]/15 dark:border-[#5F5959] dark:bg-[#343434] dark:text-white";

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block min-w-0 text-[11px] font-medium text-[#344054] dark:text-[#D6D6D6]">
      <span className="mb-1.5 block">{label}</span>
      {children}
    </label>
  );
}

export default function TrialStudentFormModal({
  onClose,
  onCreated,
}: TrialStudentFormModalProps) {
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState("");

  const update = (key: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (
      !values.firstName.trim() ||
      !values.lastName.trim() ||
      !values.email.trim() ||
      !values.course.trim() ||
      !values.trialDate ||
      !values.fromTime ||
      !values.toTime ||
      !values.assignedTeacher.trim()
    ) {
      setError("Complete the required student and trial class details.");
      return;
    }
    if (!/^\d{6,15}$/.test(values.phoneNumber)) {
      setError("Enter a valid mobile number using digits only.");
      return;
    }
    if (values.toTime <= values.fromTime) {
      setError("The trial class end time must be later than its start time.");
      return;
    }

    onCreated({
      studentName: `${values.firstName.trim()} ${values.lastName.trim()}`,
      mode: values.classMode,
      course: values.course.trim(),
      date: values.trialDate,
      fromTime: values.fromTime,
      toTime: values.toTime,
      teacher: values.assignedTeacher.trim(),
      status: "Pending",
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-trial-student-title"
        className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-4 text-[#17233c] shadow-2xl sm:p-5 dark:bg-[#343434] dark:text-white"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2
            id="add-trial-student-title"
            className="text-base font-semibold text-[#17233c] dark:text-white"
          >
            Add Student
          </h2>
          <button
            type="button"
            aria-label="Close Add Student form"
            onClick={onClose}
            className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-[#454545]"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2.5">
          <fieldset className="rounded-lg border border-[#e4e6eb] p-3 dark:border-[#5F5959]">
            <legend className="px-1 text-xs font-semibold text-[#17233c] dark:text-white">
              Basic Information
            </legend>
            <div className="grid grid-cols-1 gap-x-3 gap-y-2.5 sm:grid-cols-2">
              <Field label="Name">
                <input
                  required
                  autoComplete="given-name"
                  className={inputClass}
                  value={values.firstName}
                  onChange={(event) => update("firstName", event.target.value)}
                />
              </Field>
              <Field label="Last Name">
                <input
                  required
                  autoComplete="family-name"
                  className={inputClass}
                  value={values.lastName}
                  onChange={(event) => update("lastName", event.target.value)}
                />
              </Field>
              <Field label="Email">
                <input
                  required
                  type="email"
                  autoComplete="email"
                  className={inputClass}
                  value={values.email}
                  onChange={(event) => update("email", event.target.value)}
                />
              </Field>
              <Field label="Mobile Number">
                <div className="flex gap-2">
                  <select
                    aria-label="Country calling code"
                    className={`${inputClass} w-24 shrink-0 px-1`}
                    value={values.countryCode}
                    onChange={(event) =>
                      update("countryCode", event.target.value)
                    }
                  >
                    <option value="+91">+91</option>
                    <option value="+1">+1</option>
                    <option value="+44">+44</option>
                    <option value="+61">+61</option>
                  </select>
                  <input
                    required
                    inputMode="tel"
                    autoComplete="tel-national"
                    className={inputClass}
                    value={values.phoneNumber}
                    onChange={(event) =>
                      update("phoneNumber", event.target.value)
                    }
                  />
                </div>
              </Field>
              <Field label="Date of Birth">
                <input
                  type="date"
                  className={inputClass}
                  value={values.dateOfBirth}
                  onChange={(event) =>
                    update("dateOfBirth", event.target.value)
                  }
                />
              </Field>
              {/* <Field label="Class End Date">
                <input
                  type="date"
                  className={inputClass}
                  value={values.classEndDate}
                  onChange={(event) =>
                    update("classEndDate", event.target.value)
                  }
                />
              </Field> */}
              <fieldset className="min-w-0">
                <legend className="mb-1.5 text-[11px] font-medium text-[#344054] dark:text-[#D6D6D6]">
                  Gender
                </legend>
                <div className="flex h-9 gap-2">
                  {["Male", "Female", "Others"].map((gender) => (
                    <label
                      key={gender}
                      className="flex flex-1 items-center gap-1.5 rounded-md border border-[#e4e6eb] px-2 text-[11px] text-[#344054] dark:border-[#5F5959] dark:text-[#D6D6D6]"
                    >
                      <input
                        type="radio"
                        name="gender"
                        value={gender}
                        checked={values.gender === gender}
                        onChange={(event) =>
                          update("gender", event.target.value)
                        }
                      />
                      {gender}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field label="City">
                <input
                  className={inputClass}
                  value={values.city}
                  onChange={(event) => update("city", event.target.value)}
                />
              </Field>
              <Field label="Whatsapp Number">
                <input
                  inputMode="tel"
                  className={inputClass}
                  value={values.whatsappNumber}
                  onChange={(event) =>
                    update("whatsappNumber", event.target.value)
                  }
                />
              </Field>
            </div>
          </fieldset>

          <fieldset className="rounded-lg border border-[#e4e6eb] p-3 dark:border-[#5F5959]">
            <legend className="px-1 text-xs font-semibold text-[#17233c] dark:text-white">
              Professional Details
            </legend>
            <div className="grid grid-cols-1 gap-x-3 gap-y-2.5 sm:grid-cols-2">
              <fieldset className="min-w-0">
                <legend className="mb-1.5 text-[11px] font-medium text-[#344054] dark:text-[#D6D6D6]">
                  Student Type
                </legend>
                <div className="flex h-9 gap-2">
                  {["Student", "Fresher", "Working"].map((type) => (
                    <label
                      key={type}
                      className="flex flex-1 items-center gap-1 rounded-md border border-[#e4e6eb] px-2 text-[10px] text-[#344054] dark:border-[#5F5959] dark:text-[#D6D6D6]"
                    >
                      <input
                        type="radio"
                        name="studentType"
                        value={type}
                        checked={values.studentType === type}
                        onChange={(event) =>
                          update("studentType", event.target.value)
                        }
                      />
                      {type}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field label="Qualification">
                <select
                  className={inputClass}
                  value={values.qualification}
                  onChange={(event) =>
                    update("qualification", event.target.value)
                  }
                >
                  <option value="">Select qualification</option>
                  <option value="UG">UG</option>
                  <option value="PG">PG</option>
                  <option value="Diploma">Diploma</option>
                  <option value="Other">Other</option>
                </select>
              </Field>
              <Field label="Degree">
                <select
                  className={inputClass}
                  value={values.degree}
                  onChange={(event) => update("degree", event.target.value)}
                >
                  <option value="">Select degree</option>
                  <option value="B.Sc">B.Sc</option>
                  <option value="B.A">B.A</option>
                  <option value="B.Com">B.Com</option>
                  <option value="M.Sc">M.Sc</option>
                  <option value="Other">Other</option>
                </select>
              </Field>
              <Field label="Specialization">
                <input
                  className={inputClass}
                  value={values.specialization}
                  onChange={(event) =>
                    update("specialization", event.target.value)
                  }
                />
              </Field>
              <Field label="Institution Name">
                <input
                  className={inputClass}
                  value={values.institutionName}
                  onChange={(event) =>
                    update("institutionName", event.target.value)
                  }
                />
              </Field>
              <Field label="Expected Graduation Year">
                <input
                  inputMode="numeric"
                  className={inputClass}
                  value={values.expectedGraduationYear}
                  onChange={(event) =>
                    update("expectedGraduationYear", event.target.value)
                  }
                />
              </Field>
            </div>
          </fieldset>

          <fieldset className="rounded-lg border border-[#e4e6eb] p-3 dark:border-[#5F5959]">
            <legend className="px-1 text-xs font-semibold text-[#17233c] dark:text-white">
              Trial Class Selection
            </legend>
            <div className="grid grid-cols-1 gap-x-3 gap-y-2.5 sm:grid-cols-2">
              <Field label="Course">
                <input
                  required
                  className={inputClass}
                  value={values.course}
                  onChange={(event) => update("course", event.target.value)}
                />
              </Field>
              <Field label="Trial Class Mode">
                <select
                  className={inputClass}
                  value={values.classMode}
                  onChange={(event) =>
                    update("classMode", event.target.value)
                  }
                >
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                </select>
              </Field>
              <Field label="Trial Class Schedule">
                <input
                  required
                  type="date"
                  className={inputClass}
                  value={values.trialDate}
                  onChange={(event) => update("trialDate", event.target.value)}
                />
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="From">
                  <input
                    required
                    type="time"
                    className={inputClass}
                    value={values.fromTime}
                    onChange={(event) =>
                      update("fromTime", event.target.value)
                    }
                  />
                </Field>
                <Field label="To">
                  <input
                    required
                    type="time"
                    className={inputClass}
                    value={values.toTime}
                    onChange={(event) => update("toTime", event.target.value)}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Assign Teacher">
                  <input
                    required
                    className={inputClass}
                    value={values.assignedTeacher}
                    onChange={(event) =>
                      update("assignedTeacher", event.target.value)
                    }
                  />
                </Field>
              </div>
            </div>
          </fieldset>

          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#576cbc] px-4 py-2 text-xs font-medium text-[#576cbc] hover:bg-[#576cbc]/5 dark:bg-[#292D3A] dark:text-[#A9B6F0] dark:hover:bg-[#343434]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#576cbc] px-4 py-2 text-xs font-medium text-white hover:bg-[#4459a9] disabled:opacity-60"
            >
              Submit
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
