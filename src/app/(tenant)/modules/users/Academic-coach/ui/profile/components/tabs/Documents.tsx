"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import axios from "axios";
import { MoreVertical, Trash2, Upload } from "lucide-react";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";

type DocumentDefinition = {
  id: string;
  name: string;
  type: string;
  fields: string[];
  uploadField: string;
  deleteField: string;
  dateFields: string[];
};

type DocumentItem = DocumentDefinition & {
  file: unknown;
  uploadedDate: string;
};

type UploadErrorResponse = {
  message?: string;
  error?: string;
  details?: Array<{
    field?: string;
    message?: string;
  }>;
};

type StoredFileDetails = {
  name: string;
  size: number;
  type: string;
  uploadedDate: string;
};

const documentDefinitions: DocumentDefinition[] = [
  {
    id: "resume",
    name: "Resume / CV",
    type: "Profile",
    fields: ["uploadResume", "resume", "resumeFile"],
    uploadField: "uploadResume",
    deleteField: "resume",
    dateFields: ["resumeUploadedDate", "uploadResumeDate"],
  },
  {
    id: "education",
    name: "Educational Certificates",
    type: "Education",
    fields: ["uploadEducationalCertificate", "educationalCertificates", "educationalCertificate", "educationCertificate"],
    uploadField: "uploadEducationalCertificate",
    deleteField: "educationalCertificate",
    dateFields: ["educationalCertificatesUploadedDate", "educationUploadedDate"],
  },
  {
    id: "experience",
    name: "Experience Certificates",
    type: "Employment",
    fields: ["uploadExperienceCertificate", "experienceCertificates", "experienceCertificate", "experienceDocuments"],
    uploadField: "uploadExperienceCertificate",
    deleteField: "experienceCertificate",
    dateFields: ["experienceCertificatesUploadedDate", "experienceUploadedDate"],
  },
  {
    id: "government-id",
    name: "Government ID Proof",
    type: "Identity",
    fields: ["uploadGovernmentIdProof", "governmentIdProof", "governmentIdDocument", "idProofDocument"],
    uploadField: "uploadGovernmentIdProof",
    deleteField: "governmentIdProof",
    dateFields: ["governmentIdUploadedDate", "idProofUploadedDate"],
  },
  {
    id: "address",
    name: "Address Proof",
    type: "Identity",
    fields: ["uploadAddressProof", "addressProof", "addressProofDocument"],
    uploadField: "uploadAddressProof",
    deleteField: "addressProof",
    dateFields: ["addressProofUploadedDate"],
  },
  {
    id: "bank",
    name: "Bank Details Document",
    type: "Financial",
    fields: ["uploadBankDetails", "bankDetails", "bankDetailsDocument", "bankDocument", "bankProof"],
    uploadField: "uploadBankDetails",
    deleteField: "bankDetails",
    dateFields: ["bankDetailsUploadedDate", "bankDocumentUploadedDate"],
  },
];

function getStoredDocumentDetails(employeeId: string): Record<string, StoredFileDetails> {
  const stored = localStorage.getItem(`AcademicCoach-document-details:${employeeId}`);
  if (!stored) {
    return {};
  }

  const parsed: unknown = JSON.parse(stored);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Saved document details have an invalid format.");
  }

  const details: Record<string, StoredFileDetails> = {};
  for (const [documentId, value] of Object.entries(parsed)) {
    if (
      value &&
      typeof value === "object" &&
      "name" in value &&
      typeof value.name === "string" &&
      "size" in value &&
      typeof value.size === "number" &&
      "type" in value &&
      typeof value.type === "string" &&
      "uploadedDate" in value &&
      typeof value.uploadedDate === "string"
    ) {
      details[documentId] = {
        name: value.name,
        size: value.size,
        type: value.type,
        uploadedDate: value.uploadedDate,
      };
    }
  }
  return details;
}

function getRecordValue(record: Record<string, unknown>, fields: string[]) {
  for (const field of fields) {
    const value = record[field];
    if (value !== null && value !== undefined && value !== "") {
      return value;
    }
  }
}

