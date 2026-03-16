import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import type { ClientInvoice, Project } from '@/types';

// ============================================
// INTERFACES
// ============================================

interface ClientInvoicesListProps {
  invoices: ClientInvoice[];
  projects: Project[];
  onAddInvoice: (invoice: ClientInvoice) => void;
}

// ============================================
// COMPOSANT PRINCIPAL - LISTE DES FACTURES CLIENTS
// ============================================

export function ClientInvoicesList({ invoices, projects, onAddInvoice }: ClientInvoicesListProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PAYEE' | 'PARTIELLE' | 'NON_PAYEE' | 'EN_ATTENTE'>('ALL');

  // ============================================
  // FILTRAGE DES FACTURES
  // ============================================

  const filteredInvoices = invoices.filter(invoice => {
    const project = projects.find(p => p.id === invoice.projectId);
    const projectName = project?.name || '';
    const clientName = project?.clientName || '';

    const matchesSearch = 
      invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      clientName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'ALL' || invoice.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // ============================================
  // CALCULS DES TOTAUX
  // ============================================

  const totalFacture = filteredInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const totalPaye = filteredInvoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
  const totalRestant = totalFacture - totalPaye;

  // ============================================
  // HANDLERS
  // ============================================

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const newInvoice: ClientInvoice = {
      id: `CLI-${Date.now()}`,
      projectId: formData.get('projectId') as string,
      invoiceNumber: formData.get('invoiceNumber') as string,
      date: formData.get('date') as string,
      description: formData.get('description') as string,
      totalAmount: Number(formData.get('amount')),
      paidAmount: 0,
      amount: Number(formData.get('amount')),
      status: 'EN_ATTENTE',
      dueDate: formData.get('dueDate') as string
    };

    onAddInvoice(newInvoice);
    handleCloseModal();
  };

  // ============================================
  // HELPER: Badge de statut
  // ============================================

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; className: string }> = {
      PAYEE: { label: 'Payée', className: 'bg-[#D1FAE5] text-[#065F46]' },
      PARTIELLE: { label: 'Partielle', className: 'bg-[#FEF3C7] text-[#92400E]' },
      NON_PAYEE: { label: 'Non Payée', className: 'bg-[#FEE2E2] text-[#991B1B]' },
      EN_ATTENTE: { label: 'En Attente', className: 'bg-[#E0E7FF] text-[#3730A3]' }
    };

    const config = statusConfig[status] || statusConfig.EN_ATTENTE;

    return (
      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${config.className}`}>
        {config.label}
      </span>
    );
  };

  // ============================================
  // HELPER: Trouver le projet et client
  // ============================================

  const getProjectInfo = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    return {
      projectName: project?.name || 'Projet inconnu',
      clientName: project?.clientName || 'Client inconnu'
    };
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-[#111827] mb-2 text-2xl sm:text-3xl">Factures Clients</h1>
          <p className="text-sm text-[#6B7280]">
            Gestion des factures émises aux clients
          </p>
        </div>
        <button
          onClick={handleOpenModal}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#4F46E5] text-white rounded-lg hover:bg-[#4338CA] transition-colors text-sm sm:text-base"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Créer Facture</span>
          <span className="sm:hidden">Nouvelle</span>
        </button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.06)]">
          <p className="text-sm text-[#6B7280] mb-2">Total Facturé</p>
          <p className="text-2xl font-semibold text-[#111827]">
            {(totalFacture / 1000000).toFixed(1)}M FCFA
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.06)]">
          <p className="text-sm text-[#6B7280] mb-2">Total Encaissé</p>
          <p className="text-2xl font-semibold text-[#10B981]">
            {(totalPaye / 1000000).toFixed(1)}M FCFA
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.06)]">
          <p className="text-sm text-[#6B7280] mb-2">Reste à Encaisser</p>
          <p className="text-2xl font-semibold text-[#EF4444]">
            {(totalRestant / 1000000).toFixed(1)}M FCFA
          </p>
        </div>
      </div>

      {/* Filtres */}
      <div className="bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.06)] mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Recherche */}
          <div className="flex-1">
            <input
              type="text"
              placeholder="Rechercher par N° facture, client, projet..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
            />
          </div>

          {/* Filtre par statut */}
          <div className="w-full sm:w-48">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
            >
              <option value="ALL">Tous les statuts</option>
              <option value="PAYEE">Payées</option>
              <option value="PARTIELLE">Partielles</option>
              <option value="EN_ATTENTE">En Attente</option>
              <option value="NON_PAYEE">Non Payées</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tableau des factures */}
      <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.06)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                  N° Facture
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                  Chantier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                  Montant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                  Statut
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-[#6B7280]">
                    Aucune facture trouvée
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((invoice) => {
                  const { projectName, clientName } = getProjectInfo(invoice.projectId);
                  return (
                    <tr key={invoice.id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[#4F46E5]">
                        {invoice.invoiceNumber}
                      </td>
                      <td className="px-6 py-4 text-sm text-[#111827]">
                        {clientName}
                      </td>
                      <td className="px-6 py-4 text-sm text-[#6B7280]">
                        {projectName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#111827]">
                        {new Date(invoice.date).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[#111827]">
                        {(invoice.totalAmount / 1000000).toFixed(2)}M FCFA
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(invoice.status)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Nombre de factures */}
      <div className="mt-4 text-sm text-[#6B7280] text-center">
        {filteredInvoices.length} facture(s) affichée(s)
      </div>

      {/* Modal de création */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Créer une Facture Client"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Projet */}
          <div>
            <label className="block text-sm font-medium text-[#111827] mb-2">
              Projet *
            </label>
            <select
              name="projectId"
              required
              className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
            >
              <option value="">Sélectionner un projet</option>
              {projects.map(project => (
                <option key={project.id} value={project.id}>
                  {project.name} - {project.clientName}
                </option>
              ))}
            </select>
          </div>

          {/* N° Facture */}
          <div>
            <label className="block text-sm font-medium text-[#111827] mb-2">
              N° Facture *
            </label>
            <input
              type="text"
              name="invoiceNumber"
              required
              placeholder="Ex: FAC-2026-001"
              className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">
                Date d'émission *
              </label>
              <input
                type="date"
                name="date"
                required
                defaultValue={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">
                Date d'échéance
              </label>
              <input
                type="date"
                name="dueDate"
                className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
              />
            </div>
          </div>

          {/* Montant */}
          <div>
            <label className="block text-sm font-medium text-[#111827] mb-2">
              Montant (FCFA) *
            </label>
            <input
              type="number"
              name="amount"
              required
              min="0"
              step="1000"
              placeholder="Ex: 50000000"
              className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-[#111827] mb-2">
              Description
            </label>
            <textarea
              name="description"
              rows={3}
              placeholder="Description de la facture..."
              className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent resize-none"
            />
          </div>

          {/* Boutons */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleCloseModal}
              className="px-4 py-2 text-sm font-medium text-[#6B7280] hover:text-[#111827] transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-[#4338CA] transition-colors"
            >
              Créer la Facture
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
