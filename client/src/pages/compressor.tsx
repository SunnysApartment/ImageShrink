import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Combine } from "lucide-react";
import UploadArea from "@/components/upload-area";
import CompressionSettings from "@/components/compression-settings";
import FileItem from "@/components/file-item";
import BatchActions from "@/components/batch-actions";
import StatsCards from "@/components/stats-cards";
import type { UploadedFile, CompressionSettings as CompressionSettingsType } from "@shared/schema";

export default function Compressor() {
  const [settings, setSettings] = useState<CompressionSettingsType>({
    quality: 75,
    preset: "web",
    targetUnit: "KB"
  });

  const { data: filesData, refetch } = useQuery<{ files: UploadedFile[] }>({
    queryKey: ["/api/files"],
    refetchInterval: 2000, // Poll for updates
  });

  const files = filesData?.files || [];
  const completedFiles = files.filter(f => f.status === "completed");
  const totalSavings = completedFiles.reduce((acc, file) => 
    acc + (file.originalSize - (file.compressedSize || 0)), 0
  );
  const averageReduction = completedFiles.length > 0 
    ? Math.round(completedFiles.reduce((acc, file) => acc + (file.compressionRatio || 0), 0) / completedFiles.length)
    : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Combine className="text-white w-4 h-4" />
              </div>
              <h1 className="text-xl font-semibold text-slate-800">JPEG Compressor</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-600 hidden sm:block">Optimize your images with ease</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload Section */}
        <div className="mb-8">
          <UploadArea onUpload={refetch} />
        </div>

        {/* Compression Settings */}
        <CompressionSettings 
          settings={settings} 
          onSettingsChange={setSettings} 
        />

        {/* Files List */}
        <div className="space-y-4" data-testid="files-list">
          {files.map((file) => (
            <FileItem 
              key={file.id} 
              file={file} 
              settings={settings}
              onUpdate={refetch}
            />
          ))}
        </div>

        {/* Batch Actions */}
        {files.length > 0 && (
          <BatchActions 
            files={files}
            onClear={refetch}
          />
        )}

        {/* Stats Cards */}
        {completedFiles.length > 0 && (
          <StatsCards 
            filesProcessed={completedFiles.length}
            averageReduction={averageReduction}
            spaceSaved={totalSavings}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
                <Combine className="text-white w-3 h-3" />
              </div>
              <span className="text-sm text-slate-600">© 2024 JPEG Compressor. Optimize with confidence.</span>
            </div>
            <div className="flex items-center space-x-6 text-sm text-slate-600">
              <a href="#" className="hover:text-slate-800 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-slate-800 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-slate-800 transition-colors">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
