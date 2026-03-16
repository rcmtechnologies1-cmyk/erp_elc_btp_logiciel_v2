import { ReactNode } from 'react';
import { useAuth } from '@/context/AuthContext';

// ============================================
// COMPOSANT DE RESTRICTION PAR PERMISSIONS (RBAC)
// ============================================
// Masque le contenu si l'utilisateur n'a pas les permissions requises
// Usage : <RoleGuard allowedPermissions={['settings']}>...</RoleGuard>
// 
// Pour rétrocompatibilité avec l'ancien système :
// Usage : <RoleGuard allowedRoles={['ADMIN', 'DIRECTEUR']}>...</RoleGuard>
// ============================================

interface RoleGuardProps {
  allowedRoles?: string[]; // ⚠️ DEPRECATED - Pour rétrocompatibilité
  allowedPermissions?: string[]; // ✨ NOUVEAU - Système de permissions granulaires
  children: ReactNode;
  fallback?: ReactNode; // Contenu alternatif (optionnel)
}

export function RoleGuard({ allowedRoles, allowedPermissions, children, fallback = null }: RoleGuardProps) {
  const { user } = useAuth();

  // ✨ NOUVEAU SYSTÈME : Vérifier les permissions granulaires
  if (allowedPermissions) {
    const hasPermission = allowedPermissions.some(permission => 
      user.permissions.includes(permission)
    );

    if (!hasPermission) {
      return <>{fallback}</>;
    }

    return <>{children}</>;
  }

  // ⚠️ ANCIEN SYSTÈME (RÉTROCOMPATIBILITÉ) : Vérifier par rôle
  // Si allowedRoles est spécifié, on vérifie les permissions "settings"
  // car seuls ADMIN et DIRECTEUR ont accès aux paramètres
  if (allowedRoles) {
    // Conversion des rôles en permissions
    // ADMIN et DIRECTEUR ont accès à 'settings'
    const hasSettingsAccess = user.permissions.includes('settings');

    if (!hasSettingsAccess) {
      return <>{fallback}</>;
    }

    return <>{children}</>;
  }

  // Par défaut, afficher le contenu (pas de restriction)
  return <>{children}</>;
}
