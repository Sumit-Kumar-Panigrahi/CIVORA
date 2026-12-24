import { StorageDisabledError } from "@/lib/errors";
import type {
  StorageProvider,
  StorageSignedUrlResult,
  StorageUploadRequest,
} from "@/lib/storage/types";

/**
 * Default Phase 3 storage adapter while external object storage is deferred.
 * Ensures workflows remain functional without attachments or storage credentials.
 */
export class DisabledStorageProvider implements StorageProvider {
  public readonly isEnabled = false;

  public async createPresignedUploadUrl(
    _req: StorageUploadRequest
  ): Promise<StorageSignedUrlResult> {
    void _req;
    throw new StorageDisabledError(
      "File uploads are currently disabled. Submissions are supported without attachments."
    );
  }

  public async createPresignedReadUrl(
    _institutionId: string,
    _key: string
  ): Promise<StorageSignedUrlResult> {
    void _institutionId;
    void _key;
    throw new StorageDisabledError(
      "File downloads are currently disabled in this environment."
    );
  }

  public async deleteObject(
    _institutionId: string,
    _key: string
  ): Promise<void> {
    void _institutionId;
    void _key;
    throw new StorageDisabledError(
      "File deletion is currently disabled in this environment."
    );
  }
}
