export type Role = 'admin' | 'manager' | 'staff' | 'client';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}
