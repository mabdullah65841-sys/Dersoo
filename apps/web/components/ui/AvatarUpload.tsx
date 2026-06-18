'use client';

import { useState, useRef, DragEvent, ChangeEvent, useEffect } from 'react';
import { Upload, Trash2, ShieldAlert, CheckCircle2, RotateCw, X, ZoomIn } from 'lucide-react';
import { useAuthStore } from '../../store/auth';

interface AvatarUploadProps {
  onUploadSuccess: (url: string) => void;
  onRemove: () => void;
  initialValue?: string;
  label?: string;
}

export default function AvatarUpload({
  onUploadSuccess,
  onRemove,
  initialValue = '',
  label = 'Profile picture avatar',
}: AvatarUploadProps) {
  const { accessToken } = useAuthStore();
  const [dragActive, setDragActive] = useState(false);
  const [sourceImg, setSourceImg] = useState<string | null>(null);
  const [croppedImg, setCroppedImg] = useState<string>(initialValue);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const validateImage = (file: File): boolean => {
    setError(null);
    setSuccess(false);

    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Format not supported. Use PNG, JPG, JPEG, or WEBP.');
      return false;
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setError('File size exceeds 5MB limit.');
      return false;
    }

    return true;
  };

  const handleFile = (file: File) => {
    if (validateImage(file)) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setSourceImg(e.target.result as string);
          setZoom(1);
          setOffsetX(0);
          setOffsetY(0);
          setIsModalOpen(true);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  // Perform standard HTML5 crop on canvas and return blob
  const generateCrop = () => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Output dimension is 200x200 for clean high-res avatar
    canvas.width = 250;
    canvas.height = 250;
    ctx.clearRect(0, 0, 250, 250);

    // Draw circular path clip for visual avatar representation
    ctx.beginPath();
    ctx.arc(125, 125, 125, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.clip();

    // Determine sizes
    const imgWidth = img.naturalWidth;
    const imgHeight = img.naturalHeight;
    const minSide = Math.min(imgWidth, imgHeight);

    // Calculate crop parameters
    const size = minSide / zoom;
    const sx = (imgWidth - size) / 2 + offsetX;
    const sy = (imgHeight - size) / 2 + offsetY;

    ctx.drawImage(
      img,
      sx,
      sy,
      size,
      size,
      0,
      0,
      250,
      250
    );

    const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.95);
    setCroppedImg(croppedDataUrl);
    setIsModalOpen(false);

    // Trigger upload automatically
    uploadCroppedImage(croppedDataUrl);
  };

  const uploadCroppedImage = async (dataUrl: string) => {
    if (!accessToken) return;
    setUploading(true);
    setError(null);
    setProgress(0);

    try {
      // Convert dataUrl to blob
      const resBlob = await fetch(dataUrl);
      const blob = await resBlob.blob();
      const fileObj = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });

      const formData = new FormData();
      formData.append('file', fileObj);

      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          setProgress(percent);
        }
      });

      xhr.addEventListener('load', () => {
        setUploading(false);
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const serverRes = JSON.parse(xhr.responseText);
            if (serverRes.success || serverRes.url) {
              setSuccess(true);
              const remoteUrl = serverRes.url || serverRes.data.url;
              setCroppedImg(remoteUrl);
              onUploadSuccess(remoteUrl);
            } else {
              setError(serverRes.message || 'Avatar upload failed');
            }
          } catch {
            setError('Parse error uploading avatar');
          }
        } else {
          setError(`Error uploading avatar: ${xhr.statusText || xhr.status}`);
        }
      });

      xhr.addEventListener('error', () => {
        setUploading(false);
        setError('Network communication failed during avatar upload.');
      });

      xhr.open('POST', `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/media/upload/avatar`);
      xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
      xhr.send(formData);

    } catch (e: any) {
      setUploading(false);
      setError(e.message || 'Cropped image generation failed.');
    }
  };

  const handleRemove = () => {
    setSourceImg(null);
    setCroppedImg('');
    setProgress(0);
    setError(null);
    setSuccess(false);
    onRemove();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <label className="text-xs font-semibold text-slate-700 block">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-slate-50/50 border border-slate-200/60 rounded-2xl">
        {/* Polished Avatar Preview */}
        <div className="relative group w-20 h-20 rounded-full border-2 border-white shadow-sm overflow-hidden bg-slate-100 flex items-center justify-center shrink-0 transition-all hover:ring-2 hover:ring-indigo-500/25">
          {croppedImg ? (
            <img src={croppedImg} alt="Avatar profile preview" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-indigo-50 flex flex-col items-center justify-center text-indigo-400">
              <Upload className="w-5 h-5 stroke-[1.5]" />
              <span className="text-[9px] font-bold mt-0.5 uppercase tracking-wider text-slate-400">Empty</span>
            </div>
          )}
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <Upload className="w-4 h-4 text-white" />
          </div>
        </div>

        {/* Action Controls & Drag Drop Area */}
        <div className="flex-1 space-y-3.5 w-full">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold uppercase tracking-wider rounded-lg shadow-sm transition-all hover:scale-102 flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload New Photo
            </button>
            {croppedImg && (
              <button
                type="button"
                onClick={handleRemove}
                className="px-3.5 py-1.5 border border-slate-250 hover:bg-slate-100 hover:text-slate-900 text-slate-700 text-[11px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                Remove Photo
              </button>
            )}
          </div>

          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border border-dashed rounded-xl p-3 text-center cursor-pointer transition-all ${
              dragActive 
                ? 'border-indigo-500 bg-indigo-50/20' 
                : 'border-slate-200 bg-slate-100/40 hover:bg-slate-100/80 hover:border-slate-350'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/png, image/jpeg, image/jpg, image/webp"
              className="hidden"
            />
            <span className="text-xs font-semibold text-slate-700">
              Drag file here or <span className="text-indigo-600 hover:underline">browse</span>
            </span>
            <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">PNG, JPG, WEBP or GIF up to 5MB</p>
          </div>

          {uploading && (
            <div className="space-y-1">
              <div className="flex justify-between text-[9px] font-black text-indigo-600 uppercase">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden border">
                <div className="bg-indigo-600 h-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {error && (
            <div className="text-[10px] font-bold text-rose-600 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              {error}
            </div>
          )}

          {success && (
            <div className="text-[10px] font-bold text-emerald-600 flex items-center gap-1 uppercase tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Synced successfully
            </div>
          )}
        </div>
      </div>

      {/* Hidden layout elements for cropping rendering */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Modern Dialog Modal for Cropping & Zooming */}
      {isModalOpen && sourceImg && (
        <div className="fixed inset-0 z-55 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-6 animate-zoom-in">
            
            <div className="flex items-center justify-between border-b border-slate-150 pb-3">
              <h3 className="font-heading text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
                <ZoomIn className="w-4 h-4 text-indigo-500" />
                Position & Crop Avatar
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-all cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Simulated Cropper Viewport */}
            <div className="relative aspect-square w-full max-w-[280px] mx-auto bg-slate-950 rounded-2xl overflow-hidden border border-slate-900 flex items-center justify-center">
              <img
                ref={imageRef}
                src={sourceImg}
                alt="Source Crop Preview"
                className="max-w-none transition-transform"
                style={{
                  transform: `scale(${zoom}) translate(${offsetX}px, ${offsetY}px)`,
                  maxHeight: '100%',
                  maxWidth: '100%',
                }}
              />
              {/* Grid circle overlay showing the visible avatar bounds */}
              <div className="absolute inset-0 border-4 border-slate-950/60 flex items-center justify-center pointer-events-none">
                <div className="w-[200px] h-[200px] rounded-full border-2 border-white/80 border-dashed ring-999 ring-slate-950/60 shadow-inner" />
              </div>
            </div>

            {/* Slider Controls */}
            <div className="space-y-4">
              <div>
                <label className="text-[9px] font-black text-slate-455 uppercase tracking-widest block mb-1">Zoom Factor</label>
                <input
                  type="range"
                  min="1"
                  max="4"
                  step="0.1"
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-slate-455 uppercase tracking-widest block mb-1">Shift Horizontal</label>
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    value={offsetX}
                    onChange={(e) => setOffsetX(parseInt(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-455 uppercase tracking-widest block mb-1">Shift Vertical</label>
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    value={offsetY}
                    onChange={(e) => setOffsetY(parseInt(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-[10px] font-black uppercase tracking-wider rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={generateCrop}
                className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-black uppercase tracking-wider rounded-xl cursor-pointer"
              >
                Apply Crop & Save
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
