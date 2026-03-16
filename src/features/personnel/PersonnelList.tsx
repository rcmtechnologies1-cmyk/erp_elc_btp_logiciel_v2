import { useState, useMemo } from 'react';
import { Plus, Search, Phone, Users } from 'lucide-react';
import { Link } from 'react-router';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { EmployeeForm } from './components/EmployeeForm';
import { toast } from '@/lib/toast';
import type { Employee, Transaction } from '@/types';

// ============================================
// INTERFACES
// ============================================

interface PersonnelListProps {
  employees: Employee[];
  onAddEmployee: (employee: Employee) => void;
  onUpdateEmployee: (employee: Employee) => void;
  onDeleteEmployee: (employeeId: string) => void;
  onAddTransaction: (transaction: Transaction) => void;
}

// ============================================
// COMPOSANT LISTE DU PERSONNEL (SMART)
// Gère l'affichage, la recherche et la création
// + Gestion des avances sur salaire
// ============================================

export function PersonnelList({ employees, onAddEmployee, onUpdateEmployee, onDeleteEmployee, onAddTransaction }: PersonnelListProps) {
  // ============================================
  // ÉTAT LOCAL
  // ============================================
  
  // Terme de recherche pour filtrer les employés
  const [searchTerm, setSearchTerm] = useState('');
  
  // État pour gérer l'ouverture/fermeture de la modal
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ✨ ÉTATS POUR LE CRUD
  const [itemToEdit, setItemToEdit] = useState<Employee | null>(null);
  const [itemToDelete, setItemToDelete] = useState<Employee | null>(null);

  // ✨ ÉTATS POUR LES AVANCES
  const [isAdvanceModalOpen, setIsAdvanceModalOpen] = useState(false);
  const [employeeForAdvance, setEmployeeForAdvance] = useState<Employee | null>(null);

  // ============================================
  // CALCUL DÉRIVÉ : Employés filtrés
  // ============================================
  
  const filteredEmployees = useMemo(() => {
    // ✅ Protection contre employees undefined
    if (!employees || !Array.isArray(employees)) {
      return [];
    }

    if (!searchTerm.trim()) {
      return employees;
    }

    const term = searchTerm.toLowerCase();
    
    return employees.filter(employee => 
      employee.fullName.toLowerCase().includes(term) ||
      employee.role.toLowerCase().includes(term) ||
      employee.phone.toLowerCase().includes(term)
    );
  }, [employees, searchTerm]);

  // ============================================
  // HANDLERS - CRUD
  // ============================================

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setItemToEdit(null);
  };

  const handleCreateEmployee = (employeeData: Omit<Employee, 'id'>) => {
    const newId = `EMP-${String(employees.length + 1).padStart(3, '0')}`;
    const newEmployee: Employee = {
      ...employeeData,
      id: newId
    };

    onAddEmployee(newEmployee);
    setIsModalOpen(false);
    toast.success('Employé ajouté avec succès');
  };

  const handleEdit = (employee: Employee) => {
    setItemToEdit(employee);
    setIsModalOpen(true);
  };

  const handleUpdateEmployee = (employeeData: Omit<Employee, 'id'>) => {
    if (!itemToEdit) return;

    const updatedEmployee: Employee = {
      ...employeeData,
      id: itemToEdit.id
    };

    onUpdateEmployee(updatedEmployee);

    setIsModalOpen(false);
    setItemToEdit(null);
    toast.success('Employé modifié avec succès');
  };

  const handleSubmit = (employeeData: Omit<Employee, 'id'>) => {
    if (itemToEdit) {
      handleUpdateEmployee(employeeData);
    } else {
      handleCreateEmployee(employeeData);
    }
  };

  const handleDeleteClick = (employee: Employee) => {
    setItemToDelete(employee);
  };

  const handleConfirmDelete = () => {
    if (!itemToDelete) return;

    onDeleteEmployee(itemToDelete.id);

    setItemToDelete(null);
    toast.success('Employé supprimé avec succès');
  };

  const handleCancelDelete = () => {
    setItemToDelete(null);
  };

  // ============================================
  // HANDLERS - AVANCES SUR SALAIRE
  // ============================================

  const handleAdvanceClick = (employee: Employee) => {
    setEmployeeForAdvance(employee);
    setIsAdvanceModalOpen(true);
  };

  const handleCloseAdvanceModal = () => {
    setIsAdvanceModalOpen(false);
    setEmployeeForAdvance(null);
  };

  const handleSubmitAdvance = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!employeeForAdvance || !onAddTransaction) return;

    const formData = new FormData(e.currentTarget);
    const amount = Number(formData.get('amount'));
    const date = formData.get('date') as string;

    // Créer une transaction de dépense pour l'avance
    const transaction: Transaction = {
      id: `TRX-ADV-${Date.now()}`,
      projectId: 'GENERAL', // Projet "Frais généraux"
      date,
      description: `Avance sur salaire - ${employeeForAdvance.fullName}`,
      amount,
      type: 'DEPENSE',
      paymentMethod: 'Espèces'
    };

    onAddTransaction(transaction);
    handleCloseAdvanceModal();
    toast.success(`Avance de ${formatAmount(amount)} FCFA accordée à ${employeeForAdvance.fullName}`);
  };

  // ============================================
  // FONCTIONS UTILITAIRES
  // ============================================
  
  const formatAmount = (amount: number): string => {
    return new Intl.NumberFormat('fr-FR').format(amount);
  };

  // ============================================
  // BADGE DE STATUT
  // ============================================
  
  const getStatusBadge = (status: 'ACTIF' | 'INACTIF') => {
    const statusConfig = {
      'ACTIF': { color: '#10B981', bgColor: '#ECFDF5', label: 'Actif', icon: '✅' },
      'INACTIF': { color: '#EF4444', bgColor: '#FEF2F2', label: 'Inactif', icon: '⏸️' }
    };

    const config = statusConfig[status];

    return (
      <span 
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium"
        style={{ 
          backgroundColor: config.bgColor,
          color: config.color
        }}
      >
        <span>{config.icon}</span>
        <span>{config.label}</span>
      </span>
    );
  };

  // ============================================
  // BADGE DE RÔLE
  // ============================================
  
  const getRoleBadge = (role: string) => {
    return (
      <span 
        className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium"
        style={{ 
          backgroundColor: '#F3F4F6',
          color: '#6B7280'
        }}
      >
        {role}
      </span>
    );
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 
              className="text-2xl sm:text-3xl font-semibold mb-2"
              style={{ color: '#111827' }}
            >
              Personnel & Ouvriers
            </h1>
            <p className="text-sm" style={{ color: '#6B7280' }}>
              Gérez votre équipe et les taux journaliers
            </p>
          </div>

          <button
            onClick={handleOpenModal}
            className="flex items-center justify-center gap-2 px-5 py-2.5 text-white transition-all hover:opacity-90 w-full sm:w-auto"
            style={{ 
              backgroundColor: '#4F46E5',
              borderRadius: '8px'
            }}
          >
            <Plus className="w-5 h-5" />
            <span className="font-medium">Ajouter un employé</span>
          </button>
        </div>

        {/* Barre de recherche */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="w-5 h-5" style={{ color: '#9CA3AF' }} />
          </div>
          <input
            type="text"
            placeholder="Rechercher un employé..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all text-sm"
            style={{
              borderColor: '#E5E7EB',
              borderRadius: '8px'
            }}
          />
        </div>

        {/* Liste des employés */}
        {filteredEmployees.length === 0 ? (
          <EmptyState
            icon={Users}
            title={searchTerm ? 'Aucun employé trouvé' : 'Aucun employé enregistré'}
            description={searchTerm ? 'Aucun résultat ne correspond à votre recherche.' : 'Ajoutez votre premier employé pour commencer.'}
            actionLabel={searchTerm ? undefined : 'Ajouter un employé'}
            onAction={searchTerm ? undefined : handleOpenModal}
          />
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead style={{ backgroundColor: '#F9FAFB' }}>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: '#6B7280' }}>
                      Employé
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: '#6B7280' }}>
                      Rôle
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: '#6B7280' }}>
                      Téléphone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: '#6B7280' }}>
                      Taux Journalier
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: '#6B7280' }}>
                      Statut
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider" style={{ color: '#6B7280' }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-[#E5E7EB]">
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link to={`/personnel/${employee.id}`} className="flex items-center group">
                          <div className="flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center text-white font-medium" style={{ backgroundColor: '#4F46E5' }}>
                            {employee.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium group-hover:text-[#4F46E5] transition-colors" style={{ color: '#111827' }}>
                              {employee.fullName}
                            </div>
                          </div>
                        </Link>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getRoleBadge(employee.role)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-sm" style={{ color: '#6B7280' }}>
                          <Phone className="w-4 h-4" />
                          <span>{employee.phone}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium" style={{ color: '#111827' }}>
                          {formatAmount(employee.dailyRate)} FCFA
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(employee.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {/* Actions simplifiées - Plus de boutons dans le tableau */}
                        <Link
                          to={`/personnel/${employee.id}`}
                          className="text-[#4F46E5] hover:text-[#4338CA] transition-colors text-sm font-medium"
                        >
                          Voir détails →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Nombre d'employés */}
        {filteredEmployees.length > 0 && (
          <div className="text-sm text-center" style={{ color: '#6B7280' }}>
            {filteredEmployees.length} employé(s) affiché(s)
          </div>
        )}
      </div>

      {/* Modal de création/édition */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={itemToEdit ? 'Modifier l\'employé' : 'Ajouter un employé'}
      >
        <EmployeeForm
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
          initialValues={itemToEdit || undefined}
        />
      </Modal>

      {/* Modal de confirmation de suppression */}
      <ConfirmModal
        isOpen={!!itemToDelete}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Supprimer l'employé"
        message={`Êtes-vous sûr de vouloir supprimer ${itemToDelete?.fullName} ? Cette action est irréversible.`}
        confirmText="Supprimer"
        cancelText="Annuler"
      />

      {/* ✨ NOUVELLE MODAL D'AVANCE */}
      <Modal
        isOpen={isAdvanceModalOpen}
        onClose={handleCloseAdvanceModal}
        title={`Avance sur salaire - ${employeeForAdvance?.fullName}`}
      >
        <form onSubmit={handleSubmitAdvance} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#111827] mb-2">
              Montant de l'avance (FCFA) *
            </label>
            <input
              type="number"
              name="amount"
              required
              min="1000"
              step="1000"
              placeholder="Ex: 50000"
              className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
            />
            <p className="mt-1 text-xs text-[#6B7280]">
              Taux journalier : {employeeForAdvance ? formatAmount(employeeForAdvance.dailyRate) : '0'} FCFA
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111827] mb-2">
              Date *
            </label>
            <input
              type="date"
              name="date"
              required
              defaultValue={new Date().toISOString().split('T')[0]}
              className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
            />
          </div>

          <div className="bg-[#FEF3C7] border border-[#F59E0B] rounded-lg p-3">
            <p className="text-xs text-[#92400E]">
              ⚠️ Cette avance sera enregistrée comme une dépense de type "Personnel" dans la trésorerie.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleCloseAdvanceModal}
              className="px-4 py-2 text-sm font-medium text-[#6B7280] hover:text-[#111827] transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#F59E0B] rounded-lg hover:bg-[#D97706] transition-colors"
            >
              Accorder l'Avance
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}