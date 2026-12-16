"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { MoreVertical } from "lucide-react";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";

type DocumentDefinition = {
  id: string;
  name: string;
  type: string;
  fields: string[];
  dateFields: string[];
};

type DocumentItem = DocumentDefinition & {
  file: unknown;
  uploadedDate: string;
};

const documentDefinitions: DocumentDefinition[] = [
  {
    id: "resume",
    name: "Resume / CV",
    type: "Profile",
    fields: ["uploadResume", "resume", "resumeFile"],
    dateFields: ["resumeUploadedDate", "uploadResumeDate"],
  },
  {
    id: "education",
    name: "Educational Certificates",
    type: "Education",
    fields: [
      "educationalCertificates",
      "educationalCertificate",
      "educationCertificate",
      "educationDocuments",
    ],
    dateFields: ["educationalCertificatesUploadedDate", "educationUploadedDate"],
  },
  {
    id: "experience",
    name: "Experience Certificates",
    type: "Employment",
    fields: [
      "experienceCertificates",
      "experienceCertificate",
      "experienceDocuments",
    ],
    dateFields: ["experienceCertificatesUploadedDate", "experienceUploadedDate"],
  },
  {
    id: "government-id",
    name: "Government ID Proof",
    type: "Identity",
    fields: [
      "governmentIdProof",
      "governmentIDProof",
      "governmentIdDocument",
      "idProofDocument",
    ],
    dateFields: ["governmentIdUploadedDate", "idProofUploadedDate"],
  },
  {
    id: "address",
    name: "Address Proof",
    type: "Identity",
    fields: ["addressProof", "addressProofDocument"],
    dateFields: ["addressProofUploadedDate"],
  },
  {
    id: "bank",
    name: "Bank Details Document",
    type: "Financial",
    fields: ["bankDetailsDocument", "bankDocument", "bankProof"],
    dateFields: ["bankDetailsUploadedDate", "bankDocumentUploadedDate"],
  },
];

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

