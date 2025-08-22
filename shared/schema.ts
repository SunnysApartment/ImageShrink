import { z } from "zod";

export const compressionSettings = z.object({
  quality: z.number().min(10).max(100).default(75),
  preset: z.enum(["web", "print", "email", "custom"]).default("web"),
  targetSize: z.number().optional(),
  targetUnit: z.enum(["KB", "MB"]).default("KB"),
});

export const uploadedFile = z.object({
  id: z.string(),
  name: z.string(),
  originalSize: z.number(),
  compressedSize: z.number().optional(),
  width: z.number(),
  height: z.number(),
  mimeType: z.string(),
  status: z.enum(["uploaded", "queued", "processing", "completed", "error"]).default("uploaded"),
  compressionProgress: z.number().default(0),
  errorMessage: z.string().optional(),
  originalPath: z.string(),
  compressedPath: z.string().optional(),
  compressionRatio: z.number().optional(),
  priority: z.number().default(0),
  queuePosition: z.number().optional(),
});

export type CompressionSettings = z.infer<typeof compressionSettings>;
export type UploadedFile = z.infer<typeof uploadedFile>;

export const createUploadedFileSchema = uploadedFile.omit({ 
  id: true, 
  compressedSize: true, 
  compressionProgress: true, 
  compressedPath: true, 
  compressionRatio: true 
});

export type CreateUploadedFile = z.infer<typeof createUploadedFileSchema>;
