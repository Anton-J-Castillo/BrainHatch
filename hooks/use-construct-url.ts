import { constructS3Url } from "@/lib/utils";

export function useConstructUrl(key: string): string {
  return constructS3Url(key);
}
