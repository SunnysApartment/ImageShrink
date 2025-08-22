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
  private compressionQueue: string[] = [];
  private isProcessing = false;

  constructor() {
    this.files = new Map();
  }

  async addToQueue(fileId: string): Promise<void> {
    this.compressionQueue.push(fileId);
    await this.updateFile(fileId, { 
      status: "queued",
      queuePosition: this.compressionQueue.length 
    });
  }

  async getNextInQueue(): Promise<string | undefined> {
    return this.compressionQueue.shift();
  }

  async removeFromQueue(fileId: string): Promise<void> {
    const index = this.compressionQueue.indexOf(fileId);
    if (index > -1) {
      this.compressionQueue.splice(index, 1);
      // Update queue positions for remaining files
      for (let i = 0; i < this.compressionQueue.length; i++) {
        await this.updateFile(this.compressionQueue[i], { queuePosition: i + 1 });
      }
    }
  }

  getQueueStatus(): { queueLength: number; isProcessing: boolean } {
    return {
      queueLength: this.compressionQueue.length,
      isProcessing: this.isProcessing
    };
  }

  setProcessingStatus(status: boolean): void {
    this.isProcessing = status;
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
