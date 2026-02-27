import React, { useState, useEffect } from 'react';
import { Plus, Briefcase, CheckCircle2, Clock, AlertCircle, User, MoreHorizontal } from 'lucide-react';
import { api } from '../lib/api';
import { motion } from 'framer-motion';

export default function Projects() {
  const [projects, setProjects] = useState<any[]>([]);
  
  useEffect(() => {
    fetch('/api/projects').then(res => res.json()).then(setProjects);
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Projects</h2>
          <p className="text-slate-500 mt-1">Track strategic initiatives and execution timelines.</p>
        </div>
        <button className="bg-pinnaxa-blue text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-pinnaxa-blue/20 transition-all flex items-center gap-2">
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
        {projects.map((project) => (
          <div key={project.id} className="glass-card p-6 flex flex-col">
            <div className="flex items-start justify-between mb-4">
              <div className="p-2 bg-indigo-50 rounded-lg">
                <Briefcase className="w-5 h-5 text-indigo-600" />
              </div>
              <button className="text-slate-400 hover:text-slate-600">
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </div>
            
            <h3 className="text-lg font-bold text-slate-900 mb-2">{project.name}</h3>
            <p className="text-slate-600 text-sm line-clamp-2 mb-6">{project.description}</p>
            
            <div className="space-y-4 flex-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-widest">
                <span>Progress</span>
                <span>65%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-pinnaxa-blue rounded-full" style={{ width: '65%' }}></div>
              </div>
            </div>

            <div className="flex items-center justify-between mt-8 pt-4 border-t border-slate-100">
              <div className="flex -space-x-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center overflow-hidden">
                    <User className="w-4 h-4 text-slate-400" />
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
                <Clock className="w-4 h-4" />
                Due in 4 days
              </div>
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <div className="col-span-full py-20 text-center glass-card">
            <Briefcase className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">No active projects. Start by creating one.</p>
          </div>
        )}
      </div>
    </div>
  );
}