function getFileMetadata(file: unknown): Record<string, unknown> | null {
  if (file && typeof file === "object" && !Array.isArray(file)) {
    return file as Record<string, unknown>;
  }

  return null;
}

function hasFile(file: unknown): boolean {
  if (typeof File !== "undefined" && file instanceof File) {
    return true;
  }

  if (typeof file === "boolean") {
    return file;
  }

  if (typeof file === "string") {
    const value = file.trim().toLowerCase();
    return Boolean(value) && !["false", "0", "not uploaded", "not_upload", "pending"].includes(value);
  }

  if (Array.isArray(file)) {
    return file.length > 0;
  }

  const metadata = getFileMetadata(file);
  if (!metadata) {
    return false;
  }

  return ["data", "url", "fileUrl", "content", "base64", "name", "fileName"]
    .some((key) => {
      const value = metadata[key];
      return (
        (typeof value === "string" && Boolean(value.trim())) ||
        (Array.isArray(value) && value.length > 0)
      );
    });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileDescription(
  file: unknown,
  storedDetails?: StoredFileDetails,
): string {
  if (typeof File !== "undefined" && file instanceof File) {
    const extension = file.name.split(".").pop()?.toUpperCase() || "File";
    return `${extension} · ${formatBytes(file.size)}`;
  }

  const metadata = getFileMetadata(file);
  const fileString = typeof file === "string" ? file : "";
  const mimeType =
    (typeof metadata?.mimeType === "string" && metadata.mimeType) ||
    (typeof metadata?.type === "string" && metadata.type) ||
    (typeof metadata?.fileType === "string" && metadata.fileType) ||
    (typeof metadata?.mimetype === "string" && metadata.mimetype) ||
    storedDetails?.type ||
    fileString.match(/^data:([^;,]+)/)?.[1];
  const extension =
    typeof metadata?.name === "string"
      ? metadata.name.split(".").pop()
      : typeof metadata?.fileName === "string"
        ? metadata.fileName.split(".").pop()
        : typeof metadata?.originalName === "string"
          ? metadata.originalName.split(".").pop()
          : typeof metadata?.original_filename === "string"
            ? metadata.original_filename.split(".").pop()
            : storedDetails?.name.split(".").pop() ??
          fileString.match(/\.([a-z0-9]+)(?:[?#]|$)/i)?.[1];
  const imageExtensions = ["avif", "bmp", "gif", "jpeg", "jpg", "png", "svg", "webp"];
  const isImage =
    mimeType?.toLowerCase().startsWith("image/") ||
    imageExtensions.includes(extension?.toLowerCase() ?? "");
  const fileType = isImage
    ? "Image"
    : mimeType?.includes("/")
      ? mimeType.split("/").pop()?.toUpperCase() || "File"
      : extension?.toUpperCase() || "File";

  const providedSize =
    metadata?.size ??
    metadata?.fileSize ??
    metadata?.sizeBytes ??
    metadata?.bytes ??
    metadata?.contentLength ??
    storedDetails?.size;
  const data = metadata?.data ?? metadata?.content ?? metadata?.base64;
  let bytes =
    typeof providedSize === "number" && Number.isFinite(providedSize)
      ? providedSize
      : Array.isArray(data)
        ? data.length
        : Array.isArray(file)
          ? file.length
          : 0;

  if (!bytes && typeof data === "string" && data.length > 0) {
    const base64 = data.includes("base64,") ? data.split("base64,")[1] : data;
    bytes = Math.floor((base64.length * 3) / 4);
  }

  if (!bytes && typeof providedSize === "string" && providedSize.trim()) {
    return [fileType, providedSize.trim()].filter(Boolean).join(" · ");
  }

  if (!bytes && fileString.startsWith("data:") && fileString.includes("base64,")) {
    bytes = Math.floor((fileString.split("base64,")[1].length * 3) / 4);
  }

  if (
    !bytes &&
    fileString.length > 100 &&
    /^[A-Za-z0-9+/]+={0,2}$/.test(fileString)
  ) {
    bytes = Math.floor((fileString.length * 3) / 4);
  }

  return `${fileType} · ${bytes ? formatBytes(bytes) : "Size unavailable"}`;
}

function getFileName(file: unknown, storedName?: string): string {
  if (typeof File !== "undefined" && file instanceof File) {
    return file.name;
  }

  if (storedName?.trim()) {
    return storedName;
  }

  const metadata = getFileMetadata(file);
  const name =
    (typeof metadata?.originalName === "string" && metadata.originalName) ||
    (typeof metadata?.original_filename === "string" && metadata.original_filename) ||
    (typeof metadata?.originalname === "string" && metadata.originalname);

  return name ?? "";
}

function formatDate(value: unknown): string {
  if (typeof value !== "string" && typeof value !== "number") {
    return "—";
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

function DocumentStatus({ isUploaded }: { isUploaded: boolean | null }) {
  if (isUploaded === null) {
    return <span className="text-[11px] text-[#74809a]">—</span>;
  }

  return (
    <span
      className={`inline-flex items-center rounded px-1 py-1 text-[11px] font-medium leading-none ${
        isUploaded
          ? "bg-[#e8fbf1] text-[#218838] dark:bg-green-500/10 dark:text-green-400"
          : "bg-[#fce9e9] text-[#ef2929] dark:bg-red-500/10 dark:text-red-400"
      }`}
    >
      {isUploaded ? "Upload" : "Not Uploaded"}
    </span>
  );
}

const Documents = () => {
  const [openActionId, setOpenActionId] = useState("");
  const [employee, setEmployee] = useState<Record<string, unknown> | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<Record<string, File>>({});
  const [storedFileDetails, setStoredFileDetails] = useState<
    Record<string, StoredFileDetails>
  >({});
  const [uploadedDates, setUploadedDates] = useState<Record<string, string>>({});
  const [imageSources, setImageSources] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [uploadingDocumentId, setUploadingDocumentId] = useState("");
  const [deletingDocumentId, setDeletingDocumentId] = useState("");
  const [error, setError] = useState("");
  const actionMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let isCurrent = true;

    const fetchEmployee = async () => {
      const employeeId =
        localStorage.getItem("AcademicCoachPortalUserId") ||
        localStorage.getItem("AcademicCoachPortalId");
      const token = localStorage.getItem("AcademicCoachAuthToken");

      if (!employeeId || !token) {
        setError(!employeeId
          ? "Unable to load documents: academic coach ID is missing."
          : "Unable to load documents: authentication token is missing.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get<Record<string, unknown>>(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.OTHEREMPLOYEE.GET_OTHER_EMPLOYEE}/${encodeURIComponent(employeeId)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (isCurrent) {
          setEmployee(response.data);
          try {
            setStoredFileDetails(getStoredDocumentDetails(employeeId));
          } catch (storageError: unknown) {
            setError(
              storageError instanceof Error
                ? storageError.message
                : "Saved document details could not be restored.",
            );
          }
        }
      } catch (requestError: unknown) {
        if (isCurrent) {
          setError(
            axios.isAxiosError(requestError) && requestError.response?.status === 404
              ? "Your employee profile could not be found."
              : "Unable to load documents. Please try again later.",
          );
        }
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    };

    void fetchEmployee();
    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    const sources: Record<string, string> = {};
    const objectUrls: string[] = [];

    for (const [documentId, file] of Object.entries(selectedFiles)) {
      if (file.type.startsWith("image/")) {
        const objectUrl = URL.createObjectURL(file);
        objectUrls.push(objectUrl);
        sources[documentId] = objectUrl;
      }
    }

    setImageSources(sources);
    return () => objectUrls.forEach((objectUrl) => URL.revokeObjectURL(objectUrl));
  }, [selectedFiles]);

  useEffect(() => {
    if (!openActionId) {
      return;
    }

    const closeMenuOnOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !actionMenuRef.current?.contains(event.target)
      ) {
        setOpenActionId("");
      }
    };

    const closeMenuOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenActionId("");
      }
    };

    document.addEventListener("pointerdown", closeMenuOnOutsideClick);
    document.addEventListener("keydown", closeMenuOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeMenuOnOutsideClick);
      document.removeEventListener("keydown", closeMenuOnEscape);
    };
  }, [openActionId]);

  const rememberUploadedFile = (document: DocumentItem, file: File) => {
    const details: StoredFileDetails = {
      name: file.name,
      size: file.size,
      type: file.type,
      uploadedDate: new Date().toISOString(),
    };

    setSelectedFiles((current) => ({ ...current, [document.id]: file }));
    setUploadedDates((current) => ({
      ...current,
      [document.id]: formatDate(details.uploadedDate),
    }));
    setStoredFileDetails((current) => ({ ...current, [document.id]: details }));

    const employeeId =
      localStorage.getItem("AcademicCoachPortalUserId") ||
      localStorage.getItem("AcademicCoachPortalId");

    try {
      if (!employeeId) {
        throw new Error("Employee ID is unavailable.");
      }

      const currentDetails = getStoredDocumentDetails(employeeId);
      localStorage.setItem(
        `AcademicCoach-document-details:${employeeId}`,
        JSON.stringify({ ...currentDetails, [document.id]: details }),
      );
    } catch (storageError: unknown) {
      setError(
        storageError instanceof Error
          ? `File uploaded, but its name and size could not be saved for refresh: ${storageError.message}`
          : "File uploaded, but its name and size could not be saved for refresh.",
      );
    }
  };

  const handleDocumentUpload = async (
    document: DocumentItem,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || !employee) {
      return;
    }

    const token = localStorage.getItem("AcademicCoachAuthToken");
    const tenantId =
      getRecordValue(employee, ["tenantId", "tenantCode"]) ??
      localStorage.getItem("tenantId");
    const email = getRecordValue(employee, ["email", "userEmail", "employeeEmail"]);

    if (!token || !tenantId || typeof email !== "string" || !email.trim()) {
      setError("Unable to upload document: authentication or employee details are missing.");
      return;
    }

    setUploadingDocumentId(document.id);
    setError("");

    const formData = new FormData();
    formData.append("tenantId", String(tenantId));
    formData.append("email", email.trim());
    const documentFields = new Set(
      documentDefinitions.flatMap((definition) => definition.fields),
    );

    for (const [key, value] of Object.entries(employee)) {
      if (
        key === "_id" ||
        key === "employeeId" ||
        key === "tenantId" ||
        key === "email" ||
        key === "createdAt" ||
        key === "updatedAt" ||
        key === "__v" ||
        value === null ||
        value === undefined ||
        documentFields.has(key)
      ) {
        continue;
      }

      if (Array.isArray(value)) {
        formData.append(key, JSON.stringify(value));
      } else if (
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean"
      ) {
        formData.append(key, String(value));
      }
    }

    formData.append(document.uploadField, file, file.name);

    try {
      await axios.post(
        `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.OTHEREMPLOYEE.CREATE}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      rememberUploadedFile(document, file);
      setOpenActionId((current) => (current === document.id ? "" : current));
    } catch (requestError: unknown) {
      if (axios.isAxiosError<UploadErrorResponse>(requestError)) {
        const responseData = requestError.response?.data;
        const responseMessage = [
          responseData?.message,
          responseData?.error,
          ...(responseData?.details ?? []).map((detail) => detail.message),
        ]
          .filter((message): message is string => Boolean(message))
          .join(" ");

        if (/duplicate record found/i.test(responseMessage)) {
          rememberUploadedFile(document, file);
          setOpenActionId((current) => (current === document.id ? "" : current));
          return;
        }

        const details = responseData?.details
          ?.map(({ field, message }) =>
            [field, message].filter(Boolean).join(": "),
          )
          .filter(Boolean)
          .join("; ");

        setError(
          details ||
            responseData?.message ||
            responseData?.error ||
            requestError.message ||
            "Unable to upload document.",
        );
      } else {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to upload document.",
        );
      }
    } finally {
      setUploadingDocumentId("");
    }
  };

  const handleDeleteDocument = async (document: DocumentItem) => {
    if (!employee) {
      return;
    }

    const token = localStorage.getItem("AcademicCoachAuthToken");
    const employeeId = getRecordValue(employee, ["_id", "employeeId"]);
    if (!token || !employeeId) {
      setError("Unable to delete document: authentication or employee ID is missing.");
      return;
    }

    setDeletingDocumentId(document.id);
    setError("");

    try {
      await axios.delete(
        `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.OTHEREMPLOYEE.UPDATE}/${encodeURIComponent(String(employeeId))}/documents/${encodeURIComponent(document.deleteField)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setSelectedFiles((current) => {
        const next = { ...current };
        delete next[document.id];
        return next;
      });
      setUploadedDates((current) => {
        const next = { ...current };
        delete next[document.id];
        return next;
      });
      setStoredFileDetails((current) => {
        const next = { ...current };
        delete next[document.id];
        return next;
      });
      setEmployee((current) => {
        if (!current) {
          return current;
        }

        const next = { ...current };
        for (const field of [
          ...document.fields,
          document.deleteField,
          ...document.dateFields,
        ]) {
          delete next[field];
        }
        return next;
      });

      const cacheEmployeeId =
        localStorage.getItem("AcademicCoachPortalUserId") ||
        localStorage.getItem("AcademicCoachPortalId");
      if (cacheEmployeeId) {
        try {
          const currentDetails = getStoredDocumentDetails(cacheEmployeeId);
          delete currentDetails[document.id];
          localStorage.setItem(
            `AcademicCoach-document-details:${cacheEmployeeId}`,
            JSON.stringify(currentDetails),
          );
        } catch (storageError: unknown) {
          setError(
            storageError instanceof Error
              ? `Document deleted, but cached file details could not be cleared: ${storageError.message}`
              : "Document deleted, but cached file details could not be cleared.",
          );
        }
      }

      setOpenActionId("");
    } catch (requestError: unknown) {
      if (axios.isAxiosError<UploadErrorResponse>(requestError)) {
        const responseData = requestError.response?.data;
        setError(
          responseData?.message ||
            responseData?.error ||
            requestError.message ||
            "Unable to delete document.",
        );
      } else {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to delete document.",
        );
      }
    } finally {
      setDeletingDocumentId("");
    }
  };

  const documents: DocumentItem[] = documentDefinitions.map((definition) => ({
    ...definition,
    file: selectedFiles[definition.id] ??
      (employee ? getRecordValue(employee, definition.fields) : undefined),
    uploadedDate: uploadedDates[definition.id] ??
      (employee
        ? formatDate(
            getRecordValue(employee, definition.dateFields) ??
              storedFileDetails[definition.id]?.uploadedDate,
          )
        : storedFileDetails[definition.id]?.uploadedDate
          ? formatDate(storedFileDetails[definition.id].uploadedDate)
          : "—"),
  }));

  return (
    <div className="w-full rounded-lg bg-[#f0f1f8] p-1 dark:bg-[#272b35]">
      {loading && (
        <p className="px-2 py-2 text-sm text-gray-500 dark:text-gray-400" role="status">
          Loading documents...
        </p>
      )}
      {error && (
        <p className="px-2 py-2 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
      <div className="w-full overflow-x-auto rounded-md">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="bg-[#49658d] text-white dark:bg-[#3d4e70]">
              <th className="w-[25%] px-2 py-3 text-[12px] font-medium">
                Document Name
              </th>
              <th className="w-[22%] px-2 py-3 text-[12px] font-medium">
                Document Type
              </th>
              <th className="w-[23%] px-2 py-3 text-[12px] font-medium">
                Uploaded Date
              </th>
              <th className="w-[20%] px-2 py-3 text-[12px] font-medium">
                Document Status
              </th>
              <th className="w-[10%] px-3 py-3 text-center text-[12px] font-medium">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {documents.map((document, index) => {
              const isUploaded = hasFile(document.file);
              const fileDescription = getFileDescription(
                document.file,
                storedFileDetails[document.id],
              );
              const fileName = getFileName(
                document.file,
                storedFileDetails[document.id]?.name,
              );
              const imageSource = imageSources[document.id];

              return (
                <tr
                  key={document.id}
                  className={
                    index % 2 === 0
                      ? "bg-white dark:bg-[#30343f]"
                      : "bg-[#f6f6f6] dark:bg-[#292d37]"
                  }
                >
                  <td className="px-4 py-3">
                    <p className="text-[11px] font-medium text-[#010e30] dark:text-white">
                      {document.name}
                    </p>
                    {isUploaded ? (
                      <div className="mt-1 flex items-center gap-2">
                        {imageSource && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={imageSource}
                            alt={`${document.name} preview`}
                            className="h-9 max-w-16 rounded border border-[#e7eaf2] object-cover dark:border-[#454a57]"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-[10px] text-[#74809a] dark:text-gray-400">
                            {fileName || (imageSource ? "Image" : "File")}
                          </p>
                          <p className="text-[10px] text-[#74809a] dark:text-gray-400">
                            {fileDescription}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-0.5 text-[11px] text-[#74809a] dark:text-gray-400">
                        —
                      </p>
                    )}
                  </td>
                  <td className="px-2 py-1.5 text-[11px] text-[#17223e] dark:text-gray-300">
                    {document.type}
                  </td>
                  <td className="px-2 py-1.5 text-[11px] text-[#17223e] dark:text-gray-300">
                    {isUploaded ? document.uploadedDate : "—"}
                  </td>
                  <td className="px-2 py-1.5">
                    <DocumentStatus isUploaded={isUploaded} />
                  </td>
                  <td className="px-2 py-1.5 text-center text-[#626870] dark:text-gray-300">
                    <div className="relative inline-block">
                      <button
                        type="button"
                        aria-label={`Actions for ${document.name}`}
                        aria-expanded={openActionId === document.id}
                        onClick={() =>
                          setOpenActionId((current) =>
                            current === document.id ? "" : document.id,
                          )
                        }
                        className="inline-flex h-7 w-7 items-center justify-center rounded text-[#626870] hover:bg-[#e6e9ef] dark:text-gray-300 dark:hover:bg-[#454a57]"
                      >
                        <MoreVertical
                          aria-hidden="true"
                          size={15}
                          strokeWidth={2}
                        />
                      </button>

                      {openActionId === document.id && (
                        <div
                          ref={actionMenuRef}
                          className="absolute right-0 z-20 mt-1 min-w-[145px] rounded-md border border-[#e1e5ee] bg-white py-1 shadow-lg dark:border-[#4a4f5a] dark:bg-[#30343f]"
                        >
                          <label
                            className={`flex cursor-pointer items-center gap-2 px-3 py-2 text-[11px] text-[#49658d] hover:bg-[#f0f3f8] dark:text-[#b4c8e4] dark:hover:bg-[#3d424d] ${
                              uploadingDocumentId || deletingDocumentId
                                ? "pointer-events-none opacity-60"
                                : ""
                            }`}
                          >
                            <Upload aria-hidden="true" size={13} strokeWidth={2} />
                            {uploadingDocumentId === document.id
                              ? "Uploading..."
                              : isUploaded
                                ? "Replace"
                                : "Upload"}
                            <input
                              type="file"
                              className="hidden"
                              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
                              onChange={(event) => {
                                setOpenActionId(document.id);
                                void handleDocumentUpload(document, event);
                              }}
                              disabled={Boolean(uploadingDocumentId || deletingDocumentId)}
                            />
                          </label>
                          {isUploaded && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteDocument(document)}
                              disabled={Boolean(uploadingDocumentId || deletingDocumentId)}
                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-[11px] text-red-600 hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-60 dark:text-red-400 dark:hover:bg-[#49343a]"
                            >
                              <Trash2 aria-hidden="true" size={13} />
                              {deletingDocumentId === document.id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Documents;
