import React, { useState } from 'react';
import { BackgroundPaths } from './components/ui/background-paths';
import { cn } from './lib/utils';
import { FileUpload } from './components/FileUpload';
import { DatasetExplorer } from './components/DatasetExplorer';
import { IntelligenceModal } from './components/IntelligenceModal';
import { Dataset, profileSchema, parseFile } from './lib/analytics-engine';

const App = () => {
  const [datasets, setDatasets] = useState<Record<string, Dataset>>({});
  const [currentDataset, setCurrentDataset] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('upload');
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Data Ingestion
  const ingestData = async (file: File) => {
    const { data, format } = await parseFile(file);
    const datasetId = `ds_${Date.now()}`;
    const metadata = profileSchema(data);

    const dataset: Dataset = {
      id: datasetId,
      name: file.name,
      format,
      data,
      metadata,
      createdAt: new Date().toISOString(),
      rowCount: data.length
    };

    setDatasets(prev => ({ ...prev, [datasetId]: dataset }));
    setCurrentDataset(datasetId);
    setActiveTab('explore');
  };

  return (
    <BackgroundPaths className="fixed inset-0 flex flex-col items-center justify-start overflow-hidden selection:bg-zinc-900 selection:text-white">
      {/* Dynamic Header */}
      <header className="mt-12 mb-8 text-center relative z-20 shrink-0">
        <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-zinc-900 mb-4 leading-none">
          Advance Analytics
        </h1>
        <p className="text-zinc-500 font-medium tracking-wide flex items-center justify-center space-x-2">
          <span>Schema aware</span>
          <span className="w-1 h-1 bg-zinc-300 rounded-full"></span>
          <span>Instant synthesis</span>
          <span className="w-1 h-1 bg-zinc-300 rounded-full"></span>
          <span>Minimal UI</span>
        </p>
      </header>

      {/* Tabs */}
      <div className="bg-white/40 backdrop-blur-md p-1.5 rounded-2xl border border-white/20 mb-8 flex gap-1 relative z-20 mx-auto w-fit shadow-lg">
        <button 
          onClick={() => setActiveTab('upload')} 
          className={cn("px-8 py-3 rounded-[0.9rem] text-sm font-bold transition-all", activeTab === 'upload' ? 'bg-zinc-900 text-white shadow-lg' : 'text-zinc-500 hover:bg-white/50')}
        >
          Collector
        </button>
        <button 
          onClick={() => setActiveTab('explore')} 
          disabled={!currentDataset} 
          className={cn("px-8 py-3 rounded-[0.9rem] text-sm font-bold transition-all", activeTab === 'explore' ? 'bg-zinc-900 text-white shadow-lg' : 'text-zinc-500 hover:bg-white/50 disabled:opacity-30')}
        >
          Explorer
        </button>
      </div>

      {/* Content Area */}
      <main className={cn(
        "w-full flex-1 flex flex-col items-center relative z-10 transition-all duration-500 animate-in fade-in slide-in-from-bottom-4 custom-scrollbar",
        activeTab === 'upload' ? "overflow-hidden justify-center pb-8" : "overflow-y-auto pb-12"
      )}>
        <div className="w-full max-w-7xl mx-auto flex flex-col items-center">
          {activeTab === 'upload' ? (
            <FileUpload onUpload={ingestData} />
          ) : (
            currentDataset && datasets[currentDataset] && (
              <DatasetExplorer 
                dataset={datasets[currentDataset]}
                datasets={datasets}
                currentDataset={currentDataset}
                setIsLoading={setIsLoading}
                setIsModalOpen={setIsModalOpen}
                setAnalytics={setAnalytics}
              />
            )
          )}
        </div>
      </main>

      {/* Modal Integration */}
      <IntelligenceModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isLoading={isLoading}
        analytics={analytics}
      />

      {/* Custom Styles for Scrollbar */}
      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e4e4e7; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d4d4d8; }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slide-in-from-bottom { from { transform: translateY(1rem); } to { transform: translateY(0); } }
        .animate-in { animation: fade-in 0.3s ease-out forwards; }
        .slide-in-from-bottom-4 { animation: slide-in-from-bottom 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}} />
    </BackgroundPaths>
  );
};

export default App;