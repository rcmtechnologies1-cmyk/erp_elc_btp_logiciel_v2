import { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import type { User } from '@/types';

// ============================================
// INTERFACES TYPESCRIPT
// ============================================

interface UserFormProps {
  initialValues?: Partial<User> | null;
  onSubmit: (data: Omit<User, 'id'>) => void;
  onCancel: () => void;
}

// ============================================
// CONSTANTES - MODULES DISPONIBLES
// ============================================

interface ModuleOption {
  id: string;
  label: string;
  description: string;
}

const AVAILABLE_MODULES: ModuleOption[] = [
  {
    id: 'dashboard',
    label: 'Tableau de bord',
    description: 'Vue d\'ensemble et statistiques'
  },
  {
    id: 'chantiers',
    label: 'Chantiers',
    description: 'Gestion des projets et chantiers'
  },
  {
    id: 'personnel',
    label: 'Personnel',
    description: 'Gestion des employés et salaires'
  },
  {
    id: 'fournisseurs',
    label: 'Fournisseurs',
    description: 'Gestion des fournisseurs et dettes'
  },
  {
    id: 'clients',
    label: 'Clients',
    description: 'Gestion des clients'
  },
  {
    id: 'factures',
    label: 'Factures',
    description: 'Facturation clients'
  },
  {
    id: 'finance',
    label: 'Finance',
    description: 'Trésorerie et comptabilité'
  },
  {
    id: 'settings',
    label: 'Paramètres',
    description: 'Configuration et utilisateurs'
  }
];

// ============================================
// COMPOSANT USERFORM (DUMB)
// Formulaire de création/édition d'utilisateur
// ============================================

export function UserForm({ initialValues, onSubmit, onCancel }: UserFormProps) {
  // ============================================
  // ÉTAT LOCAL
  // ============================================

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    status: 'ACTIF' as User['status']
  });

  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]); // ✅ Aucune permission par défaut
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ============================================
  // EFFET: Pré-remplissage en mode édition
  // ============================================

  useEffect(() => {
    if (initialValues) {
      setFormData({
        name: initialValues.name || '',
        email: initialValues.email || '',
        password: initialValues.password || '',
        status: initialValues.status || 'ACTIF'
      });
      
      // Pré-cocher les permissions existantes
      if (initialValues.permissions && initialValues.permissions.length > 0) {
        setSelectedPermissions(initialValues.permissions);
      } else {
        setSelectedPermissions([]); // ✅ Aucune permission par défaut
      }
    }
  }, [initialValues]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Nettoyer l'erreur du champ modifié
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handlePermissionToggle = (moduleId: string) => {
    setSelectedPermissions(prev => {
      // ✅ Tous les modules sont activables/désactivables librement
      if (prev.includes(moduleId)) {
        return prev.filter(id => id !== moduleId);
      } else {
        return [...prev, moduleId];
      }
    });
  };

  const handleSelectAll = () => {
    setSelectedPermissions(AVAILABLE_MODULES.map(m => m.id));
  };

  const handleDeselectAll = () => {
    setSelectedPermissions([]); // ✅ Tout décocher, y compris le dashboard
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Le nom complet est requis';
    }

    if (!formData.email.trim()) {
      newErrors.email = "L'email est requis";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }

    if (!formData.password.trim() && !initialValues) {
      newErrors.password = 'Le mot de passe est requis';
    } else if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
    }

    if (selectedPermissions.length === 0) {
      newErrors.permissions = 'Au moins un accès doit être sélectionné';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    // Générer les initiales à partir du nom
    const nameParts = formData.name.trim().split(' ');
    const initials = nameParts
      .map(part => part.charAt(0).toUpperCase())
      .join('')
      .slice(0, 2);

    onSubmit({
      ...formData,
      initials,
      permissions: selectedPermissions
    });
  };

  // ============================================
  // RENDER
  // ============================================

  const allSelected = selectedPermissions.length === AVAILABLE_MODULES.length;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Nom complet */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-[#111827] mb-2">
          Nom Complet <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          type="text"
          value={formData.name}
          onChange={(e) => handleChange('name', e.target.value)}
          className={`
            w-full px-4 py-2.5 rounded-lg border transition-colors
            ${errors.name 
              ? 'border-red-300 focus:border-red-500 focus:ring-red-200' 
              : 'border-[#E5E7EB] focus:border-[#4F46E5] focus:ring-[#E0E7FF]'
            }
            focus:outline-none focus:ring-2
          `}
          placeholder="Ex: Marie Dupont"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600">{errors.name}</p>
        )}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-[#111827] mb-2">
          Email <span className="text-red-500">*</span>
        </label>
        <input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => handleChange('email', e.target.value)}
          className={`
            w-full px-4 py-2.5 rounded-lg border transition-colors
            ${errors.email 
              ? 'border-red-300 focus:border-red-500 focus:ring-red-200' 
              : 'border-[#E5E7EB] focus:border-[#4F46E5] focus:ring-[#E0E7FF]'
            }
            focus:outline-none focus:ring-2
          `}
          placeholder="utilisateur@elcbtp.com"
        />
        {errors.email && (
          <p className="mt-1 text-sm text-red-600">{errors.email}</p>
        )}
      </div>

      {/* Mot de passe */}
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-[#111827] mb-2">
          Mot de passe {!initialValues && <span className="text-red-500">*</span>}
        </label>
        <input
          id="password"
          type="password"
          value={formData.password}
          onChange={(e) => handleChange('password', e.target.value)}
          className={`
            w-full px-4 py-2.5 rounded-lg border transition-colors
            ${errors.password 
              ? 'border-red-300 focus:border-red-500 focus:ring-red-200' 
              : 'border-[#E5E7EB] focus:border-[#4F46E5] focus:ring-[#E0E7FF]'
            }
            focus:outline-none focus:ring-2
          `}
          placeholder={initialValues ? 'Laisser vide pour ne pas modifier' : 'Minimum 6 caractères'}
        />
        {errors.password && (
          <p className="mt-1 text-sm text-red-600">{errors.password}</p>
        )}
      </div>

      {/* Statut */}
      <div>
        <label htmlFor="status" className="block text-sm font-medium text-[#111827] mb-2">
          Statut <span className="text-red-500">*</span>
        </label>
        <select
          id="status"
          value={formData.status}
          onChange={(e) => handleChange('status', e.target.value)}
          className="w-full px-4 py-2.5 rounded-lg border border-[#E5E7EB] focus:border-[#4F46E5] focus:ring-2 focus:ring-[#E0E7FF] focus:outline-none transition-colors"
        >
          <option value="ACTIF">Actif</option>
          <option value="INACTIF">Inactif</option>
        </select>
      </div>

      {/* Section Permissions */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="block text-sm font-medium text-[#111827]">
            Accès & Permissions <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={allSelected ? handleDeselectAll : handleSelectAll}
              className="text-xs text-[#4F46E5] hover:text-[#4338CA] font-medium transition-colors"
            >
              {allSelected ? 'Tout décocher' : 'Tout cocher'}
            </button>
          </div>
        </div>

        <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-4">
          <p className="text-xs text-[#6B7280] mb-4">
            Sélectionnez les modules auxquels cet utilisateur aura accès
          </p>

          <div className="space-y-2">
            {AVAILABLE_MODULES.map((module) => {
              const isSelected = selectedPermissions.includes(module.id);

              return (
                <label
                  key={module.id}
                  className={`
                    flex items-start gap-3 p-3 rounded-lg border-2 transition-all cursor-pointer
                    ${isSelected 
                      ? 'bg-[#EEF2FF] border-[#4F46E5]' 
                      : 'bg-white border-[#E5E7EB] hover:border-[#D1D5DB]'
                    }
                  `}
                >
                  <div className="flex items-center h-5">
                    <div className={`
                      w-5 h-5 rounded border-2 flex items-center justify-center transition-colors
                      ${isSelected 
                        ? 'bg-[#4F46E5] border-[#4F46E5]' 
                        : 'bg-white border-[#D1D5DB]'
                      }
                    `}>
                      {isSelected && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                    </div>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handlePermissionToggle(module.id)}
                      className="sr-only"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[#111827] mb-0.5">
                      {module.label}
                    </div>
                    <div className="text-xs text-[#6B7280]">
                      {module.description}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          {errors.permissions && (
            <p className="mt-2 text-sm text-red-600">{errors.permissions}</p>
          )}
        </div>

        <p className="mt-2 text-xs text-[#6B7280]">
          💡 Sélectionnez les modules selon les besoins de l'utilisateur
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4 border-t border-[#E5E7EB]">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2.5 border border-[#E5E7EB] text-[#6B7280] rounded-lg hover:bg-[#F9FAFB] transition-colors"
        >
          Annuler
        </button>
        <button
          type="submit"
          className="flex-1 px-4 py-2.5 bg-[#4F46E5] text-white rounded-lg hover:bg-[#4338CA] transition-colors"
        >
          {initialValues ? 'Modifier' : 'Créer'}
        </button>
      </div>
    </form>
  );
}