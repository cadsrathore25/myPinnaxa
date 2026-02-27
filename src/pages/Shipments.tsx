import React, { useState, useEffect } from 'react';
import { Plus, Ship, MapPin, Calendar, DollarSign, Package, Search, Filter } from 'lucide-react';
import { api } from '../lib/api';
import { motion } from 'framer-motion';

export default function Shipments() {
  const [shipments, setShipments] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newShipment, setNewShipment] = useState({
    product: '',
    quantity: '',
    container_size: '20ft',
    fob_price: '',
    cif_price: '',
    buyer: '',
    country: 'Benin',
    eta: ''
  });

  useEffect(() => {
    api.getShipments().then(setShipments);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createShipment(newShipment);
    api.getShipments().then(setShipments);
    setShowModal(false);
    setNewShipment({
      product: '', quantity: '', container_size: '20ft', fob_price: '', cif_price: '', buyer: '', country: 'Benin', eta: ''
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Shipment Tracking</h2>
          <p className="text-slate-500 mt-1">Manage international logistics and trade finance.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-pinnaxa-blue text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-pinnaxa-blue/20 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Shipment
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" placeholder="Search shipments..." className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20" />
        </div>
        <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 flex items-center gap-2 hover:bg-slate-50">
          <Filter className="w-4 h-4" />
          Filter
        </button>
      </div>

      {/* Shipment Table */}
      <div className="glass-card overflow-hidden">
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Product</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Buyer / Country</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Quantity</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">CIF Price</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">ETA</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {shipments.map((shipment) => (
                <tr key={shipment.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                        <Package className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{shipment.product}</p>
                        <p className="text-[10px] text-slate-500 font-medium">{shipment.container_size} Container</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-slate-900">{shipment.buyer}</p>
                    <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" />
                      {shipment.country}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-900">{shipment.quantity}</p>
                    <p className="text-[10px] text-slate-500 font-medium">Units</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-900">${shipment.cif_price.toLocaleString()}</p>
                    <p className="text-[10px] text-emerald-600 font-bold mt-0.5">
                      Margin: +{((shipment.cif_price - shipment.fob_price) / shipment.cif_price * 100).toFixed(1)}%
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 bg-amber-50 text-amber-600 text-[10px] font-bold uppercase tracking-wider rounded-full">
                      {shipment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm font-medium">{shipment.eta}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-slate-400 hover:text-pinnaxa-blue hover:bg-white rounded-lg transition-all opacity-0 group-hover:opacity-100">
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile List View */}
        <div className="lg:hidden divide-y divide-slate-100">
          {shipments.map((shipment) => (
            <div key={shipment.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <Package className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{shipment.product}</p>
                    <p className="text-[10px] text-slate-500 font-medium">{shipment.container_size}</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-amber-50 text-amber-600 text-[9px] font-bold uppercase tracking-wider rounded-full">
                  {shipment.status}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Buyer</p>
                  <p className="text-xs font-bold text-slate-700">{shipment.buyer}</p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">CIF Price</p>
                  <p className="text-xs font-bold text-slate-700">${shipment.cif_price.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">ETA</p>
                  <p className="text-xs font-bold text-slate-700">{shipment.eta}</p>
                </div>
                <div className="text-right">
                  <button className="text-pinnaxa-blue text-[10px] font-bold uppercase tracking-widest">View Details</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {shipments.length === 0 && (
          <div className="px-6 py-12 text-center text-slate-400">
            No shipments found. Start by adding a new one.
          </div>
        )}
      </div>

      {/* New Shipment Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8"
          >
            <h3 className="text-2xl font-bold text-slate-900 mb-6">Log New Shipment</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Product Name</label>
                  <input 
                    required
                    value={newShipment.product}
                    onChange={e => setNewShipment({...newShipment, product: e.target.value})}
                    type="text" className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Quantity</label>
                  <input 
                    required
                    value={newShipment.quantity}
                    onChange={e => setNewShipment({...newShipment, quantity: e.target.value})}
                    type="number" className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Container Size</label>
                  <select 
                    value={newShipment.container_size}
                    onChange={e => setNewShipment({...newShipment, container_size: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20"
                  >
                    <option>20ft</option>
                    <option>40ft</option>
                    <option>40ft HC</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">FOB Price ($)</label>
                  <input 
                    required
                    value={newShipment.fob_price}
                    onChange={e => setNewShipment({...newShipment, fob_price: e.target.value})}
                    type="number" className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">CIF Price ($)</label>
                  <input 
                    required
                    value={newShipment.cif_price}
                    onChange={e => setNewShipment({...newShipment, cif_price: e.target.value})}
                    type="number" className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Buyer Name</label>
                  <input 
                    required
                    value={newShipment.buyer}
                    onChange={e => setNewShipment({...newShipment, buyer: e.target.value})}
                    type="text" className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Expected Arrival (ETA)</label>
                  <input 
                    required
                    value={newShipment.eta}
                    onChange={e => setNewShipment({...newShipment, eta: e.target.value})}
                    type="date" className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-pinnaxa-blue/20" 
                  />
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
                  Log Shipment
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
