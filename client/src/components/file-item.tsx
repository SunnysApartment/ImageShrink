import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Download, Trash2, CheckCircle, Loader2, AlertCircle, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { UploadedFile, CompressionSettings } from "@shared/schema";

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
              <img
                src={`/api/files/${file.id}/compressed-preview`}
                alt={`Compressed ${file.name}`}
                className="w-full h-32 object-cover rounded-lg border border-slate-200"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  target.nextElementSibling!.classList.remove('hidden');
                }}
              />
              <div className="w-full h-32 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center hidden">
                <span className="text-slate-400 text-sm">Preview unavailable</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {file.compressedSize ? formatFileSize(file.compressedSize) : "N/A"}
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="lg:col-span-1 flex flex-col space-y-2 justify-center">
          <Button
            onClick={handleDownload}
            disabled={file.status !== "completed"}
            size="sm"
            className="w-full"
            data-testid={`download-button-${file.id}`}
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => deleteMutation.mutate()}
            disabled={deleteMutation.isPending}
            className="w-full text-slate-600 hover:text-red-600 hover:border-red-200"
            data-testid={`remove-button-${file.id}`}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Remove
          </Button>
        </div>
      </div>
    </div>
  );
}
