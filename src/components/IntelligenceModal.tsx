import React from 'react';
import { Activity } from 'lucide-react';
import { Button } from './ui/button';

interface IntelligenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  analytics: any;
}

export const IntelligenceModal: React.FC<IntelligenceModalProps> = ({
  isOpen,
  onClose,
  isLoading,
  analytics
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-zinc-950/40 backdrop-blur-md" onClick={onClose} />
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-5xl max-h-[85vh] flex flex-col overflow-hidden relative border border-white/40 zoom-in-95 animate-in duration-300">
        <div className="p-8 border-b border-zinc-100 flex justify-between items-center bg-white/80 backdrop-blur-sm sticky top-0 z-10">
          <div>
            <h3 className="text-2xl font-bold text-zinc-900 tracking-tight">Intelligence Output</h3>
            <p className="text-sm text-zinc-500 font-medium">Synthesized data view</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full bg-zinc-100 hover:bg-zinc-200 transition-colors text-zinc-900">
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-auto p-8 custom-scrollbar bg-white/50">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64 space-y-6">
              <div className="w-16 h-16 border-[5px] border-zinc-100 border-t-zinc-900 rounded-full animate-spin shadow-sm"></div>
              <p className="text-zinc-400 font-bold uppercase tracking-widest text-xs">Computing Synthesis...</p>
            </div>
          ) : analytics?.data.length ? (
            <div className="rounded-3xl border border-zinc-100 overflow-hidden shadow-sm bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap border-collapse">
                  <thead className="bg-zinc-50 border-b border-zinc-100">
                    <tr>
                      {Object.keys(analytics.data[0]).map(key => (
                        <th key={key} className="p-5 font-bold text-zinc-500 uppercase tracking-widest text-[10px]">{key}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-50">
                    {analytics.data.map((row: any, i: number) => (
                      <tr key={i} className="hover:bg-zinc-50/50 transition-colors">
                        {Object.values(row).map((val, j) => (
                          <td key={j} className="p-5 text-zinc-700 font-medium">
                            {typeof val === 'number' ? val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-zinc-400">
              <Activity className="w-12 h-12 mb-4 opacity-20" />
              <p className="font-medium">No intelligence captured for current parameters.</p>
            </div>
          )}
        </div>

        <div className="p-8 border-t border-zinc-100 flex justify-end bg-zinc-50/50 backdrop-blur-sm">
          <Button variant="default" onClick={onClose} className="px-10 py-6 rounded-2xl font-bold">
            Dismiss View
          </Button>
        </div>
      </div>
    </div>
  );
};
