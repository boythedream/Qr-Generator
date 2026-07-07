export interface QRSettings {
    size: number;
    foreground: string;
    background: string;
  }
  
  export interface QRHistoryItem {
    id: string;
    url: string;
    createdAt: number;
  }