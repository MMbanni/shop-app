export type LoginEntry = {
  id: number;
  userId: number | null;
  email: string;
  ipAddress: string;
  outcome: string;
  occurredAt: string;
};

export type ActivityEntry = {
  id: number; 
  actorId: number | null; 
  actorName: string; 
  action: string;
  targetType: string; 
  targetId: number; 
  field: string;
  oldValue: string | null; 
  newValue: string | null; 
  occurredAt: string;
};