function getFileDescription(file: unknown): string {
  const metadata = getFileMetadata(file);
  const fileString = typeof file === "string" ? file : "";
  const mimeType =
    (typeof metadata?.mimeType === "string" && metadata.mimeType) ||
    (typeof metadata?.type === "string" && metadata.type) ||
    (typeof metadata?.fileType === "string" && metadata.fileType) ||
    fileString.match(/^data:([^;,]+)/)?.[1];
  const extension =
    typeof metadata?.name === "string"
      ? metadata.name.split(".").pop()
      : typeof metadata?.fileName === "string"
        ? metadata.fileName.split(".").pop()
        : fileString.match(/\.([a-z0-9]+)(?:[?#]|$)/i)?.[1];
  const imageExtensions = ["avif", "bmp", "gif", "jpeg", "jpg", "png", "svg", "webp"];
  const isImage =
    mimeType?.toLowerCase().startsWith("image/") ||
    imageExtensions.includes(extension?.toLowerCase() ?? "");
  const fileType = isImage
    ? "Image"
    : mimeType?.includes("/")
      ? mimeType.split("/").pop()?.toUpperCase() || "File"
      : extension?.toUpperCase() || "File";

  const providedSize = metadata?.size;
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

function getImageMimeType(file: unknown): string | null {
  const metadata = getFileMetadata(file);
  const declaredType =
    (typeof metadata?.mimeType === "string" ? metadata.mimeType : "") ||
    (typeof metadata?.contentType === "string" ? metadata.contentType : "") ||
    (typeof metadata?.type === "string" ? metadata.type : "") ||
    (typeof metadata?.fileType === "string" ? metadata.fileType : "");

  if (declaredType?.startsWith("image/")) {
    return declaredType;
  }

  const fileName =
    (typeof metadata?.name === "string" ? metadata.name : "") ||
    (typeof metadata?.fileName === "string" ? metadata.fileName : "") ||
    (typeof metadata?.url === "string" ? metadata.url : "") ||
    (typeof metadata?.fileUrl === "string" ? metadata.fileUrl : "") ||
    (typeof file === "string" ? file : "");
  const dataUrlType =
    typeof file === "string" ? file.match(/^data:(image\/[^;,]+)/i)?.[1] : null;
  if (dataUrlType) {
    return dataUrlType;
  }

  const extension = fileName.match(/\.([a-z0-9]+)(?:[?#]|$)/i)?.[1]?.toLowerCase();
  if (!extension) {
    return null;
  }

  const imageTypes: Record<string, string> = {
    avif: "image/avif",
    bmp: "image/bmp",
    gif: "image/gif",
    jpeg: "image/jpeg",
    jpg: "image/jpeg",
    png: "image/png",
    svg: "image/svg+xml",
    webp: "image/webp",
  };
  return imageTypes[extension] ?? null;
}

function getImageSource(file: unknown, mimeType: string): string | Blob | null {
  const metadata = getFileMetadata(file);
  const fileString = typeof file === "string" ? file : "";

  if (
    fileString.startsWith("data:image/") ||
    /^https?:\/\//i.test(fileString) ||
    fileString.startsWith("/") ||
    fileString.startsWith("blob:")
  ) {
    return fileString;
  }

  if (
    fileString.length > 100 &&
    /^[A-Za-z0-9+/]+={0,2}$/.test(fileString)
  ) {
    return `data:${mimeType};base64,${fileString}`;
  }

  const url = metadata?.url ?? metadata?.fileUrl;
  if (typeof url === "string" && url) {
    return url;
  }

  const data = metadata?.data ?? metadata?.content ?? metadata?.base64 ?? file;
  if (typeof data === "string") {
    if (data.startsWith("data:image/") || /^https?:\/\//i.test(data)) {
      return data;
    }
    return data.length > 100 && /^[A-Za-z0-9+/]+={0,2}$/.test(data)
      ? `data:${mimeType};base64,${data}`
      : null;
  }

  if (
    Array.isArray(data) &&
    data.every((byte): byte is number => typeof byte === "number")
  ) {
    return new Blob([new Uint8Array(data)], { type: mimeType });
  }

  return null;
}

function getFileName(file: unknown): string {
  const metadata = getFileMetadata(file);
  const name =
    (typeof metadata?.name === "string" && metadata.name) ||
    (typeof metadata?.fileName === "string" && metadata.fileName) ||
    (typeof metadata?.originalName === "string" && metadata.originalName);

  if (name) {
    return name;
  }

  if (typeof file === "string" && !file.startsWith("data:")) {
    const path = file.split(/[?#]/)[0];
    return path.split(/[\\/]/).pop() || "";
  }

  return "";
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
  const [employee, setEmployee] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageSources, setImageSources] = useState<Record<string, string>>({});

  useEffect(() => {
    let isCurrent = true;

    const fetchEmployee = async () => {
      const employeeId =
        localStorage.getItem("SupervisorPortalUserId") ||
        localStorage.getItem("SupervisorPortalId");
      const token = localStorage.getItem("SupervisorAuthToken");

      if (!employeeId || !token) {
        setError(
          !employeeId
            ? "Unable to load documents: supervisor ID is missing."
            : "Unable to load documents: authentication token is missing.",
        );
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get<Record<string, unknown>>(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.OTHEREMPLOYEE.GET_OTHER_EMPLOYEE}/${encodeURIComponent(employeeId)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          },
        );

        if (isCurrent) {
          setEmployee(response.data);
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

    if (employee) {
      for (const definition of documentDefinitions) {
        const file = getRecordValue(employee, definition.fields);
        const mimeType = getImageMimeType(file);
        if (!mimeType) {
          continue;
        }

        const source = getImageSource(file, mimeType);
        if (typeof source === "string") {
          sources[definition.id] = source;
        } else if (source) {
          const objectUrl = URL.createObjectURL(source);
          objectUrls.push(objectUrl);
          sources[definition.id] = objectUrl;
        }
      }
    }

    setImageSources(sources);
    return () => objectUrls.forEach((objectUrl) => URL.revokeObjectURL(objectUrl));
  }, [employee]);

  const documents: DocumentItem[] = documentDefinitions.map((definition) => ({
    ...definition,
    file: employee ? getRecordValue(employee, definition.fields) : undefined,
    uploadedDate: employee
      ? formatDate(
          getRecordValue(employee, definition.dateFields) ??
            getFileMetadata(
              getRecordValue(employee, definition.fields),
            )?.uploadedDate,
        )
      : "—",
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
              const isUploaded = employee ? hasFile(document.file) : null;
              const fileDescription = getFileDescription(document.file);
              const fileName = getFileName(document.file);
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
                    <MoreVertical
                      aria-hidden="true"
                      className="inline-block"
                      size={15}
                      strokeWidth={2}
                    />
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
