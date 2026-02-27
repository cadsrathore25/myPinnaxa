import React, { useState, useEffect } from 'react';
import { Users, ShieldCheck, CreditCard, MapPin, Star, Search, Filter, Plus } from 'lucide-react';
import { api } from '../lib/api';

export default function CRM() {
  const [partners, setPartners] = useState<any[]>([]);

  useEffect(() => {
    api.getPartners().then(setPartners);
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Partner CRM</h2>
          <p className="text-slate-500 mt-1">Manage distributors, buyers, and credit limits.</p>
        </div>
        <button className="bg-pinnaxa-blue text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-pinnaxa-blue/20 transition-all flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Partner
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="glass-card overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Partner</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Location</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Credit Limit</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Balance</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {partners.map((partner) => (
                  <tr key={partner.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                          <Users className="w-5 h-5 text-slate-500" />
                        </div>
                        <p className="text-sm font-bold text-slate-900">{partner.name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm font-medium">{partner.country}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-900">${partner.credit_limit.toLocaleString()}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className={cn(
                        "text-sm font-bold",
                        partner.balance > partner.credit_limit * 0.8 ? "text-rose-600" : "text-slate-900"
                      )}>
                        ${partner.balance.toLocaleString()}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map(i => (
                          <Star key={i} className={cn("w-3 h-3", i <= partner.rating ? "text-amber-400 fill-amber-400" : "text-slate-200")} />
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              Credit Risk Summary
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-rose-50 rounded-xl border border-rose-100">
                <p className="text-xs font-bold text-rose-600 uppercase tracking-widest mb-1">High Risk</p>
                <p className="text-sm font-medium text-rose-900">2 partners exceeding 80% credit limit.</p>
              </div>
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">Healthy</p>
                <p className="text-sm font-medium text-emerald-900">Average collection period: 14 days.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
