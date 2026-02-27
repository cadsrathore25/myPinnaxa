import React, { useState, useEffect } from 'react';
import { Plus, Lightbulb, TrendingUp, Shield, Zap, Loader2, Globe, DollarSign, Users, ChevronRight } from 'lucide-react';
import { api } from '../lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import IdeaWorkspace from '../components/IdeaWorkspace';

export default function Ideas() {
  const [ideas, setIdeas] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);
  const [newIdea, setNewIdea] = useState({ 
    title: '', 
    category: 'Trading', 
    description: '', 
    website_link: '',
    presentation_url: '',
    financial_details: '',
    profitability_analysis: '',
    competition_analysis: '',
    investment_required: '',
    regulatory_details: '',
    priority: 'Medium'
  });

  useEffect(() => {
    api.getIdeas().then(setIdeas);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createIdea(newIdea);
    api.getIdeas().then(setIdeas);
    setShowModal(false);
    setNewIdea({ 
      title: '', category: 'Trading', description: '', website_link: '', presentation_url: '',
      financial_details: '', profitability_analysis: '', competition_analysis: '',
      investment_required: '', regulatory_details: '', priority: 'Medium'
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Idea Lab</h2>
          <p className="text-slate-500 mt-1">Unified workspace for incubating strategic initiatives.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-pinnaxa-blue text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-pinnaxa-blue/20 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Propose Idea
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
        {ideas.map((idea) => (
          <motion.div 
            key={idea.id} 
            onClick={() => setSelectedIdeaId(idea.id.toString())}
            className="glass-card p-6 flex flex-col cursor-pointer group hover:border-pinnaxa-blue/30 transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <span className={cn(
                "px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full",
                idea.priority === 'High' ? "bg-rose-50 text-rose-600" : "bg-blue-50 text-blue-600"
              )}>
                {idea.priority} Priority
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                {idea.category}
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-pinnaxa-blue transition-colors">{idea.title}</h3>
            <p className="text-slate-600 text-sm line-clamp-3 mb-6 flex-1">{idea.description}</p>
            
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <div className="flex -space-x-2">
                {[1, 2].map(i => (
                  <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-500">
                    P{i}
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-1 text-pinnaxa-blue text-xs font-bold">
                Open Workspace
                <ChevronRight className="w-3 h-3" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Workspace View */}
      <AnimatePresence>
        {selectedIdeaId && (
          <IdeaWorkspace 
            ideaId={selectedIdeaId} 
            onClose={() => setSelectedIdeaId(null)} 
          />
        )}
      </AnimatePresence>

      {/* New Idea Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-8 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Propose New Strategic Idea</h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Title</label>
                    <input 
                      required
                      value={newIdea.title}
                      onChange={e => setNewIdea({...newIdea, title: e.target.value})}
                      type="text" className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20" 
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Category</label>
                    <select 
                      value={newIdea.category}
                      onChange={e => setNewIdea({...newIdea, category: e.target.value})}
                      className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20"
                    >
                      <option>Trading</option>
                      <option>Agro</option>
                      <option>Distribution</option>
                      <option>Investment</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Priority</label>
                    <select 
                      value={newIdea.priority}
                      onChange={e => setNewIdea({...newIdea, priority: e.target.value})}
                      className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20"
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Executive Summary</label>
                    <textarea 
                      required
                      value={newIdea.description}
                      onChange={e => setNewIdea({...newIdea, description: e.target.value})}
                      rows={3} className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20"
                    ></textarea>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Website Link</label>
                    <input 
                      value={newIdea.website_link}
                      onChange={e => setNewIdea({...newIdea, website_link: e.target.value})}
                      placeholder="https://..."
                      type="url" className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20" 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Presentation URL</label>
                    <input 
                      value={newIdea.presentation_url}
                      onChange={e => setNewIdea({...newIdea, presentation_url: e.target.value})}
                      placeholder="Google Drive / Dropbox link"
                      type="url" className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20" 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Investment Required ($)</label>
                    <input 
                      value={newIdea.investment_required}
                      onChange={e => setNewIdea({...newIdea, investment_required: e.target.value})}
                      type="number" className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20" 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Profitability Analysis</label>
                    <input 
                      value={newIdea.profitability_analysis}
                      onChange={e => setNewIdea({...newIdea, profitability_analysis: e.target.value})}
                      placeholder="Est. margins, payback period..."
                      type="text" className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20" 
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Competition & Regulatory Details</label>
                    <textarea 
                      value={newIdea.competition_analysis}
                      onChange={e => setNewIdea({...newIdea, competition_analysis: e.target.value})}
                      placeholder="Major competitors, local laws, licensing requirements..."
                      rows={3} className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20"
                    ></textarea>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-6 py-2.5 bg-pinnaxa-blue text-white rounded-xl font-bold hover:shadow-lg hover:shadow-pinnaxa-blue/20 transition-all"
                  >
                    Submit for Review
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
