"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import "./UploadDropzone.css";

export interface UploadOptions {
  signal: AbortSignal;
  /** Report a percentage from 0 to 100. Completion is confirmed by resolution. */
  onProgress: (percent: number) => void;
}

export interface UploadDropzoneProps {
  uploadFile: (file: File, options: UploadOptions) => Promise<void>;
  maxFileSizeBytes?: number;
  disabled?: boolean;
}

type UploadItem = {
  id: number;
  file: File;
  progress: number;
  status: "uploading" | "uploaded" | "error";
  error?: string;
};

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadDropzone({
  uploadFile,
  maxFileSizeBytes = 20 * 1024 * 1024,
  disabled = false,
}: UploadDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(0);
  const dragDepth = useRef(0);
  const controllers = useRef(new Map<number, AbortController>());
  const [items, setItems] = useState<UploadItem[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const active = controllers.current;
    return () => {
      active.forEach((controller) => controller.abort());
      active.clear();
    };
  }, []);

  async function startUpload(id: number, file: File) {
    const controller = new AbortController();
    controllers.current.set(id, controller);
    const isCurrent = () => controllers.current.get(id) === controller;
    const update = (patch: Partial<UploadItem>) => {
      if (isCurrent()) {
        setItems((current) =>
          current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        );
      }
    };

    try {
      await uploadFile(file, {
        signal: controller.signal,
        onProgress: (percent) => {
          if (!Number.isFinite(percent)) return;
          const progress = Math.min(100, Math.max(0, Math.round(percent)));
          if (isCurrent()) {
            setItems((current) =>
              current.map((item) =>
                item.id === id
                  ? { ...item, progress: Math.max(item.progress, progress) }
                  : item,
              ),
            );
          }
        },
      });
      update({ status: "uploaded", progress: 100 });
    } catch (error) {
      update({
        status: "error",
        error: error instanceof Error ? error.message : "Upload failed. Please try again.",
      });
    } finally {
      if (isCurrent()) controllers.current.delete(id);
    }
  }

  function addFiles(files: FileList | File[]) {
    if (disabled) return;
    const rejected: string[] = [];
    const accepted: UploadItem[] = [];

    Array.from(files).forEach((file) => {
      if (!/\.pdf$/i.test(file.name) || (file.type && !["application/pdf", "application/x-pdf"].includes(file.type))) {
        rejected.push(`${file.name}: choose a PDF file.`);
      } else if (file.size === 0) {
        rejected.push(`${file.name}: this file is empty.`);
      } else if (file.size > maxFileSizeBytes) {
        rejected.push(`${file.name}: exceeds the ${formatSize(maxFileSizeBytes)} limit.`);
      } else {
        accepted.push({ id: nextId.current++, file, progress: 0, status: "uploading" });
      }
    });

    setErrors(rejected);
    setItems((current) => [...current, ...accepted]);
    accepted.forEach(({ id, file }) => void startUpload(id, file));
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.currentTarget.files) addFiles(event.currentTarget.files);
    // Allow selecting the same file again after a removal or failed validation.
    event.currentTarget.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    addFiles(event.dataTransfer.files);
  }

  function removeFile(id: number) {
    const controller = controllers.current.get(id);
    controllers.current.delete(id);
    controller?.abort();
    setItems((current) => current.filter((item) => item.id !== id));
  }

  const uploadedCount = items.filter((item) => item.status === "uploaded").length;
  const uploadingCount = items.filter((item) => item.status === "uploading").length;
  const failedCount = items.filter((item) => item.status === "error").length;

  return (
    <section className="invoice-upload" aria-labelledby={`${inputId}-title`}>
      <header className="invoice-upload__header">
        <h2 id={`${inputId}-title`}>Upload invoices</h2>
        <p>Add your PDF invoices to get started.</p>
      </header>

      <div
        className={`invoice-upload__dropzone${dragging && !disabled ? " is-dragging" : ""}${disabled ? " is-disabled" : ""}`}
        onDragEnter={(event) => {
          event.preventDefault();
          dragDepth.current += 1;
          if (!disabled) setDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = disabled ? "none" : "copy";
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (!dragDepth.current) setDragging(false);
        }}
        onDrop={handleDrop}
      >
        <svg className="invoice-upload__icon" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M12 16V4m-4 4 4-4 4 4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p className="invoice-upload__prompt">Drag and drop your invoices here</p>
        <p id={`${inputId}-hint`} className="invoice-upload__hint">PDF files only · Up to {formatSize(maxFileSizeBytes)} per file</p>
        <input ref={inputRef} id={inputId} type="file" accept=".pdf,application/pdf" multiple hidden disabled={disabled} onChange={handleChange} />
        <button className="invoice-upload__browse" type="button" disabled={disabled} aria-describedby={`${inputId}-hint`} onClick={() => inputRef.current?.click()}>
          Browse files
        </button>
      </div>

      {errors.length > 0 && (
        <ul className="invoice-upload__errors" role="alert">
          {errors.map((error, index) => <li key={index}>{error}</li>)}
        </ul>
      )}

      <p className="invoice-upload__summary" role="status" aria-live="polite" aria-atomic="true">
        {items.length > 0 ? `${uploadedCount} uploaded · ${uploadingCount} uploading${failedCount ? ` · ${failedCount} failed` : ""}` : "No invoices added yet."}
      </p>

      {items.length > 0 && (
        <ul className="invoice-upload__files" aria-label="Invoice files">
          {items.map((item) => (
            <li key={item.id} className="invoice-upload__file">
              <span className="invoice-upload__pdf" aria-hidden="true">PDF</span>
              <div className="invoice-upload__details">
                <span className="invoice-upload__name" title={item.file.name}>{item.file.name}</span>
                <span className={`invoice-upload__meta${item.status === "error" ? " is-error" : ""}`}>
                  {formatSize(item.file.size)} · {item.status === "uploaded" ? "Uploaded" : item.status === "error" ? item.error : item.progress === 100 ? "Processing…" : `Uploading ${item.progress}%`}
                </span>
                {item.status === "uploading" && <progress className="invoice-upload__progress" value={item.progress} max={100} aria-label={`Uploading ${item.file.name}`} />}
              </div>
              {item.status === "error" && (
                <button className="invoice-upload__action" type="button" disabled={disabled} aria-label={`Retry uploading ${item.file.name}`} onClick={() => {
                  setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: "uploading", progress: 0, error: undefined } : entry));
                  void startUpload(item.id, item.file);
                }}>Retry</button>
              )}
              <button className="invoice-upload__action" type="button" aria-label={`${item.status === "uploading" ? "Cancel upload of" : "Remove"} ${item.file.name}`} onClick={() => removeFile(item.id)}>
                {item.status === "uploading" ? "Cancel" : "Remove"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
