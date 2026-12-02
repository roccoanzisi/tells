import React, { useCallback, useEffect, useRef, useState } from 'react';

export type UploadStatus = 'uploading' | 'completed' | 'error' | 'canceled';

export interface UploadedInvoiceFile {
  id: string;
  file: File;
  name: string;
  size: number;
  progress: number;
  status: UploadStatus;
  error?: string;
  uploadedAt?: Date;
}

export interface UploadHandlerOptions {
  onProgress: (percent: number) => void;
  signal: AbortSignal;
}

export type UploadHandler = (
  file: File,
  options: UploadHandlerOptions
) => Promise<void>;

export interface UploadDropzoneProps {
  /** Custom upload implementation. Receives progress callback and abort signal. */
  onUpload?: UploadHandler;
  /** Optional endpoint URL for multipart POST uploads via XMLHttpRequest. */
  uploadUrl?: string;
  /** Form field name when using `uploadUrl`. Defaults to `"file"`. */
  fieldName?: string;
  /** Maximum allowed file size in bytes. Defaults to 10 MB. */
  maxFileSizeBytes?: number;
  /** Maximum number of files allowed in the list. */
  maxFiles?: number;
  /** Allow selecting/dropping multiple PDFs at once. Defaults to true. */
  multiple?: boolean;
  /** Disable interactions. */
  disabled?: boolean;
  /** Additional CSS class name for the root container. */
  className?: string;
  /** Called whenever the file list changes. */
  onFilesChange?: (files: UploadedInvoiceFile[]) => void;
  /** Called when an individual invoice finishes uploading. */
  onUploadComplete?: (file: UploadedInvoiceFile) => void;
}

const DEFAULT_MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

function clampProgress(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function isPdfFile(file: File): boolean {
  const mime = file.type.toLowerCase();
  if (mime === 'application/pdf' || mime === 'application/x-pdf') {
    return true;
  }
  return file.name.toLowerCase().endsWith('.pdf');
}

function validateInvoiceFile(file: File, maxFileSizeBytes: number): string | null {
  if (!isPdfFile(file)) {
    return `"${file.name}" is not a PDF file. Only PDF invoices are accepted.`;
  }
  if (file.size === 0) {
    return `"${file.name}" is empty.`;
  }
  if (file.size > maxFileSizeBytes) {
    return `"${file.name}" exceeds the ${formatFileSize(maxFileSizeBytes)} limit.`;
  }
  return null;
}

function createFileId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `invoice-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createAbortError(): Error {
  const error = new Error('Upload canceled');
  error.name = 'AbortError';
  return error;
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

function uploadViaXhr(
  url: string,
  fieldName: string,
  file: File,
  { onProgress, signal }: UploadHandlerOptions
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(createAbortError());
      return;
    }

    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append(fieldName, file);

    const handleAbort = () => {
      xhr.abort();
      reject(createAbortError());
    };

    signal.addEventListener('abort', handleAbort, { once: true });

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(clampProgress((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      signal.removeEventListener('abort', handleAbort);
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}`));
      }
    };

    xhr.onerror = () => {
      signal.removeEventListener('abort', handleAbort);
      reject(new Error('Network error while uploading invoice'));
    };

    xhr.open('POST', url);
    xhr.send(formData);
  });
}

function simulateUpload({ onProgress, signal }: UploadHandlerOptions): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(createAbortError());
      return;
    }

    let progress = 0;
    const intervalId = globalThis.setInterval(() => {
      progress = Math.min(100, progress + Math.floor(Math.random() * 18) + 12);
      onProgress(progress);

      if (progress >= 100) {
        globalThis.clearInterval(intervalId);
        signal.removeEventListener('abort', handleAbort);
        resolve();
      }
    }, 180);

    const handleAbort = () => {
      globalThis.clearInterval(intervalId);
      reject(createAbortError());
    };

    signal.addEventListener('abort', handleAbort, { once: true });
  });
}

