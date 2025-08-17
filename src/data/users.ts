import { Role } from '@/types/auth';

export interface LocalUser {
  id: string;
  name: string;
  email: string;
  password: string; // DEV ONLY
  role: Role;
}

export const USERS: LocalUser[] = [
  { id: '1', name: 'Admin',   email: 'admin@lab.local',   password: 'admin123',   role: 'admin' },
  { id: '2', name: 'Manager', email: 'manager@lab.local', password: 'manager123', role: 'manager' },
  { id: '3', name: 'Staff',   email: 'staff@lab.local',   password: 'staff123',   role: 'staff' },
  { id: '4', name: 'Client',  email: 'client@lab.local',  password: 'client123',  role: 'client' },
];
