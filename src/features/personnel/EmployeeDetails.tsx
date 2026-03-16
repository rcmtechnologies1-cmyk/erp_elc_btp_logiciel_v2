import { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { ArrowLeft, Plus, Edit, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { HRPaymentForm, type HRPaymentData } from './components/HRPaymentForm';
import { EmployeeForm } from './components/EmployeeForm';
import { toast } from '@/lib/toast';
import type { Employee, Transaction, Project } from '@/types';

// ============================================
// INTERFACES
// ============================================

interface EmployeeDetailsProps {
  employees: Employee[];
  transactions: Transaction[];
  projects: Project[];
  onAddTransaction: (transaction: Transaction) => void;
  onUpdateEmployee: (employee: Employee) => void;
  onDeleteEmployee: (employeeId: string) => void;
}

// ============================================
// COMPOSANT SMART - DÉTAILS D'UN EMPLOYÉ
// ============================================

export function EmployeeDetails({ 
  employees,
  transactions, 
  projects,
  onAddTransaction,
  onUpdateEmployee,
  onDeleteEmployee
}: EmployeeDetailsProps) {
  const { id } = useParams<{ id: string }>();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const navigate = useNavigate();

  // Trouver l'employé
  const employee = employees.find(e => e.id === id);

  // Filtrer les transactions de cet employé
  const employeeTransactions = useMemo(() => {
    return transactions
      .filter(t => t.employeeId === id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, id]);

  // ============================================
  // CALCULS DES KPI
  // ============================================

  const kpis = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Total versé ce mois
    const totalThisMonth = employeeTransactions
      .filter(t => {
        const transactionDate = new Date(t.date);
        return (
          transactionDate.getMonth() === currentMonth &&
          transactionDate.getFullYear() === currentYear
        );
      })
      .reduce((sum, t) => sum + t.amount, 0);

    // Total des avances (transactions contenant "Avance" dans la description)
    const totalAdvances = employeeTransactions
      .filter(t => t.description.toLowerCase().includes('avance'))
      .reduce((sum, t) => sum + t.amount, 0);

    // Total annuel
    const totalAnnual = employeeTransactions
      .filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate.getFullYear() === currentYear;
      })
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      totalThisMonth,
      totalAdvances,
      totalAnnual
    };
  }, [employeeTransactions]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleOpenPaymentModal = () => {
    setIsPaymentModalOpen(true);
  };

  const handleClosePaymentModal = () => {
    setIsPaymentModalOpen(false);
  };

  const handleSubmitPayment = (data: HRPaymentData) => {
    if (!employee) return;

    // Créer la transaction
    const newTransaction: Transaction = {
      id: `TRX-RH-${Date.now()}`,
      projectId: data.projectId,
      employeeId: employee.id,
      date: data.date,
      description: data.description,
      amount: data.amount,
      type: 'DEPENSE',
      paymentMethod: data.paymentMethod,
      category: 'Personnel'
    };

    onAddTransaction(newTransaction);
    handleClosePaymentModal();
  };

  const handleOpenEditModal = () => {
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
  };

  const handleSubmitEdit = (data: Omit<Employee, 'id'>) => {
    if (!employee) return;
    
    const updatedEmployee: Employee = {
      ...data,
      id: employee.id
    };
    
    onUpdateEmployee(updatedEmployee);
    handleCloseEditModal();
    toast.success('Employé mis à jour avec succès');
  };

  const handleOpenDeleteModal = () => {
    setIsDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const handleDeleteEmployee = () => {
    if (!employee) return;
    onDeleteEmployee(employee.id);
    handleCloseDeleteModal();
    toast.success('Employé supprimé avec succès');
    navigate('/personnel');
  };

  // ============================================
  // HELPER: Trouver le nom du projet
  // ============================================

  const getProjectName = (projectId: string): string => {
    if (projectId === 'GENERAL') return 'Frais généraux';
    const project = projects.find(p => p.id === projectId);
    return project?.name || 'Projet inconnu';
  };

  // ============================================
  // FONCTIONS UTILITAIRES
  // ============================================
  
  const formatAmount = (amount: number): string => {
    return new Intl.NumberFormat('fr-FR').format(amount);
  };

  // ============================================
  // RENDER - EMPLOYÉ NON TROUVÉ
  // ============================================

  if (!employee) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="bg-white rounded-xl p-8 shadow-sm text-center">
          <h2 className="text-xl font-semibold text-[#111827] mb-2">
            Employé non trouvé
          </h2>
          <p className="text-sm text-[#6B7280] mb-4">
            L'employé que vous recherchez n'existe pas ou a été supprimé.
          </p>
          <Link 
            to="/personnel"
            className="inline-flex items-center gap-2 text-[#4F46E5] hover:text-[#4338CA] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à la liste
          </Link>
        </div>
      </div>
    );
  }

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
  // RENDER PRINCIPAL
  // ============================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          {/* Infos employé */}
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div 
              className="flex-shrink-0 h-16 w-16 rounded-full flex items-center justify-center text-white font-medium text-xl"
              style={{ backgroundColor: '#4F46E5' }}
            >
              {employee.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
            </div>

            {/* Détails */}
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Link 
                  to="/personnel"
                  className="text-[#6B7280] hover:text-[#111827] transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <h1 className="text-2xl sm:text-3xl font-semibold text-[#111827]">
                  {employee.fullName}
                </h1>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-sm font-medium text-[#6B7280]">
                  {employee.role}
                </span>
                <span className="text-sm text-[#6B7280]">•</span>
                <span className="text-sm text-[#6B7280]">
                  Taux journalier : <strong className="text-[#111827]">{formatAmount(employee.dailyRate)} FCFA</strong>
                </span>
                <span className="text-sm text-[#6B7280]">•</span>
                {getStatusBadge(employee.status)}
              </div>
            </div>
          </div>

          {/* Boutons Actions */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Bouton Modifier */}
            <button
              onClick={handleOpenEditModal}
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-[#6B7280] hover:text-[#4F46E5] hover:bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg transition-all flex-1 sm:flex-initial"
            >
              <Edit className="w-4 h-4" />
              <span className="text-sm font-medium">Modifier</span>
            </button>

            {/* Bouton Supprimer */}
            <button
              onClick={handleOpenDeleteModal}
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-[#6B7280] hover:text-[#EF4444] hover:bg-[#FEF2F2] border border-[#E5E7EB] rounded-lg transition-all flex-1 sm:flex-initial"
            >
              <Trash2 className="w-4 h-4" />
              <span className="text-sm font-medium">Supprimer</span>
            </button>

            {/* Bouton Nouveau Paiement */}
            {employee.status === 'ACTIF' && (
              <button
                onClick={handleOpenPaymentModal}
                className="flex items-center justify-center gap-2 px-5 py-2.5 text-white transition-all hover:opacity-90 flex-1 sm:flex-initial"
                style={{ 
                  backgroundColor: '#4F46E5',
                  borderRadius: '8px'
                }}
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">Nouveau Paiement</span>
              </button>
            )}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Total Versé Ce Mois */}
          <div className="bg-white rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.06)]">
            <p className="text-sm text-[#6B7280] mb-2">Total Versé (Ce Mois)</p>
            <p className="text-2xl font-semibold text-[#4F46E5]">
              {formatAmount(kpis.totalThisMonth)} FCFA
            </p>
          </div>

          {/* Total des Avances */}
          <div className="bg-white rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.06)]">
            <p className="text-sm text-[#6B7280] mb-2">Total des Avances</p>
            <p className="text-2xl font-semibold text-[#F59E0B]">
              {formatAmount(kpis.totalAdvances)} FCFA
            </p>
          </div>

          {/* Total Annuel */}
          <div className="bg-white rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.06)]">
            <p className="text-sm text-[#6B7280] mb-2">Total Annuel (2026)</p>
            <p className="text-2xl font-semibold text-[#10B981]">
              {formatAmount(kpis.totalAnnual)} FCFA
            </p>
          </div>
        </div>

        {/* Tableau de l'Historique */}
        <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.06)] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E5E7EB]">
            <h2 className="text-lg font-semibold text-[#111827]">
              Historique des Paiements
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Motif / Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Chantier Imputé
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Moyen de Paiement
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Montant
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {employeeTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-sm text-[#6B7280]">
                      Aucun paiement enregistré pour cet employé
                    </td>
                  </tr>
                ) : (
                  employeeTransactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#111827]">
                        {new Date(transaction.date).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="px-6 py-4 text-sm text-[#111827]">
                        {transaction.description}
                      </td>
                      <td className="px-6 py-4 text-sm text-[#6B7280]">
                        {getProjectName(transaction.projectId)}
                      </td>
                      <td className="px-6 py-4 text-sm text-[#6B7280]">
                        {transaction.paymentMethod}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-right text-[#EF4444]">
                        -{formatAmount(transaction.amount)} FCFA
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Nombre de transactions */}
        {employeeTransactions.length > 0 && (
          <div className="text-sm text-center text-[#6B7280]">
            {employeeTransactions.length} paiement(s) enregistré(s)
          </div>
        )}
      </div>

      {/* Modal de paiement */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={handleClosePaymentModal}
        title={`Nouveau Paiement - ${employee.fullName}`}
      >
        <HRPaymentForm
          projects={projects}
          employeeId={employee.id}
          employeeName={employee.fullName}
          dailyRate={employee.dailyRate}
          onSubmit={handleSubmitPayment}
          onCancel={handleClosePaymentModal}
        />
      </Modal>

      {/* Modal d'édition */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        title={`Modifier l'employé - ${employee.fullName}`}
      >
        <EmployeeForm
          initialValues={employee}
          onSubmit={handleSubmitEdit}
          onCancel={handleCloseEditModal}
        />
      </Modal>

      {/* Modal de suppression */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        title={`Supprimer l'employé - ${employee.fullName}`}
        message="Êtes-vous sûr de vouloir supprimer cet employé ? Cette action est irréversible."
        onConfirm={handleDeleteEmployee}
      />
    </div>
  );
}