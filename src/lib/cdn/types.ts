/** Stored media kind for uploads and deletes. */
export type CdnResourceType = "image" | "video" | "raw";

/** Result of storing a file on the media host. */
export type CdnUploadResult = {
  url: string;
  cdnKey: string;
  mime: string;
  sizeBytes: number;
  resourceType: CdnResourceType;
  /** Present when a video encoder/report supplies duration */
  durationSeconds?: number;
  width?: number;
  height?: number;
};
