import { type UploadedFile, type CreateUploadedFile, type CompressionSettings } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createFile(file: CreateUploadedFile): Promise<UploadedFile>;
  getFile(id: string): Promise<UploadedFile | undefined>;
  getAllFiles(): Promise<UploadedFile[]>;
  updateFile(id: string, updates: Partial<UploadedFile>): Promise<UploadedFile | undefined>;
  deleteFile(id: string): Promise<boolean>;
  clearAllFiles(): Promise<void>;
}

export class MemStorage implements IStorage {
  private files: Map<string, UploadedFile>;

  constructor() {
    this.files = new Map();
  }

  async createFile(createFile: CreateUploadedFile): Promise<UploadedFile> {
    const id = randomUUID();
    const file: UploadedFile = {
      ...createFile,
      id,
      compressedSize: undefined,
      compressionProgress: 0,
      compressedPath: undefined,
      compressionRatio: undefined,
    };
    this.files.set(id, file);
    return file;
  }

  async getFile(id: string): Promise<UploadedFile | undefined> {
    return this.files.get(id);
  }

  async getAllFiles(): Promise<UploadedFile[]> {
    return Array.from(this.files.values());
  }

  async updateFile(id: string, updates: Partial<UploadedFile>): Promise<UploadedFile | undefined> {
    const file = this.files.get(id);
    if (!file) return undefined;
    
    const updatedFile = { ...file, ...updates };
    this.files.set(id, updatedFile);
    return updatedFile;
  }

  async deleteFile(id: string): Promise<boolean> {
    return this.files.delete(id);
  }

  async clearAllFiles(): Promise<void> {
    this.files.clear();
  }
}

export const storage = new MemStorage();
