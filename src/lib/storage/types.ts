export type StorageDomain = "complaints" | "inspections" | "assets";

export interface StorageUploadRequest {
  institutionId: string;
  domain: StorageDomain;
  entityId: string;
  mimeType: string;
  fileSizeBytes: number;
}

export interface StorageSignedUrlResult {
  url: string;
  key: string;
  expiresInSeconds: number;
}

export interface StorageProvider {
  readonly isEnabled: boolean;
  createPresignedUploadUrl(
    req: StorageUploadRequest
  ): Promise<StorageSignedUrlResult>;
  createPresignedReadUrl(
    institutionId: string,
    key: string
  ): Promise<StorageSignedUrlResult>;
  deleteObject(institutionId: string, key: string): Promise<void>;
}

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

/**
 * Generates a tenant-prefixed, UUID-based object key without user-supplied filenames.
 */
export function buildTenantStorageKey(req: StorageUploadRequest): string {
  const ext = MIME_TO_EXT[req.mimeType];
  if (!ext) {
    throw new Error(`Unsupported storage MIME type: ${req.mimeType}`);
  }
  return `${req.institutionId}/${req.domain}/${req.entityId}/${crypto.randomUUID()}.${ext}`;
}
