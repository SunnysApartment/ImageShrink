import { useMutation } from "@tanstack/react-query";
import { Download, X } from "lucide-react";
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
  const totalSavings = completedFiles.reduce((acc, file) => 
    acc + (file.originalSize - (file.compressedSize || 0)), 0
  );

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
      <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <div className="text-sm text-slate-600">
            <span className="font-medium">{files.length} files</span> processed
            <span className="mx-2">•</span>
            <span className="font-medium text-success">{formatFileSize(totalSavings)} saved</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            onClick={() => clearAllMutation.mutate()}
            disabled={clearAllMutation.isPending}
            className="text-slate-600 hover:text-slate-800"
            data-testid="clear-all-button"
          >
            <X className="w-4 h-4 mr-1" />
            Clear All
          </Button>
          <Button
            onClick={() => downloadAllMutation.mutate()}
            disabled={completedFiles.length === 0 || downloadAllMutation.isPending}
            data-testid="download-all-button"
          >
            <Download className="w-4 h-4 mr-2" />
            Download All as ZIP
          </Button>
        </div>
      </div>
    </div>
  );
}
