import { useState, useMemo } from 'react';
import type { Transaction, Project } from '@/types';

// ============================================
// INTERFACES
// ============================================

interface FinancePageProps {
  transactions: Transaction[];
  projects: Project[];
}

// ============================================
// COMPOSANT PRINCIPAL - PAGE FINANCE
// ============================================

export function FinancePage({ transactions, projects }: FinancePageProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'cheques'>('all');
  const [filterPeriod, setFilterPeriod] = useState<'month' | 'all'>('month');
  const [filterType, setFilterType] = useState<'ALL' | 'RECETTE' | 'DEPENSE'>('ALL');

  // ============================================
  // FILTRAGE DES TRANSACTIONS
  // ============================================

  const filteredTransactions = useMemo(() => {
    let filtered = [...transactions];

    // Filtre par période
    if (filterPeriod === 'month') {
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      filtered = filtered.filter(t => {
        const transactionDate = new Date(t.date);
        return (
          transactionDate.getMonth() === currentMonth &&
          transactionDate.getFullYear() === currentYear
        );
      });
    }

    // Filtre par type (pour l'onglet "Toutes les transactions")
    if (activeTab === 'all' && filterType !== 'ALL') {
      filtered = filtered.filter(t => t.type === filterType);
    }

    // Filtre par chèques (pour l'onglet "Suivi des Chèques")
    if (activeTab === 'cheques') {
      filtered = filtered.filter(t => 
        t.paymentMethod.toLowerCase().includes('chèque') ||
        t.paymentMethod.toLowerCase().includes('cheque')
      );
    }

    // Trier par date décroissante
    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, activeTab, filterPeriod, filterType]);

  // ============================================
  // CALCULS DES TOTAUX
  // ============================================

  const totals = useMemo(() => {
    const recettes = filteredTransactions
      .filter(t => t.type === 'RECETTE')
      .reduce((sum, t) => sum + t.amount, 0);

    const depenses = filteredTransactions
      .filter(t => t.type === 'DEPENSE')
      .reduce((sum, t) => sum + t.amount, 0);

    const solde = recettes - depenses;

    return { recettes, depenses, solde };
  }, [filteredTransactions]);

  // ============================================
  // HELPER: Trouver le nom du projet
  // ============================================

  const getProjectName = (projectId: string): string => {
    const project = projects.find(p => p.id === projectId);
    return project?.name || 'Projet inconnu';
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-[#111827] mb-2 text-2xl sm:text-3xl">Finance & Trésorerie</h1>
        <p className="text-sm text-[#6B7280]">
          Gestion globale des flux financiers de l'entreprise
        </p>
      </div>

      {/* Tabs Navigation */}
      <div className="flex gap-4 border-b border-[#E5E7EB] mb-6">
        <button
          onClick={() => setActiveTab('all')}
          className={`pb-3 px-4 text-sm font-medium transition-colors relative ${
            activeTab === 'all'
              ? 'text-[#4F46E5] border-b-2 border-[#4F46E5]'
              : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          Grand Livre (Toutes les transactions)
        </button>
        <button
          onClick={() => setActiveTab('cheques')}
          className={`pb-3 px-4 text-sm font-medium transition-colors relative ${
            activeTab === 'cheques'
              ? 'text-[#4F46E5] border-b-2 border-[#4F46E5]'
              : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          Suivi des Chèques
        </button>
      </div>

      {/* Filtres */}
      <div className="bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.06)] mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Filtre par période */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-[#111827] mb-2">
              Période
            </label>
            <select
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value as 'month' | 'all')}
              className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
            >
              <option value="month">Mois en cours</option>
              <option value="all">Toutes les transactions</option>
            </select>
          </div>

          {/* Filtre par type (seulement pour "Toutes les transactions") */}
          {activeTab === 'all' && (
            <div className="flex-1">
              <label className="block text-sm font-medium text-[#111827] mb-2">
                Type
              </label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as 'ALL' | 'RECETTE' | 'DEPENSE')}
                className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
              >
                <option value="ALL">Toutes</option>
                <option value="RECETTE">Recettes</option>
                <option value="DEPENSE">Dépenses</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Résumé financier */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {/* Total Recettes */}
        <div className="bg-white rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.06)]">
          <p className="text-sm text-[#6B7280] mb-2">Total Recettes</p>
          <p className="text-2xl font-semibold text-[#10B981]">
            {(totals.recettes / 1000000).toFixed(1)}M FCFA
          </p>
        </div>

        {/* Total Dépenses */}
        <div className="bg-white rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.06)]">
          <p className="text-sm text-[#6B7280] mb-2">Total Dépenses</p>
          <p className="text-2xl font-semibold text-[#EF4444]">
            {(totals.depenses / 1000000).toFixed(1)}M FCFA
          </p>
        </div>

        {/* Solde */}
        <div className="bg-white rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.06)]">
          <p className="text-sm text-[#6B7280] mb-2">Solde</p>
          <p className={`text-2xl font-semibold ${totals.solde >= 0 ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
            {(totals.solde / 1000000).toFixed(1)}M FCFA
          </p>
        </div>
      </div>

      {/* Tableau des transactions */}
      <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.06)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                  Projet
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                  Mode de Paiement
                </th>
                {activeTab === 'cheques' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Référence
                  </th>
                )}
                <th className="px-6 py-3 text-right text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                  Montant
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={activeTab === 'cheques' ? 7 : 6} className="px-6 py-8 text-center text-sm text-[#6B7280]">
                    Aucune transaction trouvée pour les filtres sélectionnés
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((transaction) => (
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
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          transaction.type === 'RECETTE'
                            ? 'bg-[#D1FAE5] text-[#065F46]'
                            : 'bg-[#FEE2E2] text-[#991B1B]'
                        }`}
                      >
                        {transaction.type === 'RECETTE' ? 'Recette' : 'Dépense'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-[#6B7280]">
                      {transaction.paymentMethod}
                    </td>
                    {activeTab === 'cheques' && (
                      <td className="px-6 py-4 text-sm text-[#6B7280]">
                        {transaction.paymentMethod}
                      </td>
                    )}
                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium text-right ${
                      transaction.type === 'RECETTE' ? 'text-[#10B981]' : 'text-[#EF4444]'
                    }`}>
                      {transaction.type === 'RECETTE' ? '+' : '-'}
                      {(transaction.amount / 1000000).toFixed(2)}M
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Nombre de transactions */}
      <div className="mt-4 text-sm text-[#6B7280] text-center">
        {filteredTransactions.length} transaction(s) affichée(s)
      </div>
    </div>
  );
}