function UploadCloudIcon({ active }: { active: boolean }) {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke={active ? '#2563eb' : '#64748b'}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 16V7" />
      <path d="m8.5 10.5 3.5-3.5 3.5 3.5" />
      <path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25" />
    </svg>
  );
}

function PdfFileIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#dc2626"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M9 15h6" />
      <path d="M9 12h3" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#16a34a"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function AlertCircleIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#dc2626"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  );
}

const STATUS_BADGE_STYLES: Record<
  UploadStatus,
  { backgroundColor: string; color: string; label: string }
> = {
  uploading: { backgroundColor: '#eff6ff', color: '#1d4ed8', label: 'Uploading' },
  completed: { backgroundColor: '#f0fdf4', color: '#15803d', label: 'Uploaded' },
  error: { backgroundColor: '#fef2f2', color: '#b91c1c', label: 'Failed' },
  canceled: { backgroundColor: '#f8fafc', color: '#475569', label: 'Canceled' },
};

interface InvoiceFileRowProps {
  item: UploadedInvoiceFile;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
}

function InvoiceFileRow({ item, onCancel, onRetry, onRemove }: InvoiceFileRowProps) {
  const badge = STATUS_BADGE_STYLES[item.status];
  const isUploading = item.status === 'uploading';
  const canRetry = item.status === 'error' || item.status === 'canceled';

  return (
    <li
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        padding: '12px 14px',
        borderRadius: '10px',
        border: '1px solid #e2e8f0',
        backgroundColor: '#ffffff',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: '#fef2f2',
              flexShrink: 0,
            }}
          >
            <PdfFileIcon />
          </div>

          <div style={{ minWidth: 0 }}>
            <div
              title={item.name}
              style={{
                fontSize: '14px',
                fontWeight: 600,
                color: '#0f172a',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {item.name}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
              {formatFileSize(item.size)} · PDF
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '2px 8px',
              borderRadius: '9999px',
              fontSize: '12px',
              fontWeight: 500,
              backgroundColor: badge.backgroundColor,
              color: badge.color,
            }}
          >
            {item.status === 'completed' && <CheckCircleIcon />}
            {item.status === 'error' && <AlertCircleIcon />}
            {isUploading ? `${item.progress}%` : badge.label}
          </span>

          {isUploading && (
            <button
              type="button"
              onClick={() => onCancel(item.id)}
              aria-label={`Cancel upload for ${item.name}`}
              style={actionButtonStyle}
            >
              Cancel
            </button>
          )}

          {canRetry && (
            <button
              type="button"
              onClick={() => onRetry(item.id)}
              aria-label={`Retry upload for ${item.name}`}
              style={actionButtonStyle}
            >
              Retry
            </button>
          )}

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.name}`}
            style={{
              ...actionButtonStyle,
              color: '#64748b',
            }}
          >
            Remove
          </button>
        </div>
      </div>

      {isUploading && (
        <div
          role="progressbar"
          aria-label={`Upload progress for ${item.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={item.progress}
          style={{
            width: '100%',
            height: '6px',
            borderRadius: '9999px',
            backgroundColor: '#e2e8f0',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${item.progress}%`,
              height: '100%',
              backgroundColor: '#2563eb',
              borderRadius: '9999px',
              transition: 'width 150ms ease-out',
            }}
          />
        </div>
      )}

      {item.error && (
        <div role="alert" style={{ fontSize: '12px', color: '#dc2626' }}>
          {item.error}
        </div>
      )}
    </li>
  );
}

const actionButtonStyle: React.CSSProperties = {
  padding: '4px 8px',
  fontSize: '12px',
  fontWeight: 500,
  color: '#1e293b',
  backgroundColor: '#f8fafc',
  border: '1px solid #cbd5e1',
  borderRadius: '6px',
  cursor: 'pointer',
};

export function UploadDropzone({
  onUpload,
  uploadUrl,
  fieldName = 'file',
  maxFileSizeBytes = DEFAULT_MAX_FILE_SIZE_BYTES,
  maxFiles,
  multiple = true,
  disabled = false,
  className,
  onFilesChange,
  onUploadComplete,
}: UploadDropzoneProps) {
  const [files, setFiles] = useState<UploadedInvoiceFile[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragDepthRef = useRef(0);
  const controllersRef = useRef<Map<string, AbortController>>(new Map());
  const isMountedRef = useRef(true);

  const onFilesChangeRef = useRef(onFilesChange);
  onFilesChangeRef.current = onFilesChange;

  const onUploadCompleteRef = useRef(onUploadComplete);
  onUploadCompleteRef.current = onUploadComplete;

  useEffect(() => {
    isMountedRef.current = true;
    const controllers = controllersRef.current;

    return () => {
      isMountedRef.current = false;
      controllers.forEach((controller) => controller.abort());
      controllers.clear();
    };
  }, []);

  useEffect(() => {
    onFilesChangeRef.current?.(files);
  }, [files]);

  const updateFileEntry = useCallback(
    (id: string, updater: (prev: UploadedInvoiceFile) => UploadedInvoiceFile) => {
      if (!isMountedRef.current) return;
      setFiles((prev) => prev.map((item) => (item.id === id ? updater(item) : item)));
    },
    []
  );

  const executeUpload = useCallback(
    async (entry: UploadedInvoiceFile) => {
      const controller = new AbortController();
      controllersRef.current.set(entry.id, controller);

      const handleProgress = (percent: number) => {
        const clamped = clampProgress(percent);
        updateFileEntry(entry.id, (prev) =>
          prev.status === 'uploading' ? { ...prev, progress: clamped } : prev
        );
      };

      const options: UploadHandlerOptions = {
        onProgress: handleProgress,
        signal: controller.signal,
      };

      try {
        if (onUpload) {
          await onUpload(entry.file, options);
        } else if (uploadUrl) {
          await uploadViaXhr(uploadUrl, fieldName, entry.file, options);
        } else {
          await simulateUpload(options);
        }

        if (!isMountedRef.current || controller.signal.aborted) return;

        const completedEntry: UploadedInvoiceFile = {
          ...entry,
          progress: 100,
          status: 'completed',
          error: undefined,
          uploadedAt: new Date(),
        };

        updateFileEntry(entry.id, () => completedEntry);
        onUploadCompleteRef.current?.(completedEntry);
      } catch (error) {
        if (!isMountedRef.current) return;

        if (controller.signal.aborted || isAbortError(error)) {
          updateFileEntry(entry.id, (prev) => ({
            ...prev,
            status: 'canceled',
            error: undefined,
          }));
        } else {
          const message =
            error instanceof Error ? error.message : 'Failed to upload invoice.';
          updateFileEntry(entry.id, (prev) => ({
            ...prev,
            status: 'error',
            error: message,
          }));
        }
      } finally {
        controllersRef.current.delete(entry.id);
      }
    },
    [fieldName, onUpload, updateFileEntry, uploadUrl]
  );

  const processIncomingFiles = useCallback(
    (incomingList: FileList | File[]) => {
      if (disabled) return;

      const incoming = Array.from(incomingList);
      if (incoming.length === 0) return;

      const selected = multiple ? incoming : incoming.slice(0, 1);
      const errors: string[] = [];
      const acceptedEntries: UploadedInvoiceFile[] = [];

      const availableSlots =
        typeof maxFiles === 'number'
          ? Math.max(0, maxFiles - files.length)
          : Infinity;

      for (const file of selected) {
        if (acceptedEntries.length >= availableSlots) {
          errors.push(`Maximum of ${maxFiles} invoice files allowed.`);
          break;
        }

        const validationError = validateInvoiceFile(file, maxFileSizeBytes);
        if (validationError) {
          errors.push(validationError);
          continue;
        }

        acceptedEntries.push({
          id: createFileId(),
          file,
          name: file.name,
          size: file.size,
          progress: 0,
          status: 'uploading',
        });
      }

      setValidationErrors(errors);

      if (acceptedEntries.length === 0) return;

      setFiles((prev) => [...acceptedEntries, ...prev]);
      acceptedEntries.forEach((entry) => {
        void executeUpload(entry);
      });
    },
    [disabled, executeUpload, files.length, maxFileSizeBytes, maxFiles, multiple]
  );

  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!disabled) {
      event.dataTransfer.dropEffect = 'copy';
    }
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);

    if (disabled) return;
    processIncomingFiles(event.dataTransfer.files);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      processIncomingFiles(event.target.files);
    }
    // Reset value so re-selecting the same file triggers onChange.
    event.target.value = '';
  };

  const openFilePicker = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openFilePicker();
    }
  };

  const handleCancel = useCallback((id: string) => {
    controllersRef.current.get(id)?.abort();
  }, []);

  const handleRetry = useCallback(
    (id: string) => {
      const target = files.find((item) => item.id === id);
      if (!target || target.status === 'uploading') return;

      const restarted: UploadedInvoiceFile = {
        ...target,
        progress: 0,
        status: 'uploading',
        error: undefined,
      };
      updateFileEntry(id, () => restarted);
      void executeUpload(restarted);
    },
    [executeUpload, files, updateFileEntry]
  );

  const handleRemove = useCallback((id: string) => {
    controllersRef.current.get(id)?.abort();
    controllersRef.current.delete(id);
    setFiles((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearCompleted = useCallback(() => {
    setFiles((prev) => prev.filter((item) => item.status !== 'completed'));
  }, []);

  const completedCount = files.filter((f) => f.status === 'completed').length;
  const uploadingCount = files.filter((f) => f.status === 'uploading').length;

  return (
    <section
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        color: '#0f172a',
      }}
    >
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-label="Drop PDF invoices here or press Enter to browse files"
        onClick={openFilePicker}
        onKeyDown={handleKeyDown}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: '10px',
          padding: '32px 24px',
          borderRadius: '12px',
          border: `2px dashed ${isDragging ? '#2563eb' : '#cbd5e1'}`,
          backgroundColor: disabled
            ? '#f8fafc'
            : isDragging
            ? '#eff6ff'
            : '#f8fafc',
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.6 : 1,
          transition: 'border-color 150ms ease, background-color 150ms ease',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple={multiple}
          disabled={disabled}
          onClick={(event) => event.stopPropagation()}
          onChange={handleInputChange}
          style={{ display: 'none' }}
        />

        <UploadCloudIcon active={isDragging} />

        <div>
          <div style={{ fontSize: '15px', fontWeight: 600, color: '#0f172a' }}>
            {isDragging
              ? 'Drop your PDF invoices here'
              : 'Drag and drop PDF invoices here'}
          </div>
          <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
            or{' '}
            <span style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'underline' }}>
              browse files
            </span>{' '}
            (PDF only, up to {formatFileSize(maxFileSizeBytes)} each)
          </div>
        </div>
      </div>

      {validationErrors.length > 0 && (
        <div
          role="alert"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            padding: '10px 14px',
            borderRadius: '8px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            fontSize: '13px',
          }}
        >
          {validationErrors.map((err, idx) => (
            <div key={`${err}-${idx}`}>{err}</div>
          ))}
        </div>
      )}

      {files.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '13px',
              color: '#475569',
            }}
          >
            <span style={{ fontWeight: 600 }}>
              Invoices ({completedCount}/{files.length} uploaded
              {uploadingCount > 0 ? `, ${uploadingCount} in progress` : ''})
            </span>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleClearCompleted}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  fontSize: '12px',
                  fontWeight: 500,
                  color: '#2563eb',
                  cursor: 'pointer',
                }}
              >
                Clear uploaded
              </button>
            )}
          </div>

          <ul
            style={{
              listStyle: 'none',
              margin: 0,
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            {files.map((item) => (
              <InvoiceFileRow
                key={item.id}
                item={item}
                onCancel={handleCancel}
                onRetry={handleRetry}
                onRemove={handleRemove}
              />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default UploadDropzone;
