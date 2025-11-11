import React, { useState, useRef, useCallback } from 'react';
import { UploadCloud, FileText, Image, X } from 'lucide-react';

interface FileUploadProps {
  files: File[];
  onFileChange: (files: File[]) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ files, onFileChange }) => {
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFilesSelect = useCallback((incomingFiles: FileList | null) => {
    if (!incomingFiles) return;

    const newFiles = Array.from(incomingFiles);
    const combined = [...files];
    
    newFiles.forEach(newFile => {
      // Avoid adding duplicates by checking file name
      if (!combined.some(existingFile => existingFile.name === newFile.name)) {
        combined.push(newFile);
      }
    });

    onFileChange(combined);
  }, [files, onFileChange]);

  const handleRemoveFile = (e: React.MouseEvent, fileNameToRemove: string) => {
    e.stopPropagation();
    e.preventDefault();
    const updatedFiles = files.filter(file => file.name !== fileNameToRemove);
    onFileChange(updatedFiles);
  };

  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };
  
  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles && droppedFiles.length > 0) {
      handleFilesSelect(droppedFiles);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles && selectedFiles.length > 0) {
      handleFilesSelect(selectedFiles);
    }
    // Reset input value to allow re-uploading the same file after removing it
    e.target.value = '';
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) {
        return <Image className="h-5 w-5 text-fuchsia-400 flex-shrink-0" />;
    }
    if (fileType === 'application/pdf') {
        return <FileText className="h-5 w-5 text-red-400 flex-shrink-0" />;
    }
    return <FileText className="h-5 w-5 text-sky-400 flex-shrink-0" />;
  };

  const baseClasses = "flex flex-col items-center justify-center w-full p-5 border-2 border-dashed rounded-lg cursor-pointer transition-all duration-300";
  const idleClasses = "border-neon-border bg-black/50 hover:bg-neon-panel";
  const dragOverClasses = "border-neon-cyan bg-neon-cyan/10 shadow-glow-cyan";

  return (
    <>
      <label
        onDragEnter={handleDragEnter}
        onDragOver={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`${baseClasses} ${isDragOver ? dragOverClasses : idleClasses}`}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
          <UploadCloud className={`w-10 h-10 mb-3 ${isDragOver ? 'text-neon-cyan' : 'text-neon-border'}`} />
          <p className="mb-2 text-sm text-neon-muted">
            <span className="font-semibold">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-neon-muted/70">Add one or more files</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          multiple
          onChange={handleInputChange}
          accept=".txt,.csv,.md,.pdf,image/png,image/jpeg"
        />
      </label>

      {files.length > 0 && (
        <div className="mt-4 space-y-2">
            <ul className="space-y-2">
                {files.map((file) => (
                    <li key={file.name} className="flex items-center justify-between p-2 pl-3 bg-black/50 rounded-md border border-neon-border">
                        <div className="flex items-center gap-3 overflow-hidden min-w-0">
                            {getFileIcon(file.type)}
                            <span className="text-sm text-neon-text truncate" title={file.name}>{file.name}</span>
                        </div>
                        <button 
                            type="button" 
                            onClick={(e) => handleRemoveFile(e, file.name)} 
                            className="p-1 text-neon-muted hover:text-red-400 rounded-full hover:bg-white/10 transition-colors flex-shrink-0"
                            aria-label={`Remove ${file.name}`}
                        >
                            <X size={16} />
                        </button>
                    </li>
                ))}
            </ul>
        </div>
      )}
    </>
  );
};