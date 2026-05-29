export interface Vehicle {
  carNum: string;  // Format: GJ01AB1234 (uppercase, no spaces)
  name: string;    // Owner's full name
  mobile: string;  // 10-digit mobile number
  flat: string;    // Flat / House number (e.g., A-101)
  vehicleType: '2-Wheeler' | '4-Wheeler'; // Type of vehicle
  timestamp?: number; // Time of registration for sorting
}

export type TabType = 'search' | 'add' | 'pins';
export type UserRole = 'admin' | 'member';

export interface UserSession {
  role: UserRole;
  flat?: string; // only defined if role is 'member'
}
