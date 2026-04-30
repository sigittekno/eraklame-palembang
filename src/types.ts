export type AssetStatus = 'Active' | 'Maintenance' | 'Expired' | 'Available';
export type AssetType = 'Billboard' | 'LED' | 'Megatron' | 'Videotron' | 'NeonBox';

export interface BillboardAsset {
  id: string;
  name: string;
  type: AssetType;
  status: AssetStatus;
  address: string;
  lat: number;
  lng: number;
  owner: string;
  dimensions: string;
  expiryDate: string;
  lastInspection: string;
  pricePerMonth: number;
  imageUrl?: string;
}

export interface DashboardStats {
  totalAssets: number;
  activeAssets: number;
  maintenanceAssets: number;
  expiredAssets: number;
}
