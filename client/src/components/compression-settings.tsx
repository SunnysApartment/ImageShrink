import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import type { CompressionSettings } from "@shared/schema";

interface CompressionSettingsProps {
  settings: CompressionSettings;
  onSettingsChange: (settings: CompressionSettings) => void;
}

export default function CompressionSettings({ settings, onSettingsChange }: CompressionSettingsProps) {
  const updateSettings = (updates: Partial<CompressionSettings>) => {
    onSettingsChange({ ...settings, ...updates });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 mb-8">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">Compression Settings</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Quality Slider */}
        <div>
          <Label className="block text-sm font-medium text-slate-700 mb-2">Quality Level</Label>
          <div className="space-y-3">
            <Slider
              value={[settings.quality]}
              onValueChange={([value]) => updateSettings({ quality: value })}
              min={10}
              max={100}
              step={1}
              className="w-full"
              data-testid="quality-slider"
            />
            <div className="flex justify-between text-xs text-slate-500">
              <span>Low (10%)</span>
              <span className="font-medium text-primary">{settings.quality}%</span>
              <span>High (100%)</span>
            </div>
          </div>
        </div>

        {/* Compression Preset */}
        <div>
          <Label className="block text-sm font-medium text-slate-700 mb-2">Preset</Label>
          <Select 
            value={settings.preset} 
            onValueChange={(value: "web" | "print" | "email" | "custom") => 
              updateSettings({ preset: value })
            }
          >
            <SelectTrigger data-testid="preset-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="web">Web Optimized</SelectItem>
              <SelectItem value="print">Print Quality</SelectItem>
              <SelectItem value="email">Email Friendly</SelectItem>
              <SelectItem value="custom">Custom</SelectItem>
            </SelectContent>
          </Select>
          <div className="text-xs text-slate-500 mt-1">
            {settings.preset === "web" && "Optimized for web with progressive loading"}
            {settings.preset === "print" && "High quality for printing"}
            {settings.preset === "email" && "Compressed and resized for email"}
            {settings.preset === "custom" && "Use custom quality setting"}
          </div>
        </div>

        {/* Target Size */}
        <div>
          <Label className="block text-sm font-medium text-slate-700 mb-2">Target Size</Label>
          <div className="flex space-x-2">
            <Input
              type="number"
              placeholder="500"
              value={settings.targetSize || ""}
              onChange={(e) => updateSettings({ 
                targetSize: e.target.value ? parseInt(e.target.value) : undefined 
              })}
              className="flex-1"
              data-testid="target-size-input"
            />
            <Select 
              value={settings.targetUnit} 
              onValueChange={(value: "KB" | "MB") => updateSettings({ targetUnit: value })}
            >
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="KB">KB</SelectItem>
                <SelectItem value="MB">MB</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
