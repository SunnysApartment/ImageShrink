import { useState, useCallback } from "react";
import { CloudUpload, Image, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface UploadAreaProps {
  onUpload: () => void;
}

export default function UploadArea({ onUpload }: UploadAreaProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState<File[]>([]);
  const { toast } = useToast();

  const handleFiles = useCallback(async (files: FileList) => {
    const validFiles = Array.from(files).filter(file => 
      file.type === "image/jpeg" || file.type === "image/jpg"
    );

    if (validFiles.length === 0) {
      toast({
        title: "Invalid files",
        description: "Please upload only JPEG files",
        variant: "destructive"
      });
      return;
    }

    if (validFiles.some(file => file.size > 50 * 1024 * 1024)) {
      toast({
        title: "File too large",
        description: "Please upload files smaller than 50MB",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadingFiles(validFiles);

    try {
      const formData = new FormData();
      validFiles.forEach(file => {
        formData.append('files', file);
      });

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 100);

      await apiRequest("POST", "/api/upload", formData);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      toast({
        title: "Upload successful",
        description: `${validFiles.length} file${validFiles.length > 1 ? 's' : ''} uploaded successfully`,
      });
      
      onUpload();
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Please try again",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      setUploadingFiles([]);
    }
  }, [toast, onUpload]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  }, [handleFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  }, [handleFiles]);

  if (isUploading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-700">
            Uploading {uploadingFiles.length} file{uploadingFiles.length !== 1 ? 's' : ''}...
          </span>
          <span className="text-sm text-slate-500">{uploadProgress}%</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300" 
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-white rounded-xl border-2 border-dashed p-8 text-center transition-all duration-200 cursor-pointer ${
        isDragOver 
          ? "border-primary bg-blue-50" 
          : "border-slate-300 hover:border-primary hover:bg-blue-50"
      }`}
      onDrop={handleDrop}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onClick={() => document.getElementById("fileInput")?.click()}
      data-testid="upload-area"
    >
      <div className="mx-auto w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
        <CloudUpload className="w-8 h-8 text-slate-500" />
      </div>
      <h3 className="text-lg font-medium text-slate-800 mb-2">Drop JPEG images here</h3>
      <p className="text-slate-600 mb-4">or click to browse your files</p>
      <div className="flex items-center justify-center space-x-2 text-sm text-slate-500">
        <Image className="w-4 h-4" />
        <span>Supports: .jpg, .jpeg</span>
        <span className="mx-2">•</span>
        <span>Max size: 50MB each</span>
      </div>
      <input
        type="file"
        multiple
        accept=".jpg,.jpeg"
        className="hidden"
        id="fileInput"
        onChange={handleFileInput}
        data-testid="file-input"
      />
    </div>
  );
}
