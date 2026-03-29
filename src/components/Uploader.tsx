'use client';
import { useState, useCallback } from 'react';
import { UploadCloud, FileText, Image as ImageIcon } from 'lucide-react';

interface Props {
  onUploadSuccess: () => void;
}

export default function Uploader({ onUploadSuccess }: Props) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  const processFile = async (file: File) => {
    setUploading(true);
    setError('');
    
    // Check size limit (4MB limit for this demo/Vercel)
    if (file.size > 4 * 1024 * 1024) {
      setError('FILE TOO LARGE (>4MB). SYSTEM REJECTED.');
      setUploading(false);
      return;
    }

    try {
      let type: 'text' | 'image' | 'pdf' = 'text';
      if (file.type.startsWith('image/')) type = 'image';
      else if (file.type === 'application/pdf') type = 'pdf';
      else if (file.type.startsWith('text/')) type = 'text';
      
      const content = await readFileAsBase64OrText(file, type);
      
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: file.name,
          content,
          type,
          tags: [], // Smart tagging handles fallback tags
        }),
      });
      
      if (!res.ok) throw new Error('UPLOAD FAILED');
      
      onUploadSuccess();
    } catch (err) {
      setError('UPLOAD ERROR. TRY AGAIN.');
    } finally {
      setUploading(false);
    }
  };

  const readFileAsBase64OrText = (file: File, type: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      
      if (type === 'text') {
        reader.readAsText(file);
      } else {
        reader.readAsDataURL(file); // Base64 for images and PDFs
      }
    });
  };

  return (
    <div className="my-6">
      <div 
        className={`border-2 border-dashed p-8 rounded text-center transition-all duration-300 relative overflow-hidden group 
          ${dragActive ? 'border-neon-blue bg-neon-blue/10 scale-[1.02]' : 'border-neon-green/50 bg-panel hover:border-neon-green'} 
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input 
          type="file" 
          id="file-upload" 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
          onChange={handleChange}
          disabled={uploading}
        />
        
        <div className="flex flex-col items-center justify-center gap-4 text-gray-400 font-mono">
          <UploadCloud className={`w-12 h-12 transition-all duration-300 ${dragActive ? 'scale-110 text-neon-blue' : 'text-neon-green group-hover:-translate-y-1'}`} />
          {uploading ? (
            <p className="animate-pulse text-neon-green tracking-widest font-bold">UPLOADING DATA...</p>
          ) : (
            <>
              <p className="tracking-wider">
                <span className={dragActive ? "text-neon-blue" : "text-neon-green"}>DROP FILES</span> OR CLICK TO UPLOAD
              </p>
              <div className="text-xs opacity-60 flex gap-4 mt-2">
                <span className="flex items-center gap-1"><FileText className="w-3 h-3"/> TXT</span>
                <span className="flex items-center gap-1"><ImageIcon className="w-3 h-3"/> IMG</span>
                <span className="flex items-center gap-1">PDF</span>
                <span className="ml-4">(MAX: 4MB)</span>
              </div>
            </>
          )}
          {error && <p className="text-neon-red font-bold mt-2 animate-pulse">{error}</p>}
        </div>
      </div>
    </div>
  );
}
