import { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@/context/AuthContext';

// ============================================
// COMPOSANT DE PROTECTION DE ROUTE (PERMISSIONS GRANULAIRES)
// ============================================
// Redirige vers /dashboard si l'utilisateur n'a pas accès au module
// Usage dans les routes : <RouteGuard module="finance">...</RouteGuard>
// ============================================

// Mapping des IDs de module utilisés dans les routes vers les IDs de permissions
const MODULE_TO_PERMISSION_MAP: Record<string, string> = {
  'dashboard': 'dashboard',
  'projects': 'chantiers',
  'chantiers': 'chantiers',
  'personnel': 'personnel',
  'suppliers': 'fournisseurs',
  'fournisseurs': 'fournisseurs',
  'clients': 'clients',
  'invoices': 'factures',
  'factures': 'factures',
  'finance': 'finance',
  'settings': 'settings'
};

interface RouteGuardProps {
  module: string;
  children: ReactNode;
}

export function RouteGuard({ module, children }: RouteGuardProps) {
  const { user } = useAuth();

  // Convertir l'ID du module en ID de permission
  const requiredPermission = MODULE_TO_PERMISSION_MAP[module] || module;

  // Vérifier si l'utilisateur a la permission requise
  const hasAccess = user.permissions.includes(requiredPermission);

  // Si pas d'accès, rediriger vers le dashboard
  if (!hasAccess) {
    console.warn(`🚫 Accès refusé au module "${module}" (permission: "${requiredPermission}")`);
    return <Navigate to="/dashboard" replace />;
  }

  // Sinon, afficher la page
  return <>{children}</>;
}