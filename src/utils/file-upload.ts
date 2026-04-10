/**
 * ============================================================
 *  FILE UPLOAD UTILITIES
 * ============================================================
 *  Validates file types, sizes, and handles upload preparation
 *  for the ERP document management system.
 * ============================================================
 */

// ─────────────────────────────────────────────
//  ALLOWED FILE CONFIGURATIONS
// ─────────────────────────────────────────────

export const ALLOWED_MIME_TYPES = {
  // Documents
  "application/pdf": { label: "PDF", maxSize: 5 * 1024 * 1024, extensions: [".pdf"] },
  "application/msword": { label: "Word", maxSize: 5 * 1024 * 1024, extensions: [".doc"] },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": { label: "Word", maxSize: 5 * 1024 * 1024, extensions: [".docx"] },

  // Images (ID cards, photos, signatures)
  "image/jpeg": { label: "JPEG", maxSize: 2 * 1024 * 1024, extensions: [".jpg", ".jpeg"] },
  "image/png": { label: "PNG", maxSize: 2 * 1024 * 1024, extensions: [".png"] },
  "image/webp": { label: "WebP", maxSize: 2 * 1024 * 1024, extensions: [".webp"] },

  // Spreadsheets (for bulk data import)
  "text/csv": { label: "CSV", maxSize: 10 * 1024 * 1024, extensions: [".csv"] },
  "application/vnd.ms-excel": { label: "Excel", maxSize: 10 * 1024 * 1024, extensions: [".xls"] },
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": { label: "Excel", maxSize: 10 * 1024 * 1024, extensions: [".xlsx"] },
} as const;

export type FileType = keyof typeof ALLOWED_MIME_TYPES;

// ─────────────────────────────────────────────
//  DOCUMENT TYPE CATEGORIES
// ─────────────────────────────────────────────

export const DOCUMENT_CATEGORIES = {
  IDENTITY: {
    label: "Identity Proof",
    labelKey: "identity",
    acceptedTypes: ["application/pdf", "image/jpeg", "image/png", "image/webp"] as FileType[],
    required: true,
    description: "Aadhaar Card, Passport, or Voter ID",
  },
  PHOTO: {
    label: "Passport Photo",
    labelKey: "photo",
    acceptedTypes: ["image/jpeg", "image/png", "image/webp"] as FileType[],
    required: true,
    description: "Recent passport-size photograph (JPG/PNG)",
  },
  SIGNATURE: {
    label: "Signature",
    labelKey: "signature",
    acceptedTypes: ["image/jpeg", "image/png"] as FileType[],
    required: true,
    description: "Scanned signature image",
  },
  MARKSHEET_10: {
    label: "10th Marks Sheet",
    labelKey: "marksheet_10",
    acceptedTypes: ["application/pdf", "image/jpeg", "image/png"] as FileType[],
    required: true,
    description: "Class 10th board examination marks sheet",
  },
  MARKSHEET_12: {
    label: "12th Marks Sheet",
    labelKey: "marksheet_12",
    acceptedTypes: ["application/pdf", "image/jpeg", "image/png"] as FileType[],
    required: true,
    description: "Class 12th board examination marks sheet",
  },
  TRANSFER_CERTIFICATE: {
    label: "Transfer Certificate",
    labelKey: "tc",
    acceptedTypes: ["application/pdf", "image/jpeg", "image/png"] as FileType[],
    required: true,
    description: "School/College Transfer Certificate",
  },
  MIGRATION_CERTIFICATE: {
    label: "Migration Certificate",
    labelKey: "migration",
    acceptedTypes: ["application/pdf", "image/jpeg", "image/png"] as FileType[],
    required: false,
    description: "University Migration Certificate",
  },
  CASTE_CERTIFICATE: {
    label: "Caste Certificate",
    labelKey: "caste",
    acceptedTypes: ["application/pdf", "image/jpeg", "image/png"] as FileType[],
    required: false,
    description: "SC/ST/OBC Certificate (if applicable)",
  },
  INCOME_CERTIFICATE: {
    label: "Income Certificate",
    labelKey: "income",
    acceptedTypes: ["application/pdf", "image/jpeg", "image/png"] as FileType[],
    required: false,
    description: "Income certificate for fee concessions",
  },
  RECEIPT: {
    label: "Fee Receipt",
    labelKey: "receipt",
    acceptedTypes: ["application/pdf", "image/jpeg", "image/png"] as FileType[],
    required: true,
    description: "Proof of fee payment",
  },
} as const;

export type DocumentCategoryKey = keyof typeof DOCUMENT_CATEGORIES;

