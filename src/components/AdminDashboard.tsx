import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  ExternalLink, 
  Filter, 
  Download,
  ArrowLeft,
  Save,
  X,
  MapPin,
  Camera
} from 'lucide-react';
import { billboardAssets as initialAssets } from '../mockData';
import { BillboardAsset, AssetStatus, AssetType } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminDashboard({ onBack }: { onBack: () => void }) {
  const [assets, setAssets] = useState<BillboardAsset[]>(initialAssets);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<BillboardAsset | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<BillboardAsset>>({
    name: '',
    type: 'Billboard',
    status: 'Available',
    address: '',
    lat: -2.9761,
    lng: 104.7754,
    owner: '',
    dimensions: '',
    pricePerMonth: 0,
    expiryDate: new Date().toISOString().split('T')[0],
    lastInspection: new Date().toISOString().split('T')[0]
  });

  const filteredAssets = assets.filter(asset => 
    asset.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    asset.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (asset?: BillboardAsset) => {
    if (asset) {
      setEditingAsset(asset);
      setFormData(asset);
    } else {
      setEditingAsset(null);
      setFormData({
        id: `RK-PL-00${assets.length + 1}`,
        name: '',
        type: 'Billboard',
        status: 'Available',
        address: '',
        lat: -2.9761,
        lng: 104.7754,
        owner: '',
        dimensions: '',
        pricePerMonth: 0,
        expiryDate: new Date().toISOString().split('T')[0],
        lastInspection: new Date().toISOString().split('T')[0]
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAsset) {
      setAssets(assets.map(a => a.id === editingAsset.id ? (formData as BillboardAsset) : a));
    } else {
      setAssets([...assets, formData as BillboardAsset]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus aset ini?')) {
      setAssets(assets.filter(a => a.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      {/* Header Admin */}
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Admin Inventaris Aset</h1>
            <p className="text-xs text-gray-500">Kelola database reklame Kota Palembang</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all">
            <Download size={16} />
            Export CSV
          </button>
          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
          >
            <Plus size={16} />
            Tambah Aset Baru
          </button>
        </div>
      </header>

      <main className="p-8 max-w-7xl mx-auto">
        {/* Table Controls */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6 p-4 flex flex-wrap gap-4 items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Cari berdasarkan Nama atau ID Aset..." 
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button className="p-2 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50"><Filter size={18} /></button>
          </div>
        </div>

        {/* Assets Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest">ID / Nama Aset</th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest">Tipe</th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest">Harga / Bln</th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest">Masa Berlaku</th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredAssets.map((asset) => (
                <tr key={asset.id} className="hover:bg-gray-50 transition-all group">
                  <td className="px-6 py-4">
                    <p className="text-[10px] font-mono text-indigo-600 font-bold mb-0.5">{asset.id}</p>
                    <p className="text-sm font-bold text-gray-900">{asset.name}</p>
                    <p className="text-[10px] text-gray-400 truncate max-w-[200px]">{asset.address}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-semibold px-2 py-1 bg-gray-100 text-gray-600 rounded-md">
                      {asset.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "text-[10px] px-2 py-0.5 rounded-full font-bold uppercase",
                      asset.status === 'Active' ? "bg-emerald-100 text-emerald-700" :
                      asset.status === 'Maintenance' ? "bg-amber-100 text-amber-700" :
                      asset.status === 'Expired' ? "bg-rose-100 text-rose-700" : "bg-blue-100 text-blue-700"
                    )}>
                      {asset.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-gray-700">{formatCurrency(asset.pricePerMonth)}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs text-gray-600 font-medium">{asset.expiryDate}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleOpenModal(asset)}
                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" 
                        title="Edit"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(asset.id)}
                        className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all" 
                        title="Hapus"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredAssets.length === 0 && (
            <div className="py-20 text-center text-gray-400">
              <Search size={48} className="mx-auto mb-4 opacity-10" />
              <p>Tidak ada data aset yang ditemukan</p>
            </div>
          )}
        </div>
      </main>

      {/* Modal CRUD */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-2xl overflow-hidden relative z-10"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <h2 className="text-lg font-bold">{editingAsset ? 'Edit Data Reklame' : 'Registrasi Aset Baru'}</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Nama Titik / Lokasi</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none transition-all text-sm"
                      placeholder="Contoh: Simpang Charitas Mega LED"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Jenis Aset</label>
                    <select 
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none text-sm bg-white"
                      value={formData.type}
                      onChange={e => setFormData({...formData, type: e.target.value as AssetType})}
                    >
                      {['Billboard', 'LED', 'Megatron', 'Videotron', 'NeonBox'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Status</label>
                    <select 
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none text-sm bg-white"
                      value={formData.status}
                      onChange={e => setFormData({...formData, status: e.target.value as AssetStatus})}
                    >
                      {['Active', 'Maintenance', 'Expired', 'Available'].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Dimensi</label>
                    <input 
                      type="text" 
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none text-sm"
                      placeholder="Contoh: 4m x 8m"
                      value={formData.dimensions}
                      onChange={e => setFormData({...formData, dimensions: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Harga / Bulan</label>
                    <input 
                      type="number" 
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none text-sm"
                      value={formData.pricePerMonth}
                      onChange={e => setFormData({...formData, pricePerMonth: parseInt(e.target.value)})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Masa Berlaku Izin</label>
                    <input 
                      type="date" 
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none text-sm"
                      value={formData.expiryDate}
                      onChange={e => setFormData({...formData, expiryDate: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Penyewa / Owner</label>
                    <input 
                      type="text" 
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none text-sm"
                      placeholder="Nama PT atau Perwakilan"
                      value={formData.owner}
                      onChange={e => setFormData({...formData, owner: e.target.value})}
                    />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Alamat Lengkap</label>
                    <textarea 
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none text-sm min-h-[80px]"
                      placeholder="Detail jalan, kelurahan, kecamatan..."
                      value={formData.address}
                      onChange={e => setFormData({...formData, address: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Latitude</label>
                    <input 
                      type="number" step="any"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none text-sm"
                      value={formData.lat}
                      onChange={e => setFormData({...formData, lat: parseFloat(e.target.value)})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Longitude</label>
                    <input 
                      type="number" step="any"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none text-sm"
                      value={formData.lng}
                      onChange={e => setFormData({...formData, lng: parseFloat(e.target.value)})}
                    />
                  </div>
                </div>

                <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100 flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm text-indigo-600"><MapPin size={20} /></div>
                  <p className="text-xs text-indigo-700 font-medium">Tips: Gunakan koordinat Google Maps untuk presisi titik penanda di sistem monitoring.</p>
                </div>
              </form>

              <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-all"
                >
                  Batal
                </button>
                <button 
                  onClick={handleSave}
                  className="px-8 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center gap-2"
                >
                  <Save size={16} />
                  Simpan Data
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
