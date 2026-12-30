"use client";

import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { ChevronDown } from "lucide-react";

export type FormDropdownOption = {
  value: string;
  label: string;
};

type Props = {
  id: string;
  value: string;
  options: FormDropdownOption[];
  placeholder: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export default function FormDropdown({
  id,
  value,
  options,
  placeholder,
  onChange,
  disabled = false,
}: Props) {
  const selectedOption = options.find((option) => option.value === value);

  return (
    <Listbox value={value} onChange={onChange} disabled={disabled}>
      <div className="relative">
        <ListboxButton
          id={id}
          type="button"
          className="professional-select flex h-10 w-full items-center justify-between rounded-md px-3 text-left text-xs shadow-[2px_3px_4px_0px_#9DAEF0] focus:border-[#667fc5] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className={selectedOption ? "text-[#172344]" : "text-[#8995b1]"}>
            {selectedOption?.label ?? placeholder}
          </span>
          <ChevronDown size={14} className="text-[#687ba9]" />
        </ListboxButton>

        <ListboxOptions className="location-options absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-md border border-[#dce3f4] bg-[#e5e9fa] py-1 shadow-[0_8px_25px_rgba(75,96,160,0.18)] focus:outline-none">
          {options.map((option) => (
            <ListboxOption
              key={option.value}
              value={option.value}
              className={({ focus, selected }) =>
                `cursor-pointer px-3 py-2 text-xs ${
                  focus ? "bg-[#c9d3fb]" : ""
                } ${selected ? "font-semibold text-[#405b9f]" : "text-[#172344]"}`
              }
            >
              {option.label}
            </ListboxOption>
          ))}
        </ListboxOptions>
      </div>
    </Listbox>
  );
}
