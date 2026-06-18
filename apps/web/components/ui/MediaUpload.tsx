'use client';

import { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { Upload, Film, Trash2, AlertCircle, CheckCircle2, Play, RefreshCw } from 'lucide-react';
import { useAuthStore } from '../../store/auth';

interface MediaUploadProps {
  onUploadSuccess: (url: string) => void;
  onRemove: () => void;
  initialValue?: string;
  maxSizeMB?: number;
  label?: string;
  acceptTypes?: string[];
}

export default function MediaUpload({
  onUploadSuccess,
  onRemove,
  initialValue = '',
  maxSizeMB = 100,
  label = 'Upload Direct Video',
  acceptTypes = ['.mp4', '.mov', '.webm'],
}: MediaUploadProps) {
  const { accessToken } = useAuthStore();
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(initialValue);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (selectedFile: File): boolean => {
    setError(null);
    setSuccess(false);

    // Validate type extension
    const extension = '.' + selectedFile.name.split('.').pop()?.toLowerCase();
    if (!acceptTypes.includes(extension)) {
      setError(`Supported formats: ${acceptTypes.join(', ')}`);
      return false;
    }

    // Validate size
    const sizeInMB = selectedFile.size / (1024 * 1024);
    if (sizeInMB > maxSizeMB) {
      setError(`File size exceeds maximum allowed limit of ${maxSizeMB}MB.`);
      return false;
    }

    return true;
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
      const droppedFile = e.dataTransfer.files[0];
      if (validateFile(droppedFile)) {
        setFile(droppedFile);
        // Create local preview blob URL before upload
        setPreviewUrl(URL.createObjectURL(droppedFile));
      }
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
        setPreviewUrl(URL.createObjectURL(selectedFile));
      }
    }
  };

  const startUpload = () => {
    if (!file || !accessToken) return;

    setUploading(true);
    setError(null);
    setProgress(0);

    const formData = new FormData();
    formData.append('file', file);

    const xhr = new XMLHttpRequest();
    
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        const percentComplete = Math.round((e.loaded / e.total) * 100);
        setProgress(percentComplete);
      }
    });

    xhr.addEventListener('load', () => {
      setUploading(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const res = JSON.parse(xhr.responseText);
          if (res.success || res.url) {
            setSuccess(true);
            const remoteUrl = res.url || res.data.url;
            setPreviewUrl(remoteUrl);
            onUploadSuccess(remoteUrl);
          } else {
            setError(res.message || 'File upload failed');
          }
        } catch {
          setError('Failed to parse upload server response.');
        }
      } else {
        setError(`Upload server error: ${xhr.statusText || xhr.status}`);
      }
    });

    xhr.addEventListener('error', () => {
      setUploading(false);
      setError('Network communication error occurred during upload.');
    });

    xhr.open('POST', `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/media/upload/video`);
    xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
    xhr.send(formData);
  };

  const handleRemove = () => {
    setFile(null);
    setPreviewUrl('');
    setProgress(0);
    setError(null);
    setSuccess(false);
    onRemove();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4 w-full">
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">
          {label}
        </label>
        {previewUrl && (
          <button
            type="button"
            onClick={handleRemove}
            className="text-[9.5px] font-black text-rose-600 hover:text-rose-800 uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Video
          </button>
        )}
      </div>

      {!previewUrl ? (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-3 ${
            dragActive 
              ? 'border-indigo-500 bg-indigo-50/30' 
              : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept={acceptTypes.join(',')}
            className="hidden"
          />
          <div className="p-3 bg-white border border-slate-100 rounded-2xl shadow-xs text-slate-400">
            <Upload className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-800">
              Drag & drop video here or <span className="text-indigo-650 hover:underline">browse files</span>
            </p>
            <p className="text-[10px] text-slate-400 font-semibold">
              Supports MP4, MOV, WEBM (Max {maxSizeMB}MB)
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-4.5 space-y-4">
          <div className="relative aspect-video bg-slate-950 rounded-xl overflow-hidden border border-slate-900 flex items-center justify-center group">
            <video
              src={previewUrl}
              controls
              className="w-full h-full object-contain"
            />
          </div>

          <div className="flex items-center justify-between gap-4 text-xs font-bold">
            <div className="min-w-0">
              <span className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block">Video Status</span>
              <span className="truncate block text-slate-700 mt-0.5">
                {file ? file.name : 'Remote Asset Linked'}
              </span>
            </div>

            {file && !uploading && !success && (
              <button
                type="button"
                onClick={startUpload}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload to Server
              </button>
            )}

            {success && (
              <span className="text-emerald-600 flex items-center gap-1 uppercase tracking-wider text-[10px] font-black">
                <CheckCircle2 className="w-4.5 h-4.5" />
                Saved & Synced
              </span>
            )}
          </div>

          {/* Progress Bar */}
          {uploading && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-black text-indigo-650 uppercase tracking-wider">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200">
                <div className="bg-indigo-600 h-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 text-[11px] font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
