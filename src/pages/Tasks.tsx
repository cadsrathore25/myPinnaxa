import React, { useState, useEffect } from 'react';
import { CheckSquare, Clock, User, AlertCircle, Loader2, Filter, Search } from 'lucide-react';
import { api } from '../lib/api';
import { motion } from 'framer-motion';

export default function Tasks() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const data = await api.getPendingTasks();
      setTasks(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAction = async (actionId: number) => {
    await api.updateAction(actionId, 'Done');
    loadTasks();
  };

  if (loading) return <div className="flex items-center justify-center h-full"><Loader2 className="w-8 h-8 animate-spin text-pinnaxa-blue" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Pending Tasks</h2>
          <p className="text-slate-500 mt-1">Consolidated view of all action items across ideas and projects.</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" placeholder="Search tasks..." className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20" />
        </div>
        <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 flex items-center gap-2 hover:bg-slate-50">
          <Filter className="w-4 h-4" />
          Filter
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {tasks.map((task) => (
          <motion.div 
            key={task.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-4 lg:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 lg:gap-6 group"
          >
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <button 
                onClick={() => handleToggleAction(task.id)}
                className="w-8 h-8 rounded-full border-2 border-slate-200 flex-shrink-0 flex items-center justify-center hover:border-pinnaxa-blue hover:bg-blue-50 transition-all text-transparent hover:text-pinnaxa-blue"
              >
                <CheckSquare className="w-5 h-5" />
              </button>
              
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h4 className="text-sm lg:text-base font-bold text-slate-900 truncate">{task.title}</h4>
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[9px] lg:text-[10px] font-bold uppercase tracking-widest rounded-full">
                    {task.idea_title}
                  </span>
                </div>
                <p className="text-xs lg:text-sm text-slate-500 truncate">{task.description}</p>
              </div>
            </div>

            <div className="flex items-center justify-between w-full sm:w-auto sm:ml-auto gap-4 lg:gap-8 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
              <div className="text-left sm:text-right">
                <p className="text-[9px] lg:text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Assigned To</p>
                <div className="flex items-center gap-2 sm:justify-end">
                  <span className="text-xs lg:text-sm font-bold text-slate-700">{task.assigned_name}</span>
                  <div className="w-5 h-5 lg:w-6 lg:h-6 bg-slate-100 rounded-full flex items-center justify-center">
                    <User className="w-3 h-3 text-slate-400" />
                  </div>
                </div>
              </div>
              
              <div className="text-right min-w-[100px]">
                <p className="text-[9px] lg:text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Due Date</p>
                <div className="flex items-center gap-2 justify-end text-rose-600">
                  <Clock className="w-3.5 h-3.5 lg:w-4 h-4" />
                  <span className="text-xs lg:text-sm font-bold">{new Date(task.due_date).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {tasks.length === 0 && (
          <div className="py-20 text-center glass-card">
            <CheckSquare className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">No pending tasks. All caught up!</p>
          </div>
        )}
      </div>
    </div>
  );
}
