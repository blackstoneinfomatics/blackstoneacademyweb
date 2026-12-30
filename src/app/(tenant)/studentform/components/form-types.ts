export type BasicInformation = {
  firstName: string;
  lastName: string;
  email: string;
  gender: string;
  dateOfBirth: Date | null;
  mobileNumber: string;
  mobileCountryCode: string;
  country: string;
  state: string;
  city: string;
  whatsappNumber: string;
  whatsappCountryCode: string;
};

export type ProfessionalDetails = {
  currentStatus: string;
  qualification: string;
  degree: string;
  specialization: string;
  institutionName: string;
  graduationYear: string;
  companyName: string;
  designation: string;
  industry: string;
  totalExperience: string;
};

export type TrialClassDetails = {
  course: string;
  trialClassMode: string;
  selectedTrialDate: Date | null;
  selectedTimeSlot: string;
};

export type FieldUpdater<T> = <K extends keyof T>(
  field: K,
  value: T[K],
) => void;
