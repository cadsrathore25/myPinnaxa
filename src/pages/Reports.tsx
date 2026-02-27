import React, { useState } from 'react';
import { FileText, Download, Zap, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { generateWeeklyReport } from '../lib/gemini';
import ReactMarkdown from 'react-markdown';
import { api } from '../lib/api';
import { motion } from 'framer-motion';

export default function Reports() {
  const [generating, setGenerating] = useState(false);
  const [report, setReport] = useState<string | null>(null);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const dashboard = await api.getDashboard();
      const result = await generateWeeklyReport(dashboard);
      setReport(result);
    } catch (error) {
      console.error(error);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">AI Reporting Engine</h2>
          <p className="text-slate-500 mt-1">Generate executive summaries and strategic insights.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleGenerate}
            disabled={generating}
            className="bg-pinnaxa-blue text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-pinnaxa-blue/20 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            Generate Weekly Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-bold text-slate-900 mb-4">Report Templates</h3>
            <div className="space-y-2">
              {[
                'Weekly Executive Summary',
                'Monthly Financial Review',
                'Partner Risk Analysis',
                'Shipment Logistics Audit',
                'Board Meeting Brief'
              ].map((t, i) => (
                <button key={i} className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-pinnaxa-blue transition-all flex items-center justify-between group">
                  {t}
                  <CheckCircle2 className="w-4 h-4 opacity-0 group-hover:opacity-100 text-emerald-500" />
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card p-6 bg-pinnaxa-blue text-white">
            <AlertCircle className="w-8 h-8 mb-4 opacity-50" />
            <h3 className="font-bold mb-2">Automated Scheduling</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Enable automated reports to be sent to partners and executives every Monday at 8:00 AM.
            </p>
            <button className="mt-4 w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold transition-all">
              Configure Schedule
            </button>
          </div>
        </div>

        <div className="lg:col-span-3">
          {report ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-10 min-h-[600px] relative"
            >
              <div className="absolute top-6 right-6 flex gap-2">
                <button className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-all">
                  <Download className="w-4 h-4" />
                </button>
              </div>
              <div className="prose prose-slate max-w-none">
                <ReactMarkdown>{report}</ReactMarkdown>
              </div>
            </motion.div>
          ) : (
            <div className="glass-card p-20 flex flex-col items-center justify-center text-center border-dashed border-2 border-slate-200 bg-transparent">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                <FileText className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">No Report Generated</h3>
              <p className="text-slate-500 max-w-xs mx-auto">
                Select a template and click generate to create an AI-powered executive report.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
