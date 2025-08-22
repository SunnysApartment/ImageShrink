import { useState, useRef, useCallback } from "react";
import { ZoomIn, ZoomOut, RotateCcw, ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UploadedFile } from "@shared/schema";

interface ImageComparisonProps {
  file: UploadedFile;
  originalSrc: string;
  compressedSrc: string;
}

export default function ImageComparison({ file, originalSrc, compressedSrc }: ImageComparisonProps) {
  const [isComparing, setIsComparing] = useState(false);
  const [sliderPosition, setSliderPosition] = useState(50);
  const [zoom, setZoom] = useState(100);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleSliderMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  }, [isDragging]);

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);

  const zoomIn = () => setZoom(prev => Math.min(200, prev + 25));
  const zoomOut = () => setZoom(prev => Math.max(50, prev - 25));
  const resetZoom = () => setZoom(100);

  if (!isComparing) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsComparing(true)}
        className="w-full text-xs py-1 h-8"
        data-testid={`compare-button-${file.id}`}
      >
        <ArrowLeftRight className="w-3 h-3 mr-1" />
        Compare
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-medium">Image Comparison</h3>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={zoomOut}>
              <ZoomOut className="w-4 h-4" />
            </Button>
            <span className="text-sm text-slate-600 min-w-[40px] text-center">{zoom}%</span>
            <Button variant="outline" size="sm" onClick={zoomIn}>
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={resetZoom}>
              <RotateCcw className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsComparing(false)}
            >
              Close
            </Button>
          </div>
        </div>

        <div className="p-4 space-y-4">
        {/* Image Comparison */}
        <div
          ref={containerRef}
          className="relative w-full h-96 bg-slate-100 rounded-lg overflow-hidden cursor-ew-resize"
          onMouseMove={handleSliderMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
        {/* Original Image */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
        >
          <img
            src={originalSrc}
            alt="Original"
            className="w-full h-full object-cover"
            style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top left' }}
            draggable={false}
          />
          <div className="absolute top-2 left-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
            Original
          </div>
        </div>

        {/* Compressed Image */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 0 0 ${sliderPosition}%)` }}
        >
          <img
            src={compressedSrc}
            alt="Compressed"
            className="w-full h-full object-cover"
            style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top left' }}
            draggable={false}
          />
          <div className="absolute top-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
            Compressed
          </div>
        </div>

        {/* Slider */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg z-10"
          style={{ left: `${sliderPosition}%` }}
        >
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-md border-2 border-slate-300"></div>
        </div>
      </div>

        {/* Comparison Stats */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-slate-50 p-3 rounded-lg">
            <div className="font-medium text-slate-700 mb-1">Original</div>
            <div className="text-slate-600">
              {Math.round(file.originalSize / 1024)} KB
            </div>
            <div className="text-slate-600">
              {file.width} × {file.height}
            </div>
          </div>
          <div className="bg-slate-50 p-3 rounded-lg">
            <div className="font-medium text-slate-700 mb-1">Compressed</div>
            <div className="text-slate-600">
              {file.compressedSize ? Math.round(file.compressedSize / 1024) : 0} KB
            </div>
            <div className="text-green-600 font-medium">
              -{file.compressionRatio}% smaller
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}