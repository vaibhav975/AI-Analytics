import React, { useState } from 'react';
import { Database as DatabaseIcon, Layout, Activity, PieChart } from 'lucide-react';
import { Button } from './ui/button';
import { Dataset, runAnalytics, runTimeSeries } from '../lib/analytics-engine';

interface DatasetExplorerProps {
  dataset: Dataset;
  datasets: Record<string, Dataset>;
  currentDataset: string;
  setIsLoading: (loading: boolean) => void;
  setIsModalOpen: (open: boolean) => void;
  setAnalytics: (analytics: any) => void;
}

export const DatasetExplorer: React.FC<DatasetExplorerProps> = ({
  dataset,
  datasets,
  currentDataset,
  setIsLoading,
  setIsModalOpen,
  setAnalytics
}) => {
  const dimensions = Object.entries(dataset.metadata).filter(([_, m]) => m.analyticalRole === 'dimension').map(([c]) => c);
  const measures = Object.entries(dataset.metadata).filter(([_, m]) => m.analyticalRole === 'measure').map(([c]) => c);
  const timeFields = Object.entries(dataset.metadata).filter(([_, m]) => m.analyticalRole === 'time').map(([c]) => c);

  const [selectedDims, setSelectedDims] = useState<string[]>([]);
  const [selectedMeasures, setSelectedMeasures] = useState<string[]>([]);
  const [aggType, setAggType] = useState('SUM');
  const [timeField, setTimeField] = useState(timeFields[0] || '');
  const [granularity, setGranularity] = useState('daily');
  
  const analyze = () => {
    if (selectedDims.length && selectedMeasures.length) {
      setIsLoading(true); 
      setIsModalOpen(true);
      setTimeout(() => {
        setAnalytics({ 
          type: 'aggregate', 
          data: runAnalytics(dataset.data, selectedDims, selectedMeasures, aggType) 
        });
        setIsLoading(false);
      }, 800);
    }
  };

  const timeSeries = () => {
    if (timeField && selectedMeasures.length) {
      setIsLoading(true); 
      setIsModalOpen(true);
      setTimeout(() => {
        setAnalytics({ 
          type: 'timeseries', 
          data: runTimeSeries(dataset.data, timeField, selectedMeasures[0], aggType, granularity) 
        });
        setIsLoading(false);
      }, 800);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 max-w-7xl mx-auto w-full">
      {/* Sidebar Info */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white/60 backdrop-blur-lg border border-white/40 p-6 rounded-3xl shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-4 flex items-center">
            <DatabaseIcon className="w-4 h-4 mr-2" /> Dataset details
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center group">
              <span className="text-zinc-500">Source</span>
              <span className="font-medium text-zinc-900 truncate max-w-[150px]">{dataset.name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-500">Total Rows</span>
              <span className="font-medium text-zinc-900">{dataset.rowCount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-sm font-medium bg-zinc-900/5 px-3 py-1.5 rounded-full w-fit">
              <span className="text-zinc-700 capitalize">{dataset.format}</span>
            </div>
          </div>
        </div>

        <div className="bg-white/60 backdrop-blur-lg border border-white/40 p-6 rounded-3xl shadow-sm overflow-hidden">
          <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-4 flex items-center">
            <Layout className="w-4 h-4 mr-2" /> Schema Map
          </h3>
          <div className="space-y-2 max-h-[300px] overflow-auto pr-2 custom-scrollbar">
            {Object.entries(dataset.metadata).map(([col, meta]) => (
              <div key={col} className="p-3 bg-white/40 rounded-2xl border border-white/30 text-xs transition-colors hover:bg-white/60">
                <div className="font-bold text-zinc-800 mb-1">{col}</div>
                <div className="text-zinc-500 flex justify-between">
                  <span>{meta.dataType}</span>
                  <span className="capitalize text-blue-500 font-medium">{meta.analyticalRole}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Builder */}
      <div className="lg:col-span-8 bg-white/60 backdrop-blur-lg border border-white/40 p-8 rounded-[2.5rem] shadow-sm">
        <h3 className="text-2xl font-bold text-zinc-900 mb-8 flex items-center">
          <Activity className="w-6 h-6 mr-3 text-zinc-400" /> Analytics Builder
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
          <section>
            <label className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-4 block">Dimensions</label>
            <div className="space-y-2 max-h-[200px] overflow-auto pr-2 custom-scrollbar">
              {dimensions.map(dim => (
                <label key={dim} className="flex items-center p-3 rounded-2xl border border-zinc-100 hover:border-zinc-300 transition-all cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={selectedDims.includes(dim)} 
                    onChange={e => setSelectedDims(e.target.checked ? [...selectedDims, dim] : selectedDims.filter(d => d !== dim))} 
                    className="w-4 h-4 rounded-md border-zinc-300 text-zinc-900 focus:ring-zinc-900 mr-3" 
                  />
                  <span className="text-sm text-zinc-700 group-hover:text-zinc-900">{dim}</span>
                </label>
              ))}
            </div>
          </section>

          <section>
            <label className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-4 block">Measures</label>
            <div className="space-y-2 max-h-[200px] overflow-auto pr-2 custom-scrollbar">
              {measures.map(measure => (
                <label key={measure} className="flex items-center p-3 rounded-2xl border border-zinc-100 hover:border-zinc-300 transition-all cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={selectedMeasures.includes(measure)} 
                    onChange={e => setSelectedMeasures(e.target.checked ? [...selectedMeasures, measure] : selectedMeasures.filter(m => m !== measure))} 
                    className="w-4 h-4 rounded-md border-zinc-300 text-zinc-900 focus:ring-zinc-900 mr-3" 
                  />
                  <span className="text-sm text-zinc-700 group-hover:text-zinc-900">{measure}</span>
                </label>
              ))}
            </div>
          </section>
        </div>

        <div className="mb-10 p-6 bg-zinc-50 rounded-3xl border border-zinc-100">
          <label className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-3 block">Aggregation Algorithm</label>
          <div className="flex flex-wrap gap-2">
            {['SUM', 'AVG', 'COUNT', 'MIN', 'MAX'].map(type => (
              <Button key={type} variant={aggType === type ? 'default' : 'outline'} size="sm" onClick={() => setAggType(type)} className="rounded-full px-5">
                {type}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <Button onClick={analyze} disabled={!selectedDims.length || !selectedMeasures.length} className="flex-1 py-7 text-lg rounded-2xl h-auto">
            Synthesize Analytics
          </Button>
        </div>

        {timeFields.length > 0 && (
          <div className="mt-12 pt-10 border-t border-zinc-100">
            <h4 className="text-lg font-bold text-zinc-900 mb-6 flex items-center">
              <PieChart className="w-5 h-5 mr-3 text-zinc-400" /> Time-Based Intelligence
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <label className="text-xs font-bold uppercase text-zinc-400 mb-2 block ml-1">Timeline Field</label>
                <select value={timeField} onChange={e => setTimeField(e.target.value)} className="w-full p-4 bg-zinc-50 border-none rounded-2xl focus:ring-zinc-900 transition-all text-sm font-medium">
                  {timeFields.map(tf => <option key={tf} value={tf}>{tf}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-zinc-400 mb-2 block ml-1">Precision</label>
                <select value={granularity} onChange={e => setGranularity(e.target.value)} className="w-full p-4 bg-zinc-50 border-none rounded-2xl focus:ring-zinc-900 transition-all text-sm font-medium">
                  <option value="daily">Daily Resolution</option>
                  <option value="monthly">Monthly Aggregate</option>
                  <option value="yearly">Yearly Overview</option>
                </select>
              </div>
            </div>
            <Button onClick={timeSeries} disabled={!timeField || !selectedMeasures.length} variant="secondary" className="w-full py-6 text-md rounded-2xl h-auto border border-zinc-200">
              Explore Patterns
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
