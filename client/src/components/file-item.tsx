import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Download, Trash2, CheckCircle, Loader2, AlertCircle, ArrowDown, ZoomIn, ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { UploadedFile, CompressionSettings } from "@shared/schema";
import ImageComparison from "./image-comparison";

interface FileItemProps {
  file: UploadedFile;
  settings: CompressionSettings;
  onUpdate: () => void;
}

export default function FileItem({ file, settings, onUpdate }: FileItemProps) {
  const [imageError, setImageError] = useState(false);
  const { toast } = useToast();

  const compressMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/compress/${file.id}`, settings);
    },
    onSuccess: () => {
      toast({
        title: "Compression completed",
        description: `${file.name} compressed successfully`,
      });
      onUpdate();
    },
    onError: () => {
      toast({
        title: "Compression failed",
        description: "Please try again",
        variant: "destructive"
      });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/files/${file.id}`);
    },
    onSuccess: () => {
      toast({
        title: "File removed",
        description: `${file.name} has been removed`,
      });
      onUpdate();
    }
  });

  const handleDownload = () => {
    if (file.status === "completed") {
      window.open(`/api/download/${file.id}`, '_blank');
    }
  };

  const formatFileSize = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${(bytes / 1024).toFixed(0)} KB`;
  };

  const getStatusIcon = () => {
    switch (file.status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-success" />;
      case "processing":
        return <Loader2 className="w-5 h-5 text-warning animate-spin" />;
      case "error":
        return <AlertCircle className="w-5 h-5 text-destructive" />;
      default:
        return null;
    }
  };

  const getStatusText = () => {
    switch (file.status) {
      case "completed":
        return "Compression completed";
      case "processing":
        return "Compressing...";
      case "error":
        return file.errorMessage || "Compression failed";
      default:
        return "Ready to compress";
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6" data-testid={`file-item-${file.id}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Original Image Preview */}
        <div className="lg:col-span-3">
          <div className="text-center">
            <h4 className="text-sm font-medium text-slate-700 mb-2">Original</h4>
            {!imageError ? (
              <img
                src={`/api/files/${file.id}/preview`}
                alt={`Original ${file.name}`}
                className="w-full h-32 object-cover rounded-lg border border-slate-200"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-full h-32 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center">
                <span className="text-slate-400 text-sm">Preview unavailable</span>
              </div>
            )}
            <p className="text-xs text-slate-500 mt-1">{formatFileSize(file.originalSize)}</p>
          </div>
        </div>

        {/* Compression Info */}
        <div className="lg:col-span-6">
          <div className="space-y-4">
            {/* File Info */}
            <div>
              <h3 className="font-medium text-slate-800">{file.name}</h3>
              <p className="text-sm text-slate-600">{file.width} × {file.height} • JPEG</p>
            </div>

            {/* Status */}
            <div className="flex items-center space-x-2">
              {getStatusIcon()}
              <span className="text-sm font-medium text-slate-700">{getStatusText()}</span>
            </div>

            {/* Progress Bar */}
            {file.status === "processing" && (
              <Progress value={file.compressionProgress} className="w-full" />
            )}

            {/* Compression Action */}
            {file.status === "uploaded" && (
              <Button
                onClick={() => compressMutation.mutate()}
                disabled={compressMutation.isPending}
                className="w-full sm:w-auto"
                data-testid={`compress-button-${file.id}`}
              >
                {compressMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Compressing...
                  </>
                ) : (
                  "Compress Image"
                )}
              </Button>
            )}

            {/* Size Reduction */}
            {file.status === "completed" && file.compressedSize && (
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-1">
                  <ArrowDown className="w-4 h-4 text-success" />
                  <span className="font-medium text-success">{file.compressionRatio}% smaller</span>
                </div>
                <div className="text-slate-600">
                  {formatFileSize(file.originalSize)} → {formatFileSize(file.compressedSize)}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Compressed Preview */}
        {file.status === "completed" && (
          <div className="lg:col-span-2">
            <div className="text-center">
              <h4 className="text-sm font-medium text-slate-700 mb-2">Compressed</h4>
              {!imageError ? (
                <img
                  src={`/api/files/${file.id}/compressed-preview`}
                  alt={`Compressed ${file.name}`}
                  className="w-full h-32 object-cover rounded-lg border border-slate-200"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-full h-32 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center">
                  <span className="text-slate-400 text-sm">Preview unavailable</span>
                </div>
              )}
              <p className="text-xs text-slate-500 mt-1">
                {file.compressedSize ? formatFileSize(file.compressedSize) : "N/A"}
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="lg:col-span-1 flex flex-col justify-center space-y-3">
          <div className="flex gap-2">
            <Button
              onClick={handleDownload}
              disabled={file.status !== "completed"}
              size="sm"
              className="flex-1"
              data-testid={`download-button-${file.id}`}
            >
              <Download className="w-4 h-4 mr-1" />
              Download
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="flex-1 text-slate-600 hover:text-red-600 hover:border-red-200"
              data-testid={`remove-button-${file.id}`}
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Remove
            </Button>
          </div>
          
          {/* Visual Quality Assessment */}
          {file.status === "completed" && file.compressionRatio && (
            <div className="bg-slate-50 rounded-lg p-3 space-y-2">
              <div className="text-xs font-medium text-slate-700 text-center">
                Quality Assessment
              </div>
              
              {/* Compression Stats */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Size Reduction:</span>
                  <span className="font-medium text-green-600">{file.compressionRatio}%</span>
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Original:</span>
                  <span>{formatFileSize(file.originalSize)}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Compressed:</span>
                  <span>{file.compressedSize ? formatFileSize(file.compressedSize) : "N/A"}</span>
                </div>
              </div>

              {/* Quality Score */}
              <div className="pt-2 border-t border-slate-200">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-600">Quality Score:</span>
                  <div className="flex items-center space-x-1">
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      file.compressionRatio >= 50 
                        ? 'bg-green-100 text-green-700' 
                        : file.compressionRatio >= 30 
                        ? 'bg-yellow-100 text-yellow-700' 
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {file.compressionRatio >= 50 ? 'Excellent' : file.compressionRatio >= 30 ? 'Good' : 'Moderate'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Image Comparison Tool */}
              <div className="pt-2 border-t border-slate-200">
                <ImageComparison 
                  file={file}
                  originalSrc={`/api/files/${file.id}/preview`}
                  compressedSrc={`/api/files/${file.id}/compressed-preview`}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
