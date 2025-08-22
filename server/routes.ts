import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { createUploadedFileSchema, compressionSettings } from "@shared/schema";
import multer from "multer";
import sharp from "sharp";
import path from "path";
import fs from "fs/promises";
import JSZip from "jszip";

const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg') {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Upload files
  app.post("/api/upload", upload.array('files'), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const uploadedFiles = [];
      
      for (const file of files) {
        try {
          // Get image metadata
          const metadata = await sharp(file.path).metadata();
          
          const createFileData = {
            name: file.originalname,
            originalSize: file.size,
            width: metadata.width || 0,
            height: metadata.height || 0,
            mimeType: file.mimetype,
            status: "uploaded" as const,
            originalPath: file.path,
          };

          const validatedData = createUploadedFileSchema.parse(createFileData);
          const uploadedFile = await storage.createFile(validatedData);
          uploadedFiles.push(uploadedFile);
        } catch (error) {
          console.error("Error processing file:", error);
          // Clean up file if processing failed
          await fs.unlink(file.path).catch(() => {});
        }
      }

      res.json({ files: uploadedFiles });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ message: "Upload failed" });
    }
  });

  // Compress a file
  app.post("/api/compress/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const settings = compressionSettings.parse(req.body);
      
      const file = await storage.getFile(id);
      if (!file) {
        return res.status(404).json({ message: "File not found" });
      }

      // Update status to processing
      await storage.updateFile(id, { status: "processing", compressionProgress: 0 });

      // Determine quality based on preset
      let quality = settings.quality;
      switch (settings.preset) {
        case "web":
          quality = 75;
          break;
        case "print":
          quality = 90;
          break;
        case "email":
          quality = 60;
          break;
      }

      const compressedPath = `uploads/compressed_${Date.now()}_${file.name}`;
      
      // Update progress
      await storage.updateFile(id, { compressionProgress: 25 });

      // Enhanced JPEG compression with web optimization
      let sharpInstance = sharp(file.originalPath);
      
      // Apply web optimizations
      if (settings.preset === "web") {
        sharpInstance = sharpInstance
          .jpeg({ 
            quality,
            progressive: true, // Progressive JPEG for web
            mozjpeg: true,     // Use mozjpeg encoder for better compression
            trellisQuantisation: true,
            overshootDeringing: true,
            optimiseScans: true
          });
      } else if (settings.preset === "print") {
        sharpInstance = sharpInstance
          .jpeg({ 
            quality,
            progressive: false,
            mozjpeg: true,
            chromaSubsampling: '4:4:4' // Better color accuracy for print
          });
      } else if (settings.preset === "email") {
        sharpInstance = sharpInstance
          .resize({ width: 1200, withoutEnlargement: true }) // Resize for email
          .jpeg({ 
            quality,
            progressive: true,
            mozjpeg: true,
            trellisQuantisation: true,
            optimiseScans: true
          });
      } else {
        // Custom settings
        sharpInstance = sharpInstance
          .jpeg({ 
            quality,
            progressive: settings.targetSize ? true : false,
            mozjpeg: true
          });
      }

      await sharpInstance.toFile(compressedPath);

      // Update progress
      await storage.updateFile(id, { compressionProgress: 75 });

      // Get compressed file size
      const stats = await fs.stat(compressedPath);
      const compressedSize = stats.size;
      const compressionRatio = Math.round((1 - compressedSize / file.originalSize) * 100);

      // Update file with compression results
      const updatedFile = await storage.updateFile(id, {
        status: "completed",
        compressionProgress: 100,
        compressedSize,
        compressedPath,
        compressionRatio
      });

      res.json({ file: updatedFile });
    } catch (error) {
      console.error("Compression error:", error);
      await storage.updateFile(req.params.id, { 
        status: "error", 
        errorMessage: "Compression failed" 
      });
      res.status(500).json({ message: "Compression failed" });
    }
  });

  // Download compressed file
  app.get("/api/download/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const file = await storage.getFile(id);
      
      if (!file || !file.compressedPath) {
        return res.status(404).json({ message: "Compressed file not found" });
      }

      res.download(file.compressedPath, `compressed_${file.name}`);
    } catch (error) {
      console.error("Download error:", error);
      res.status(500).json({ message: "Download failed" });
    }
  });

  // Download all files as ZIP
  app.get("/api/download-all", async (req, res) => {
    try {
      const files = await storage.getAllFiles();
      const compressedFiles = files.filter(f => f.status === "completed" && f.compressedPath);
      
      if (compressedFiles.length === 0) {
        return res.status(404).json({ message: "No compressed files available" });
      }

      const zip = new JSZip();
      
      for (const file of compressedFiles) {
        if (file.compressedPath) {
          const fileData = await fs.readFile(file.compressedPath);
          zip.file(`compressed_${file.name}`, fileData);
        }
      }

      const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });
      
      res.set({
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="compressed_images.zip"'
      });
      
      res.send(zipBuffer);
    } catch (error) {
      console.error("Batch download error:", error);
      res.status(500).json({ message: "Batch download failed" });
    }
  });

  // Get all files
  app.get("/api/files", async (req, res) => {
    try {
      const files = await storage.getAllFiles();
      res.json({ files });
    } catch (error) {
      console.error("Get files error:", error);
      res.status(500).json({ message: "Failed to get files" });
    }
  });

  // Get file preview
  app.get("/api/files/:id/preview", async (req, res) => {
    try {
      const { id } = req.params;
      const file = await storage.getFile(id);
      
      if (!file || !file.originalPath) {
        return res.status(404).json({ message: "File not found" });
      }

      res.sendFile(path.resolve(file.originalPath));
    } catch (error) {
      console.error("Preview error:", error);
      res.status(500).json({ message: "Preview failed" });
    }
  });

  // Get compressed file preview
  app.get("/api/files/:id/compressed-preview", async (req, res) => {
    try {
      const { id } = req.params;
      const file = await storage.getFile(id);
      
      if (!file || !file.compressedPath || file.status !== "completed") {
        return res.status(404).json({ message: "Compressed file not found" });
      }

      res.sendFile(path.resolve(file.compressedPath));
    } catch (error) {
      console.error("Compressed preview error:", error);
      res.status(500).json({ message: "Compressed preview failed" });
    }
  });

  // Delete file
  app.delete("/api/files/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const file = await storage.getFile(id);
      
      if (file) {
        // Clean up files from disk
        await fs.unlink(file.originalPath).catch(() => {});
        if (file.compressedPath) {
          await fs.unlink(file.compressedPath).catch(() => {});
        }
      }
      
      const deleted = await storage.deleteFile(id);
      if (!deleted) {
        return res.status(404).json({ message: "File not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Delete error:", error);
      res.status(500).json({ message: "Delete failed" });
    }
  });

  // Clear all files
  app.delete("/api/files", async (req, res) => {
    try {
      const files = await storage.getAllFiles();
      
      // Clean up all files from disk
      for (const file of files) {
        await fs.unlink(file.originalPath).catch(() => {});
        if (file.compressedPath) {
          await fs.unlink(file.compressedPath).catch(() => {});
        }
      }
      
      await storage.clearAllFiles();
      res.json({ success: true });
    } catch (error) {
      console.error("Clear all error:", error);
      res.status(500).json({ message: "Clear all failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
