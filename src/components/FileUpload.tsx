import React, { useEffect, useRef } from 'react';
import { Upload } from 'lucide-react';
import '@deepverse/zero-ui/file-upload';

interface FileUploadProps {
  onUpload: (file: File) => void;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'zui-file-upload': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        label?: string;
        accept?: string;
        'max-size'?: string | number;
        disabled?: boolean;
        required?: boolean;
        class?: string;
      };
    }
  }
}

export const FileUpload: React.FC<FileUploadProps> = ({ onUpload }) => {
  const fileUploadRef = useRef<any>(null);

  useEffect(() => {
    const handleFileChange = (e: any) => {
      if (e.detail?.file) {
        onUpload(e.detail.file);
      }
    };

    const element = fileUploadRef.current;
    if (element) {
      element.addEventListener('change', handleFileChange);
    }

    return () => {
      if (element) {
        element.removeEventListener('change', handleFileChange);
      }
    };
  }, [onUpload]);

  return (
    <div className="flex flex-col items-center justify-center w-full">
      <div className="bg-white/40 backdrop-blur-xl border border-white/20 p-6 sm:p-8 rounded-[2rem] shadow-2xl flex flex-col items-center text-center max-w-lg w-full mx-4">
        
        <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mb-4 shadow-xl">
          <Upload className="w-8 h-8 text-white" />
        </div>
        
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 mb-2">Ingest Data</h2>
        <p className="text-zinc-600 leading-relaxed text-sm mb-6 max-w-[280px]">
          Upload your CSV or JSON files to start uncovering insights instantly. 
          Zero configuration required.
        </p>

        <div className="w-full bg-white/50 p-2 sm:p-3 rounded-2xl border border-white/30 shadow-inner">
          <zui-file-upload
            ref={fileUploadRef}
            label="Select your data source"
            accept=".csv,.json"
            max-size="50"
            className="w-full"
          ></zui-file-upload>
        </div>

      </div>
    </div>
  );
};
