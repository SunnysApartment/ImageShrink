import { ImageIcon, ArrowDown, HardDrive } from "lucide-react";

interface StatsCardsProps {
  filesProcessed: number;
  averageReduction: number;
  spaceSaved: number;
}

export default function StatsCards({ filesProcessed, averageReduction, spaceSaved }: StatsCardsProps) {
  const formatFileSize = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${(bytes / 1024).toFixed(0)} KB`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8" data-testid="stats-cards">
      <div className="bg-white rounded-xl border border-slate-200 p-6 text-center">
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <ImageIcon className="w-6 h-6 text-primary" />
        </div>
        <h3 className="text-2xl font-bold text-slate-800">{filesProcessed}</h3>
        <p className="text-sm text-slate-600">Files Processed</p>
      </div>
      
      <div className="bg-white rounded-xl border border-slate-200 p-6 text-center">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <ArrowDown className="w-6 h-6 text-success" />
        </div>
        <h3 className="text-2xl font-bold text-slate-800">{averageReduction}%</h3>
        <p className="text-sm text-slate-600">Average Reduction</p>
      </div>
      
      <div className="bg-white rounded-xl border border-slate-200 p-6 text-center">
        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <HardDrive className="w-6 h-6 text-purple-600" />
        </div>
        <h3 className="text-2xl font-bold text-slate-800">{formatFileSize(spaceSaved)}</h3>
        <p className="text-sm text-slate-600">Space Saved</p>
      </div>
    </div>
  );
}
