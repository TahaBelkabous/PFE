export const isAdmin = (role) => role === 'admin';
export const isSecretaire = (role) => role === 'secretaire';
export const isMedecin = (role) => role === 'medecin';

export const canManagePatients = (role) => isAdmin(role) || isSecretaire(role);
export const canManagePlanning = (role) => isAdmin(role) || isSecretaire(role);
export const canManageMedecinProfiles = (role) => isAdmin(role);
export const canManageFacturation = (role) => isAdmin(role) || isSecretaire(role);
export const canManageUsers = (role) => isAdmin(role);
