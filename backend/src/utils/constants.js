// Central place for Firestore collection names so a typo never causes
// a silent "collection not found" bug spread across multiple files.

export const COLLECTIONS = {
  USERS: 'users',
  CLASSROOMS: 'classrooms',
  ENERGY_LOGS: 'energy_logs',
  OCCUPANCY_LOGS: 'occupancy_logs',
  SYSTEM_LOGS: 'system_logs',
};

// Rough estimate used to convert energy units (kWh) into money saved.
// Change this to match your local electricity board's tariff (INR/unit).
export const ELECTRICITY_RATE_PER_UNIT = 8; // INR per kWh unit

export const USER_ROLES = {
  ADMIN: 'admin',
  TEACHER: 'teacher',
  VIEWER: 'viewer',
};
