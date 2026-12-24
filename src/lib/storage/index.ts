import { DisabledStorageProvider } from "@/lib/storage/disabled-provider";
import type { StorageProvider } from "@/lib/storage/types";

let cachedProvider: StorageProvider | null = null;

export function getStorageProvider(): StorageProvider {
  if (!cachedProvider) {
    cachedProvider = new DisabledStorageProvider();
  }
  return cachedProvider;
}

export * from "@/lib/storage/types";
