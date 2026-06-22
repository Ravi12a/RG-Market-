export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  thumbnailUrl: string;
  fileUrl?: string; // Admin side would have this
}

export interface Order {
  id: string;
  userId: string;
  productId: string;
  productTitle: string;
  amount: number;
  utrNumber: string;
  paymentStatus: 'pending' | 'confirmed' | 'rejected';
  accessGranted: boolean;
  createdAt: any; // Firebase Timestamp
  screenshotUrl?: string;
  fileUrl?: string; // Populated when accessGranted is true
  thumbnailUrl?: string; // For Dashboard if needed
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  createdAt: any;
  read: boolean;
}
