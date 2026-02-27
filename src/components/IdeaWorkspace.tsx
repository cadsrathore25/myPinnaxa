import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  MessageSquare, 
  CheckSquare, 
  FileText, 
  Globe, 
  DollarSign, 
  Shield, 
  Users, 
  Zap, 
  Plus, 
  Loader2,
  ExternalLink,
  Send,
  Upload,
  Image as ImageIcon,
  Paperclip
} from 'lucide-react';
import { api } from '../lib/api';
import { generateIdeaEvaluation } from '../lib/gemini';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';

interface IdeaWorkspaceProps {
  ideaId: string;
  onClose: () => void;
}

export default function IdeaWorkspace({ ideaId, onClose }: IdeaWorkspaceProps) {
  const [idea, setIdea] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'details' | 'thoughts' | 'actions' | 'documents'>('details');
  const [newThought, setNewThought] = useState({ section: 'general', content: '' });
  const [newAction, setNewAction] = useState({ title: '', description: '', assigned_to: 1, due_date: '' });
  const [evaluating, setEvaluating] = useState(false);
  const [aiEvaluation, setAiEvaluation] = useState<string | null>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadIdea();
    loadDocuments();
  }, [ideaId]);

  const loadIdea = async () => {
    setLoading(true);
    try {
      const data = await api.getIdea(ideaId);
      setIdea(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadDocuments = async () => {
    try {
      const docs = await api.getIdeaDocuments(ideaId);
      setDocuments(docs);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddThought = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThought.content) return;
    await api.addThought(ideaId, { ...newThought, user_id: 1 }); // Mock user_id 1
    setNewThought({ ...newThought, content: '' });
    loadIdea();
  };

  const handleAddAction = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.addAction(ideaId, newAction);
    setNewAction({ title: '', description: '', assigned_to: 1, due_date: '' });
    loadIdea();
  };

  const handleToggleAction = async (actionId: number, currentStatus: string) => {
    const newStatus = currentStatus === 'Done' ? 'Pending' : 'Done';
    await api.updateAction(actionId, newStatus);
    loadIdea();
  };

  const handleAiEvaluate = async () => {
    setEvaluating(true);
    try {
      const result = await generateIdeaEvaluation(idea);
      setAiEvaluation(result);
    } catch (error) {
      console.error(error);
    } finally {
      setEvaluating(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadFile(file);
  };

  const uploadFile = async (file: File) => {
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      await api.uploadIdeaDocument(ideaId, {
        name: file.name,
        type: 'file',
        data: base64
      });
      loadDocuments();
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
          uploadFile(blob);
        }
      }
    }
  };

  if (loading) return (
    <div className="fixed inset-0 bg-white z-50 flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-pinnaxa-blue" />
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      onPaste={handlePaste}
      className="fixed inset-0 bg-white z-50 flex flex-col"
    >
      {/* Header */}
      <header className="h-16 border-b border-slate-200 px-8 flex items-center justify-between bg-white sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
          <div className="h-6 w-[1px] bg-slate-200"></div>
          <div>
            <h2 className="font-bold text-slate-900">{idea.title}</h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{idea.category} • {idea.priority} Priority</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleAiEvaluate}
            disabled={evaluating}
            className="bg-slate-900 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-slate-800 transition-all disabled:opacity-50"
          >
            {evaluating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
            AI Insights
          </button>
          <button className="bg-pinnaxa-blue text-white px-4 py-2 rounded-lg text-xs font-bold hover:shadow-lg transition-all">
            Approve for Execution
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Navigation Sidebar / Mobile Tabs */}
        <div className="lg:w-64 border-b lg:border-b-0 lg:border-r border-slate-100 p-4 lg:p-6 flex lg:flex-col gap-2 bg-slate-50/50 overflow-x-auto no-scrollbar">
          {[
            { id: 'details', label: 'Details', icon: FileText },
            { id: 'thoughts', label: 'Thoughts', icon: MessageSquare },
            { id: 'actions', label: 'Tasks', icon: CheckSquare },
            { id: 'documents', label: 'Media', icon: Paperclip },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex-shrink-0 flex items-center gap-2 lg:gap-3 px-4 py-2 lg:py-2.5 rounded-xl text-xs lg:text-sm font-medium transition-all",
                activeTab === tab.id 
                  ? "bg-white text-pinnaxa-blue shadow-sm border border-slate-100" 
                  : "text-slate-500 hover:bg-white/50"
              )}
            >
              <tab.icon className="w-3.5 h-3.5 lg:w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-10 bg-white">
          <AnimatePresence mode="wait">
            {activeTab === 'details' && (
              <motion.div 
                key="details"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-4xl space-y-8 lg:space-y-10"
              >
                <section>
                  <h3 className="text-[10px] lg:text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 lg:mb-4">Executive Summary</h3>
                  <p className="text-slate-700 leading-relaxed text-base lg:text-lg">{idea.description}</p>
                </section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                  <DetailSection icon={Globe} title="Links & Media">
                    <div className="space-y-2">
                      {idea.website_link && (
                        <a href={idea.website_link} target="_blank" className="flex items-center gap-2 text-pinnaxa-blue hover:underline text-sm font-medium">
                          <ExternalLink className="w-4 h-4" /> Website Link
                        </a>
                      )}
                      {idea.presentation_url && (
                        <a href={idea.presentation_url} target="_blank" className="flex items-center gap-2 text-pinnaxa-blue hover:underline text-sm font-medium">
                          <FileText className="w-4 h-4" /> Presentation Deck
                        </a>
                      )}
                    </div>
                  </DetailSection>

                  <DetailSection icon={DollarSign} title="Financials & ROI">
                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Investment Required</p>
                        <p className="text-xl font-bold text-slate-900">${idea.investment_required?.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Profitability Analysis</p>
                        <p className="text-sm text-slate-600">{idea.profitability_analysis || 'No data provided'}</p>
                      </div>
                    </div>
                  </DetailSection>

                  <DetailSection icon={Users} title="Competition Analysis">
                    <p className="text-sm text-slate-600 leading-relaxed">{idea.competition_analysis || 'No data provided'}</p>
                  </DetailSection>

                  <DetailSection icon={Shield} title="Regulatory & Compliance">
                    <p className="text-sm text-slate-600 leading-relaxed">{idea.regulatory_details || 'No data provided'}</p>
                  </DetailSection>
                </div>

                {aiEvaluation && (
                  <div className="p-8 bg-slate-900 rounded-2xl text-white">
                    <div className="flex items-center gap-2 mb-6">
                      <Zap className="w-5 h-5 text-amber-400" />
                      <h3 className="font-bold">AI Strategic Evaluation</h3>
                    </div>
                    <div className="prose prose-invert max-w-none text-slate-300 text-sm">
                      <ReactMarkdown>{aiEvaluation}</ReactMarkdown>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'thoughts' && (
              <motion.div 
                key="thoughts"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-3xl space-y-8"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900">Partner Thoughts</h3>
                  <div className="flex gap-2">
                    {['general', 'financial', 'competition', 'regulatory'].map(s => (
                      <button 
                        key={s}
                        onClick={() => setNewThought({...newThought, section: s})}
                        className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border transition-all",
                          newThought.section === s 
                            ? "bg-pinnaxa-blue text-white border-pinnaxa-blue" 
                            : "bg-white text-slate-400 border-slate-200 hover:border-slate-300"
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleAddThought} className="relative">
                  <textarea 
                    value={newThought.content}
                    onChange={e => setNewThought({...newThought, content: e.target.value})}
                    placeholder={`Add your thought to the ${newThought.section} section...`}
                    className="w-full p-4 bg-slate-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20 min-h-[120px]"
                  />
                  <button type="submit" className="absolute bottom-4 right-4 p-2 bg-pinnaxa-blue text-white rounded-xl hover:shadow-lg transition-all">
                    <Send className="w-4 h-4" />
                  </button>
                </form>

                <div className="space-y-6">
                  {idea.thoughts?.map((thought: any) => (
                    <div key={thought.id} className="flex gap-4">
                      <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-400 text-xs">
                        {thought.user_name[0]}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-bold text-slate-900">{thought.user_name}</span>
                          <span className="text-[10px] font-bold text-pinnaxa-blue uppercase bg-blue-50 px-2 py-0.5 rounded-full">
                            {thought.section}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium ml-auto">{new Date(thought.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">{thought.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'actions' && (
              <motion.div 
                key="actions"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-3xl space-y-8"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900">Action Items</h3>
                </div>

                <form onSubmit={handleAddAction} className="glass-card p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <input 
                      required
                      placeholder="Task title"
                      value={newAction.title}
                      onChange={e => setNewAction({...newAction, title: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 border-none rounded-xl text-sm"
                    />
                    <input 
                      required
                      type="date"
                      value={newAction.due_date}
                      onChange={e => setNewAction({...newAction, due_date: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 border-none rounded-xl text-sm"
                    />
                  </div>
                  <textarea 
                    placeholder="Task description..."
                    value={newAction.description}
                    onChange={e => setNewAction({...newAction, description: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 border-none rounded-xl text-sm min-h-[80px]"
                  />
                  <button type="submit" className="w-full py-2.5 bg-pinnaxa-blue text-white rounded-xl font-bold text-sm hover:shadow-lg transition-all flex items-center justify-center gap-2">
                    <Plus className="w-4 h-4" /> Assign Task
                  </button>
                </form>

                <div className="space-y-3">
                  {idea.actions?.map((action: any) => (
                    <div 
                      key={action.id} 
                      className={cn(
                        "p-4 rounded-2xl border transition-all flex items-center gap-4",
                        action.status === 'Done' ? "bg-slate-50 border-slate-100 opacity-60" : "bg-white border-slate-200 shadow-sm"
                      )}
                    >
                      <button 
                        onClick={() => handleToggleAction(action.id, action.status)}
                        className={cn(
                          "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                          action.status === 'Done' ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-200 hover:border-pinnaxa-blue"
                        )}
                      >
                        {action.status === 'Done' && <CheckSquare className="w-4 h-4" />}
                      </button>
                      <div className="flex-1">
                        <h4 className={cn("text-sm font-bold", action.status === 'Done' ? "text-slate-500 line-through" : "text-slate-900")}>
                          {action.title}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">{action.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Assigned To</p>
                        <p className="text-xs font-bold text-slate-700">{action.assigned_name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'documents' && (
              <motion.div 
                key="documents"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-3xl space-y-8"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900">Documents & Media</h3>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-slate-200"
                    >
                      <Upload className="w-4 h-4" /> Upload File
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload} 
                      className="hidden" 
                    />
                  </div>
                </div>

                <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center bg-slate-50/50">
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center mb-4">
                    <ImageIcon className="w-6 h-6 text-slate-400" />
                  </div>
                  <p className="text-sm font-medium text-slate-600">Paste screenshot (Ctrl+V) or drag files here</p>
                  <p className="text-xs text-slate-400 mt-1">Supports PNG, JPG, PDF, DOCX</p>
                </div>

                {uploading && (
                  <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
                    <Loader2 className="w-4 h-4 animate-spin text-pinnaxa-blue" />
                    <span className="text-sm font-medium text-pinnaxa-blue">Uploading document...</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  {documents.map((doc) => (
                    <div key={doc.id} className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-3 hover:shadow-md transition-all group">
                      <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-slate-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{doc.name}</p>
                        <p className="text-[10px] text-slate-400 font-medium uppercase">{new Date(doc.created_at).toLocaleDateString()}</p>
                      </div>
                      <button className="p-2 text-slate-400 hover:text-pinnaxa-blue opacity-0 group-hover:opacity-100 transition-opacity">
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

function DetailSection({ icon: Icon, title, children }: { icon: any, title: string, children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="p-2 bg-slate-50 rounded-lg">
          <Icon className="w-4 h-4 text-slate-400" />
        </div>
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">{title}</h4>
      </div>
      <div className="pl-10">
        {children}
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
