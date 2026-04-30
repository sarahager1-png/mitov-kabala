import React, { useState } from 'react';
import { Upload, File, X, Loader2, FileImage } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function FileUploadSection({ files = [], onFilesChange }) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [isDragging, setIsDragging] = useState(false);

  const processFiles = async (selectedFiles) => {
    if (selectedFiles.length === 0) return;

    // Check file sizes (max 10MB each)
    const oversizedFiles = selectedFiles.filter(f => f.size > 10 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      toast.error(`${oversizedFiles.length} קבצים גדולים מדי (מקסימום 10MB לקובץ)`);
      return;
    }

    setIsUploading(true);
    try {
      const uploadedFiles = [];
      
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        setUploadProgress(prev => ({ ...prev, [file.name]: 0 }));
        
        // Simulate progress
        const progressInterval = setInterval(() => {
          setUploadProgress(prev => {
            const current = prev[file.name] || 0;
            if (current >= 90) {
              clearInterval(progressInterval);
              return prev;
            }
            return { ...prev, [file.name]: current + 10 };
          });
        }, 100);

        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        clearInterval(progressInterval);
        setUploadProgress(prev => ({ ...prev, [file.name]: 100 }));
        
        uploadedFiles.push({ 
          url: file_url, 
          name: file.name,
          type: file.type,
          size: file.size
        });
      }
      
      onFilesChange([...files, ...uploadedFiles]);
      toast.success(`${uploadedFiles.length} קבצים הועלו בהצלחה`);
      setUploadProgress({});
    } catch (error) {
      toast.error('שגיאה בהעלאת קבצים');
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    await processFiles(selectedFiles);
    e.target.value = '';
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files || []);
    await processFiles(droppedFiles);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const removeFile = (index) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };

  const isImageFile = (file) => {
    return file.type?.startsWith('image/') || 
           file.name?.match(/\.(jpg|jpeg|png|gif|webp)$/i);
  };

  return (
    <section className="bg-gradient-to-br from-white to-indigo-50/30 dark:from-slate-800 dark:to-slate-700 rounded-2xl shadow-lg border-t-4 border-indigo-600 dark:border-indigo-500 p-4 sm:p-6 hover:shadow-xl transition-shadow">
      <h3 className="font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-700 to-blue-700 dark:from-indigo-400 dark:to-blue-400 mb-4 sm:mb-6 border-b-2 border-indigo-100 dark:border-slate-600 pb-3 flex items-center gap-2 text-base sm:text-xl leading-tight">
        <div className="bg-gradient-to-br from-indigo-600 to-blue-600 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
          <Upload className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        </div>
        <span style={{ wordBreak: 'keep-all', overflowWrap: 'break-word' }}>העלאת מסמכים</span>
      </h3>
      
      <div className="space-y-4">
        {/* Drag & Drop Upload Area */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
            isDragging 
              ? 'border-blue-900 bg-blue-50 dark:bg-blue-900/20 scale-[1.02]' 
              : 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50 hover:border-blue-900 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20'
          }`}
        >
          <div className="flex flex-col items-center gap-4">
            <div className={`p-4 rounded-full transition-colors ${
              isDragging ? 'bg-blue-900' : 'bg-slate-200'
            }`}>
              <Upload className={`w-8 h-8 ${isDragging ? 'text-white' : 'text-slate-600'}`} />
            </div>
            
            <div>
              <p className="text-lg font-bold text-slate-700 mb-1">
                {isDragging ? 'שחרר כאן את הקבצים' : 'גרור ושחרר קבצים כאן'}
              </p>
              <p className="text-sm text-slate-500">או</p>
            </div>

            <label className="cursor-pointer">
              <input
                type="file"
                onChange={handleFileUpload}
                disabled={isUploading}
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                multiple
                className="hidden"
              />
              <div className="bg-blue-900 hover:bg-blue-800 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors disabled:opacity-50">
                {isUploading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    מעלה קבצים...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    בחר קבצים מהמחשב
                  </>
                )}
              </div>
            </label>

            <div className="text-xs text-slate-600">
              <p className="font-bold mb-1">קבצים נתמכים:</p>
              <p>תעודות, דוחות אבחון, מבחני כניסה, מכתבי המלצה (PDF, תמונות, Word)</p>
              <p className="mt-2 text-amber-700 font-bold">מקסימום 10MB לקובץ</p>
            </div>
          </div>
        </div>

        {/* Upload Progress */}
        {Object.keys(uploadProgress).length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-slate-600">מעלה קבצים:</h4>
            {Object.entries(uploadProgress).map(([fileName, progress]) => (
              <div key={fileName} className="bg-white p-3 rounded-lg border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700">{fileName}</span>
                  <span className="text-xs font-bold text-blue-900">{progress}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-blue-900 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Files List */}
        {files.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-slate-600">קבצים שהועלו ({files.length}):</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {files.map((file, index) => (
                <div
                  key={index}
                  className="relative group bg-white p-3 rounded-lg border border-slate-200 hover:border-blue-900 transition-all hover:shadow-md"
                >
                  <div className="flex items-start gap-3">
                    {/* Thumbnail or Icon */}
                    {isImageFile(file) ? (
                      <div className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                        <img
                          src={file.url}
                          alt={file.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                        <div className="hidden w-full h-full items-center justify-center">
                          <FileImage className="w-6 h-6 text-slate-400" />
                        </div>
                      </div>
                    ) : (
                      <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center">
                        <File className="w-6 h-6 text-blue-900" />
                      </div>
                    )}

                    {/* File Info */}
                    <div className="flex-grow min-w-0">
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-blue-900 hover:underline block truncate"
                        title={file.name}
                      >
                        {file.name}
                      </a>
                      {file.size && (
                        <p className="text-xs text-slate-500 mt-1">
                          {(file.size / 1024).toFixed(1)} KB
                        </p>
                      )}
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={() => removeFile(index)}
                      className="absolute top-2 left-2 bg-red-600 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700 shadow-lg"
                      title="מחק קובץ"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}