import { useMutation, useQuery } from "@tanstack/react-query";
import { Download, X, Play, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { UploadedFile } from "@shared/schema";

interface BatchActionsProps {
  files: UploadedFile[];
  onClear: () => void;
}

export default function BatchActions({ files, onClear }: BatchActionsProps) {
  const { toast } = useToast();
  
  const completedFiles = files.filter(f => f.status === "completed");
  const uploadedFiles = files.filter(f => f.status === "uploaded");
  const queuedFiles = files.filter(f => f.status === "queued" || f.status === "processing");
  const totalSavings = completedFiles.reduce((acc, file) => 
    acc + (file.originalSize - (file.compressedSize || 0)), 0
  );

  // Get queue status
  const { data: queueStatus } = useQuery<{
    queueLength: number;
    isProcessing: boolean;
    queuedFiles: number;
    processingFile: string | null;
  }>({
    queryKey: ["/api/queue-status"],
    refetchInterval: 1000, // Update every second during processing
  });

  const clearAllMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", "/api/files");
    },
    onSuccess: () => {
      toast({
        title: "All files cleared",
        description: "All files have been removed",
      });
      onClear();
    }
  });

  const compressAllMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/compress-all", {
        quality: 75,
        preset: "web",
        targetUnit: "KB"
      });
    },
    onSuccess: () => {
      toast({
        title: "Batch compression started",
        description: `${uploadedFiles.length} files added to compression queue`,
      });
      onClear(); // Refresh data
    },
    onError: () => {
      toast({
        title: "Batch compression failed",
        description: "Please try again",
        variant: "destructive"
      });
    }
  });

  const downloadAllMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/download-all");
      if (!response.ok) throw new Error("Download failed");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "compressed_images.zip";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    },
    onSuccess: () => {
      toast({
        title: "Download started",
        description: "Your compressed images are downloading",
      });
    },
    onError: () => {
      toast({
        title: "Download failed",
        description: "Please try again",
        variant: "destructive"
      });
    }
  });

  const formatFileSize = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${(bytes / 1024).toFixed(0)} KB`;
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 mt-8">
      <div className="flex flex-col space-y-4">
        {/* Status Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
          <div className="flex items-center space-x-4 text-sm text-slate-600">
            <span><span className="font-medium">{files.length}</span> files total</span>
            <span className="mx-2">•</span>
            <span><span className="font-medium text-success">{formatFileSize(totalSavings)}</span> saved</span>
            {queuedFiles.length > 0 && (
              <>
                <span className="mx-2">•</span>
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span><span className="font-medium">{queuedFiles.length}</span> in queue</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Queue Status */}
        {queueStatus?.isProcessing && (
          <div className="flex items-center space-x-2 text-sm text-blue-600 bg-blue-50 p-3 rounded-lg">
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
            <span>Processing: {queueStatus.processingFile || "Unknown file"}</span>
            <span className="mx-2">•</span>
            <span>{queueStatus.queuedFiles || 0} files remaining</span>
          </div>
        )}
        
        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {uploadedFiles.length > 0 && (
            <Button
              onClick={() => compressAllMutation.mutate()}
              disabled={compressAllMutation.isPending || queueStatus?.isProcessing}
              className="flex-1 sm:flex-none"
              data-testid="compress-all-button"
            >
              <Play className="w-4 h-4 mr-2" />
              Compress All ({uploadedFiles.length})
            </Button>
          )}
          
          <Button
            onClick={() => downloadAllMutation.mutate()}
            disabled={completedFiles.length === 0 || downloadAllMutation.isPending}
            className="flex-1 sm:flex-none"
            data-testid="download-all-button"
          >
            <Download className="w-4 h-4 mr-2" />
            Download All ZIP ({completedFiles.length})
          </Button>
          
          <Button
            variant="outline"
            onClick={() => clearAllMutation.mutate()}
            disabled={clearAllMutation.isPending}
            className="text-slate-600 hover:text-slate-800"
            data-testid="clear-all-button"
          >
            <X className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        </div>
      </div>
    </div>
  );
}
