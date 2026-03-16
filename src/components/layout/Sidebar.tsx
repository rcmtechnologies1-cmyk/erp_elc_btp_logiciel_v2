import { Building2, LogOut, X, LayoutDashboard, Hammer, Users, FileText, DollarSign, Settings, UserCog, Truck } from 'lucide-react';
import { NavLink } from 'react-router';
import type { MenuItem, User } from '@/types';

// Mapping des IDs de menu vers les routes
const routeMap: Record<string, string> = {
  dashboard: '/dashboard',
  chantiers: '/chantiers',
  personnel: '/personnel',
  fournisseurs: '/fournisseurs',
  clients: '/clients',
  factures: '/factures',
  finance: '/finance',
  settings: '/parametres'
};

// Mapping des icônes
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Hammer,
  UserCog,
  Truck,
  Users,
  FileText,
  DollarSign,
  Settings
};

interface SidebarProps {
  user: User;
  menuItems: MenuItem[];
  onLogout: () => void;
  onClose?: () => void;
  isMobile?: boolean;
}

export function Sidebar({ user, menuItems, onLogout, onClose, isMobile = false }: SidebarProps) {
  // ✨ Filtrer les items de menu selon les permissions de l'utilisateur
  const accessibleMenuItems = menuItems.filter(item => 
    user.permissions.includes(item.id)
  );

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-lg flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-gray-900">ELC BTP</h1>
            <p className="text-xs text-gray-500">Gestion</p>
          </div>
        </div>
        {isMobile && onClose && (
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Fermer le menu"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-1">
          {accessibleMenuItems.map((item) => {
            const Icon = iconMap[item.icon] || LayoutDashboard;
            const route = routeMap[item.id] || '/';

            return (
              <NavLink
                key={item.id}
                to={route}
                onClick={isMobile ? onClose : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-600 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* User Profile + Logout */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
            <span className="text-sm font-medium text-indigo-700">{user.initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
            <p className="text-xs text-gray-500 truncate">{user.email}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}