// ─────────────────────────────────────────────
//  VALIDATION FUNCTIONS
// ─────────────────────────────────────────────

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  fileDetails?: {
    name: string;
    type: string;
    size: string;
  };
}

/**
 * Validate a file before upload
 */
export function validateFile(
  file: File,
  allowedTypes?: FileType[]
): FileValidationResult {
  const { name, type, size } = file;

  // Check if mime type is supported
  if (!ALLOWED_MIME_TYPES[type as FileType]) {
    return {
      valid: false,
      error: `File type "${type}" is not supported.`,
      fileDetails: { name, type, size: formatFileSize(size) },
    };
  }

  // Check against allowed types (if provided)
  if (allowedTypes && allowedTypes.length > 0 && !allowedTypes.includes(type as FileType)) {
    return {
      valid: false,
      error: `File type "${ALLOWED_MIME_TYPES[type as FileType]?.label || type}" is not allowed for this document.`,
      fileDetails: { name, type, size: formatFileSize(size) },
    };
  }

  // Check file size
  const config = ALLOWED_MIME_TYPES[type as FileType]!;
  if (size > config.maxSize) {
    return {
      valid: false,
      error: `File size (${formatFileSize(size)}) exceeds the maximum limit of ${formatFileSize(config.maxSize)}.`,
      fileDetails: { name, type, size: formatFileSize(size) },
    };
  }

  return {
    valid: true,
    fileDetails: {
      name,
      type: config.label,
      size: formatFileSize(size),
    },
  };
}

/**
 * Validate multiple files at once
 */
export function validateFiles(
  files: FileList | File[],
  allowedTypes?: FileType[]
): { results: FileValidationResult[]; allValid: boolean; errors: string[] } {
  const results: FileValidationResult[] = [];
  const errors: string[] = [];
  const fileArray = Array.from(files);

  for (const file of fileArray) {
    const result = validateFile(file, allowedTypes);
    results.push(result);
    if (!result.valid && result.error) {
      errors.push(`${file.name}: ${result.error}`);
    }
  }

  return {
    results,
    allValid: errors.length === 0,
    errors,
  };
}

// ─────────────────────────────────────────────
//  IMAGE PROCESSING
// ─────────────────────────────────────────────

/**
 * Compress and resize an image (for student photos, signatures)
 * @param file - The image file to compress
 * @param maxWidth - Maximum width (default 800px)
 * @param quality - JPEG quality 0-1 (default 0.8)
 * @returns Base64 data URL of the compressed image
 */
export async function compressImage(
  file: File,
  options?: {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
    mimeType?: "image/jpeg" | "image/png" | "image/webp";
  }
): Promise<{ dataUrl: string; size: number; width: number; height: number }> {
  const {
    maxWidth = 800,
    maxHeight = 800,
    quality = 0.8,
    mimeType = "image/jpeg",
  } = options || {};

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // Calculate new dimensions maintaining aspect ratio
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.floor(width * ratio);
          height = Math.floor(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not get canvas context"));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL(mimeType, quality);

        // Calculate approximate size of base64 data
        const size = Math.round((dataUrl.length * 3) / 4);

        resolve({ dataUrl, size, width, height });
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

/**
 * Convert data URL back to a File object
 */
export function dataUrlToFile(dataUrl: string, fileName: string): File {
  const [header, data] = dataUrl.split(",");
  const matches = header.match(/:(.*?);/);
  const mimeType = matches ? matches[1] : "application/octet-stream";
  const byteString = atob(data);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);

  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }

  return new File([ab], fileName, { type: mimeType });
}

// ─────────────────────────────────────────────
//  HELPER FUNCTIONS
// ─────────────────────────────────────────────

/**
 * Format file size to human-readable string
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/**
 * Get file extension from filename
 */
export function getFileExtension(filename: string): string {
  return filename.slice((filename.lastIndexOf(".") - 1 >>> 0) + 2).toLowerCase();
}

/**
 * Generate a unique filename with timestamp
 */
export function generateUniqueFilename(originalName: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  const ext = getFileExtension(originalName);
  const baseName = originalName.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_\-]/g, "_");
  return `${baseName}_${timestamp}_${random}.${ext}`;
}

/**
 * Generate a storage path for document uploads
 * e.g., uploads/students/12345/identity_1697612345.pdf
 */
export function generateUploadPath(
  category: DocumentCategoryKey,
  originalName: string
): string {
  const uniqueName = generateUniqueFilename(originalName);
  return `uploads/documents/${category.toLowerCase()}/${uniqueName}`;
}
