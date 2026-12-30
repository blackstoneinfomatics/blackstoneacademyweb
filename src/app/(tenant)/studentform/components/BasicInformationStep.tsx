"use client";

import React from "react";
import { IoCalendarClear } from "react-icons/io5";
import DatePicker from "react-datepicker";
import PhoneInput from "react-phone-input-2";
import { Country, State as StateData, City as CityData } from "country-state-city";
import FormDropdown from "./FormDropdown";
import type { BasicInformation, FieldUpdater } from "./form-types";

const countries = Country.getAllCountries();

type Props = {
  data: BasicInformation;
  onChange: FieldUpdater<BasicInformation>;
  stepError: string;
  locationError: string;
  onNext: () => void;
};

export default function BasicInformationStep({
  data,
  onChange,
  stepError,
  locationError,
  onNext,
}: Props) {
  const selectedCountry = countries.find(
    (countryOption) => countryOption.name === data.country,
  );
  const availableStates = selectedCountry
    ? StateData.getStatesOfCountry(selectedCountry.isoCode)
    : [];
  const selectedState = availableStates.find(
    (stateOption) => stateOption.name === data.state,
  );
  const availableCities = selectedCountry
    ? selectedState
      ? CityData.getCitiesOfState(
          selectedCountry.isoCode,
          selectedState.isoCode,
        )
      : data.state === "N/A"
        ? CityData.getCitiesOfCountry(selectedCountry.isoCode) ?? []
        : []
    : [];
  const uniqueCities = Array.from(
    new Map(
      availableCities.map((cityOption) => [cityOption.name, cityOption]),
    ).values(),
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium">Name</label>
          <input
            type="text"
            value={data.firstName}
            onChange={(event) => onChange("firstName", event.target.value)}
            placeholder="Enter your name"
            className="h-10 w-full rounded-md border border-[#dce3f4] bg-white/[0.38] px-3 text-xs shadow-[2px_3px_4px_0px_#9DAEF0] outline-none focus:border-[#667fc5]"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Last Name</label>
          <input
            type="text"
            value={data.lastName}
            onChange={(event) => onChange("lastName", event.target.value)}
            placeholder="Enter your last name"
            className="h-10 w-full rounded-md border border-[#dce3f4] bg-white/[0.38] px-3 text-xs shadow-[2px_3px_4px_0px_#9DAEF0] outline-none focus:border-[#667fc5]"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium">Email</label>
          <input
            type="email"
            value={data.email}
            onChange={(event) => onChange("email", event.target.value)}
            placeholder="Enter your email address"
            className="h-10 w-full rounded-md border border-[#dce3f4] bg-white/[0.38] px-3 text-xs shadow-[2px_3px_4px_0px_#9DAEF0] outline-none focus:border-[#667fc5]"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Mobile Number
          </label>
          <PhoneInput
            country="in"
            enableSearch
            value={data.mobileNumber}
            onChange={(value, countryData) => {
              onChange("mobileNumber", value);
              if ("dialCode" in countryData) {
                onChange("mobileCountryCode", countryData.dialCode);
              }
            }}
            inputProps={{ name: "mobileNumber", required: true }}
            containerClass="student-phone-input !w-full"
            inputClass="!h-10 !w-full !rounded-md !border-[#dce3f4] !bg-white/[0.38] shadow-[2px_3px_4px_0px_#9DAEF0] !text-xs"
            inputStyle={{
              width: "100%",
              height: "40px",
              borderColor: "#dce3f4",
              backgroundColor: "rgba(255,255,255,0.38)",
              fontSize: "12px",
            }}
            buttonStyle={{
              borderColor: "#dce3f4",
              backgroundColor: "rgba(255,255,255,0.38)",
            }}
            placeholder="Enter your mobile number"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium">
            Date of Birth
          </label>
          <div className="relative">
            <DatePicker
              selected={data.dateOfBirth}
              onChange={(date) => onChange("dateOfBirth", date)}
              dateFormat="dd/MM/yyyy"
              placeholderText="Select your date of birth"
              wrapperClassName="w-full"
              showPopperArrow={false}
              calendarClassName="student-form-calendar"
              popperClassName="student-form-datepicker-popper"
              className="h-10 w-full rounded-md border border-[#dce3f4] bg-white/[0.38] px-3 pr-9 text-xs shadow-[2px_3px_4px_0px_#9DAEF0] outline-none focus:border-[#667fc5]"
              required
            />
            <IoCalendarClear
              size={16}
              className="pointer-events-none absolute right-3 top-3 text-[#5873bd]"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Gender</label>
          <div className="grid grid-cols-3 gap-2">
            {["Male", "Female", "Others"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onChange("gender", item)}
                className={`flex h-10 items-center justify-center gap-2 rounded-md border px-2 text-xs shadow-[2px_3px_4px_0px_#9DAEF0] transition ${
                  data.gender === item
                    ? "border-[#6079bd] bg-[#eaf0ff] text-[#3f5d9e]"
                    : "border-[#dce3f4] bg-white/[0.38] text-[#010e30] hover:border-[#91a5da]"
                }`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                    data.gender === item
                      ? "border-[#5873bd]"
                      : "border-[#8a9ac2]"
                  }`}
                >
                  {data.gender === item && (
                    <span className="h-2 w-2 rounded-full bg-[#5873bd]" />
                  )}
                </span>
                {item}
              </button>
            ))}
          </div>
          {stepError && (
            <p role="alert" className="mt-2 text-sm text-red-700">
              {stepError}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="student-country"
            className="mb-2 block text-sm font-medium"
          >
            Country
          </label>
          <FormDropdown
            id="student-country"
            value={data.country}
            placeholder="Select country"
            options={countries.map((countryOption) => ({
              value: countryOption.name,
              label: countryOption.name,
            }))}
            onChange={(value) => {
              const nextCountry = countries.find(
                (countryOption) => countryOption.name === value,
              );
              const nextStates = nextCountry
                ? StateData.getStatesOfCountry(nextCountry.isoCode)
                : [];
              onChange("country", value);
              onChange(
                "state",
                nextCountry && nextStates.length === 0 ? "N/A" : "",
              );
              onChange("city", "");
            }}
          />
        </div>

        <div>
          <label
            htmlFor="student-state"
            className="mb-2 block text-sm font-medium"
          >
            State
          </label>
          <FormDropdown
            id="student-state"
            value={data.state}
            placeholder={data.country ? "Select state" : "Select country first"}
            options={
              availableStates.length === 0 && data.country
                ? [{ value: "N/A", label: "Not available" }]
                : availableStates.map((stateOption) => ({
                    value: stateOption.name,
                    label: stateOption.name,
                  }))
            }
            disabled={!data.country || availableStates.length === 0}
            onChange={(value) => {
              onChange("state", value);
              onChange("city", "");
            }}
          />
        </div>

        <div>
          <label
            htmlFor="student-city"
            className="mb-2 block text-sm font-medium"
          >
            City
          </label>
          {uniqueCities.length > 0 ? (
            <FormDropdown
              id="student-city"
              value={data.city}
              placeholder={data.state ? "Select city" : "Select state first"}
              options={uniqueCities.map((cityOption) => ({
                value: cityOption.name,
                label: cityOption.name,
              }))}
              disabled={!data.state}
              onChange={(value) => onChange("city", value)}
            />
          ) : (
            <input
              type="text"
              value={data.city}
              onChange={(event) => onChange("city", event.target.value)}
              placeholder={data.state ? "Enter your city" : "Select state first"}
              disabled={!data.state}
              className="h-10 w-full rounded-md border border-[#dce3f4] bg-white/[0.38] px-3 text-xs shadow-[2px_3px_4px_0px_#9DAEF0] outline-none focus:border-[#667fc5] disabled:cursor-not-allowed disabled:opacity-60"
              required
            />
          )}
        </div>
                <div>
          <label className="mb-2 block text-sm font-medium">
            WhatsApp Number
          </label>
          <PhoneInput
            country="in"
            enableSearch
            value={data.whatsappNumber}
            onChange={(value, countryData) => {
              onChange("whatsappNumber", value);
              if ("dialCode" in countryData) {
                onChange("whatsappCountryCode", countryData.dialCode);
              }
            }}
            inputProps={{ name: "whatsappNumber" }}
            containerClass="student-phone-input !w-full"
            inputClass="!h-10 !w-full !rounded-md !border-[#dce3f4] !bg-white/[0.38] shadow-[2px_3px_4px_0px_#9DAEF0] !text-xs"
            inputStyle={{
              width: "100%",
              height: "40px",
              borderColor: "#dce3f4",
              backgroundColor: "rgba(255,255,255,0.38)",
              fontSize: "12px",
            }}
            buttonStyle={{
              borderColor: "#dce3f4",
              backgroundColor: "rgba(255,255,255,0.38)",
            }}
            placeholder="Enter your WhatsApp number"
          />
        </div>
      </div>

      {locationError && (
        <p role="alert" className="text-sm text-red-700">
          {locationError}
        </p>
      )}

      <div className="flex justify-end pt-3">
        <button
          type="submit"
          className="flex items-center gap-2 rounded-md bg-[#5873bd] px-6 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-[#405b9f] active:scale-95"
        >
          Next
        </button>
      </div>
    </form>
  );
}
