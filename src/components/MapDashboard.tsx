import React, { useState, useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Filter, 
  MapPin, 
  Info, 
  Calendar, 
  Clock, 
  DollarSign, 
  Layout, 
  MoreVertical,
  X,
  ChevronRight,
  Monitor,
  Maximize2,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  Settings
} from 'lucide-react';
import { billboardAssets } from '../mockData';
import { BillboardAsset, AssetStatus, AssetType } from '../types';
import { cn, formatCurrency, formatDate } from '../lib/utils';

// Fix Leaflet marker icon issue
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom Marker Icons based on status
const getStatusColor = (status: AssetStatus) => {
  switch (status) {
    case 'Active': return '#10b981'; // Green
    case 'Maintenance': return '#f59e0b'; // Amber
    case 'Expired': return '#ef4444'; // Red
    case 'Available': return '#3b82f6'; // Blue
    default: return '#6b7280';
  }
};

const getAssetIconChar = (type: AssetType) => {
  switch (type) {
    case 'Billboard': return 'B';
    case 'LED': return 'L';
    case 'Megatron': return 'M';
    case 'Videotron': return 'V';
    case 'NeonBox': return 'N';
    default: return 'A';
  }
};

const createCustomIcon = (status: AssetStatus, type: AssetType) => {
  const color = getStatusColor(status);
  const char = getAssetIconChar(type);
  
  return L.divIcon({
    className: 'custom-div-icon',
    html: `
      <div style="
        background-color: ${color}; 
        width: 22px; 
        height: 22px; 
        border: 2px solid white; 
        border-radius: 6px; 
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 10px;
        font-weight: 800;
        font-family: inherit;
      ">
        ${char}
      </div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
};

function ChangeMapView({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  
  useEffect(() => {
    if (!center || isNaN(center[0]) || isNaN(center[1])) return;
    
    // Ensure map is ready and coordinates are valid before flying
    const target: L.LatLngExpression = [center[0], center[1]];
    
    try {
      map.flyTo(target, zoom, {
        duration: 1.5,
        easeLinearity: 0.25,
        animate: true
      });
    } catch (err) {
      console.warn('Map animation failed:', err);
      // Fallback to setView if flyTo fails
      map.setView(target, zoom);
    }
  }, [center[0], center[1], zoom, map]);

  return null;
}

export default function MapDashboard({ onOpenAdmin }: { onOpenAdmin: () => void }) {
  const [selectedAsset, setSelectedAsset] = useState<BillboardAsset | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<AssetStatus | 'All'>('All');
  const [mapCenter, setMapCenter] = useState<[number, number]>([-2.9761, 104.7754]);
  const [mapZoom, setMapZoom] = useState(13);
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(true);

  const filteredAssets = useMemo(() => {
    return billboardAssets.filter(asset => {
      const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          asset.address.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'All' || asset.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, filterStatus]);

  const stats = useMemo(() => ({
    total: billboardAssets.length,
    active: billboardAssets.filter(a => a.status === 'Active').length,
    maintenance: billboardAssets.filter(a => a.status === 'Maintenance').length,
    expired: billboardAssets.filter(a => a.status === 'Expired').length,
    available: billboardAssets.filter(a => a.status === 'Available').length,
  }), []);

  const handleAssetSelect = (asset: BillboardAsset) => {
    setSelectedAsset(asset);
    setMapCenter([asset.lat, asset.lng]);
    setMapZoom(16); // Zoom in when selected
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans overflow-hidden text-gray-900 border-none">
      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Left Overlay Controls (Collapsible) */}
        <div className="absolute top-4 left-4 z-[1001] flex flex-col gap-3 transition-all duration-300 pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto">
            <button 
              onClick={() => setIsLeftPanelOpen(!isLeftPanelOpen)}
              className="w-10 h-10 bg-white rounded-xl shadow-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:text-indigo-600 transition-all hover:scale-105 active:scale-95"
              title={isLeftPanelOpen ? "Tutup Panel" : "Buka Panel"}
            >
              {isLeftPanelOpen ? <X size={20} /> : <Layout size={20} />}
            </button>
            <button 
              onClick={onOpenAdmin}
              className="w-10 h-10 bg-white rounded-xl shadow-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:text-indigo-600 transition-all hover:scale-105 active:scale-95"
              title="Dashboard Admin"
            >
              <Settings size={20} />
            </button>
            {!isLeftPanelOpen && (
              <div className="bg-indigo-600 px-3 py-2 rounded-lg shadow-lg text-white text-xs font-bold animate-in fade-in slide-in-from-left-2">
                SIRKO Palembang
              </div>
            )}
          </div>

          <AnimatePresence>
            {isLeftPanelOpen && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="w-64 flex flex-col gap-3 pointer-events-auto"
              >
                {/* Search Card */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-3">
                  <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-50">
                    <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">S</div>
                    <span className="font-bold text-sm tracking-tight">SIRKO Panel</span>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search size={14} className="text-gray-400" />
                    </div>
                    <input 
                      type="text" 
                      className="block w-full pl-9 pr-3 py-1.5 border border-gray-200 rounded-lg leading-5 bg-gray-50 text-xs placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all" 
                      placeholder="Cari Aset..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  
                  <div className="flex flex-wrap gap-1 mt-3">
                    {(['All', 'Active', 'Maintenance', 'Expired', 'Available'] as const).map(status => (
                      <button
                        key={status}
                        onClick={() => setFilterStatus(status)}
                        className={cn(
                          "px-1.5 py-0.5 rounded text-[8px] font-bold uppercase transition-all border",
                          filterStatus === status 
                            ? "bg-indigo-600 border-indigo-600 text-white" 
                            : "bg-gray-50 border-gray-100 text-gray-500 hover:bg-gray-100"
                        )}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stats Overview */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                  <div className="p-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                        <p className="text-[8px] font-bold text-gray-400 uppercase mb-0.5">Aktif</p>
                        <p className="text-sm font-bold text-emerald-600">{stats.active}</p>
                      </div>
                      <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                        <p className="text-[8px] font-bold text-gray-400 uppercase mb-0.5">Tersedia</p>
                        <p className="text-sm font-bold text-blue-600">{stats.available}</p>
                      </div>
                      <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                        <p className="text-[8px] font-bold text-gray-400 uppercase mb-0.5">Maint.</p>
                        <p className="text-sm font-bold text-amber-600">{stats.maintenance}</p>
                      </div>
                      <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                        <p className="text-[8px] font-bold text-gray-400 uppercase mb-0.5">Expired</p>
                        <p className="text-sm font-bold text-rose-600">{stats.expired}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick List */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden flex flex-col max-h-[50vh]">
                  <div className="bg-gray-50 px-3 py-2 border-b border-gray-200 flex justify-between items-center">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Aset ({filteredAssets.length})</span>
                  </div>
                  <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
                    {filteredAssets.map(asset => (
                      <button
                        key={asset.id}
                        onClick={() => handleAssetSelect(asset)}
                        className={cn(
                          "w-full text-left p-2 rounded-lg text-[11px] transition-all",
                          selectedAsset?.id === asset.id 
                            ? "bg-indigo-50 text-indigo-700 font-bold border-l-2 border-indigo-600" 
                            : "hover:bg-gray-50 text-gray-600 font-medium"
                        )}
                      >
                        <div className="truncate pr-1">{asset.name}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Map Visualization Area */}
        <main className="flex-1 bg-gray-200 relative z-0">
          <MapContainer 
            center={mapCenter} 
            zoom={13} 
            scrollWheelZoom={true}
            zoomControl={false}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            <ChangeMapView center={mapCenter} zoom={mapZoom} />
            
            {filteredAssets.map(asset => (
              <Marker 
                key={asset.id} 
                position={[asset.lat, asset.lng]} 
                eventHandlers={{
                  click: () => handleAssetSelect(asset),
                }}
                icon={createCustomIcon(asset.status, asset.type)}
              >
                <Popup className="sirko-popup">
                  <div className="p-1">
                    <p className="text-[10px] font-bold text-gray-400 mb-0.5">{asset.id}</p>
                    <h4 className="font-bold text-sm text-gray-900 leading-tight mb-1">{asset.name}</h4>
                    <button 
                      onClick={() => handleAssetSelect(asset)}
                      className="w-full bg-indigo-600 text-white text-[10px] font-bold py-1.5 rounded mt-1"
                    >
                      Buka Detail
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Legend - Wide Horizontal */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur px-6 py-3 rounded-2xl border border-gray-200 shadow-xl z-[1000] flex items-center gap-6">
            <div className="flex gap-4 items-center">
              {[
                { label: 'Aktif', color: 'bg-emerald-500' },
                { label: 'Maint.', color: 'bg-amber-500' },
                { label: 'Expired', color: 'bg-rose-500' },
                { label: 'Tersedia', color: 'bg-blue-500' }
              ].map(item => (
                <div key={item.label} className="flex items-center gap-1.5">
                  <div className={cn("w-2 h-2 rounded-full", item.color)} />
                  <span className="text-[9px] font-bold text-gray-500 uppercase whitespace-nowrap">{item.label}</span>
                </div>
              ))}
            </div>
            
            <div className="w-px h-4 bg-gray-200" />
            
            <div className="flex gap-4 items-center overflow-x-auto no-scrollbar">
              {[
                { label: 'Billboard', char: 'B' },
                { label: 'LED', char: 'L' },
                { label: 'Megatron', char: 'M' },
                { label: 'Videotron', char: 'V' },
                { label: 'NeonBox', char: 'N' }
              ].map(item => (
                <div key={item.label} className="flex items-center gap-1.5">
                  <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 w-4 h-4 flex items-center justify-center rounded border border-indigo-100">{item.char}</span>
                  <span className="text-[9px] font-medium text-gray-500 whitespace-nowrap">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* Right Sidebar Detail Panel */}
        <AnimatePresence>
          {selectedAsset && (
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-72 bg-white border-l border-gray-200 flex flex-col z-[1002] shadow-2xl relative"
              id="detail-panel"
            >
              <div className="p-5 border-b border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <span className={cn(
                    "px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider",
                    selectedAsset.status === 'Active' ? "bg-emerald-100 text-emerald-700" :
                    selectedAsset.status === 'Maintenance' ? "bg-amber-100 text-amber-700" :
                    selectedAsset.status === 'Expired' ? "bg-rose-100 text-rose-700" : "bg-blue-100 text-blue-700"
                  )}>
                    {selectedAsset.status}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-gray-400">Aktualisasi: Baru saja</span>
                    <button onClick={() => setSelectedAsset(null)} className="p-1 hover:bg-gray-100 rounded transition-colors text-gray-400">
                      <X size={16} />
                    </button>
                  </div>
                </div>
                <h2 className="text-xl font-bold text-gray-900 leading-tight">{selectedAsset.name}</h2>
                <p className="text-xs text-gray-400 font-mono mt-1">ID: {selectedAsset.id}</p>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-7">
                <section>
                  <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Foto Aset</h3>
                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shadow-sm relative group">
                    {selectedAsset.imageUrl ? (
                      <img 
                        src={selectedAsset.imageUrl} 
                        alt={selectedAsset.name} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 gap-2">
                        <ImageIcon size={24} />
                        <span className="text-[10px] font-medium">Tidak ada foto</span>
                      </div>
                    )}
                  </div>
                </section>

                <section>
                  <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Detail Properti</h3>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-gray-400 mb-0.5">Jenis</p>
                      <p className="font-semibold text-gray-800">{selectedAsset.type}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 mb-0.5">Dimensi</p>
                      <p className="font-semibold text-gray-800">{selectedAsset.dimensions}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-gray-400 mb-0.5">Lokasi</p>
                      <p className="font-medium text-gray-600 italic leading-relaxed">{selectedAsset.address}</p>
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Informasi Perizinan</h3>
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-3 shadow-sm">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Masa Berlaku</span>
                      <span className="font-medium text-gray-900">{formatDate(selectedAsset.expiryDate)}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: '75%' }}></div>
                    </div>
                    <p className="text-[10px] text-right text-gray-400 italic">Sisa: 142 Hari</p>
                  </div>
                </section>

                <section>
                  <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Penyewa Saat Ini</h3>
                  <div className="flex items-center space-x-3 p-3 bg-indigo-50/30 rounded-xl border border-indigo-100/50">
                    <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                      {selectedAsset.owner.substring(0, 2)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-900">{selectedAsset.owner}</p>
                      <p className="text-[10px] text-gray-500">Harga: {formatCurrency(selectedAsset.pricePerMonth)}/bln</p>
                    </div>
                  </div>
                </section>
              </div>

              <div className="p-5 bg-gray-50 border-t border-gray-200 flex space-x-2">
                <button className="flex-1 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100">
                  Edit Data Aset
                </button>
                <button className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-white text-gray-500 hover:text-gray-700 transition-all">
                  <Maximize2 size={18} />
                </button>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
