Copy `UploadDropzone.tsx` and `UploadDropzone.css` into your React project. The component requires React 18 or later and an upload callback; it does not simulate uploads.

```tsx
import UploadDropzone, { type UploadOptions } from "./UploadDropzone";

function uploadInvoice(file: File, { signal, onProgress }: UploadOptions) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const abort = () => xhr.abort();
    const cleanup = () => signal.removeEventListener("abort", abort);

    xhr.open("POST", "/api/invoices"); // Replace with your endpoint.
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress((event.loaded / event.total) * 100);
    };
    xhr.onload = () => {
      cleanup();
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Upload failed (${xhr.status}). Please try again.`));
    };
    xhr.onerror = () => {
      cleanup();
      reject(new Error("Network error. Please try again."));
    };
    xhr.onabort = () => {
      cleanup();
      reject(new DOMException("Upload canceled", "AbortError"));
    };
    if (signal.aborted) {
      reject(new DOMException("Upload canceled", "AbortError"));
      return;
    }
    signal.addEventListener("abort", abort, { once: true });
    const body = new FormData();
    body.append("file", file);
    xhr.send(body);
  });
}

export default function InvoicePage() {
  return <UploadDropzone uploadFile={uploadInvoice} />;
}
```

Optional props: `maxFileSizeBytes` (default: 20 MiB) and `disabled` (blocks additions and retries; ongoing uploads can still be canceled).

Uploads run concurrently. A file is marked uploaded only when the callback resolves. Removing a completed file clears the local list; it does not delete the file from your backend. Validate file contents and size on the server as well.
