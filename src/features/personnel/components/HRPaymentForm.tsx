import { useState } from 'react';
import type { Project } from '@/types';

// ============================================
// INTERFACES
// ============================================

interface HRPaymentFormProps {
  projects: Project[];
  employeeId: string;
  employeeName: string;
  dailyRate?: number; // ✨ Taux journalier pour calcul automatique
  onSubmit: (data: HRPaymentData) => void;
  onCancel: () => void;
}

export interface HRPaymentData {
  motif: 'AVANCE' | 'SALAIRE_GLOBAL' | 'PAIEMENT_CHANTIER';
  projectId: string;
  amount: number;
  date: string;
  paymentMethod: string;
  description: string;
}

// ============================================
// COMPOSANT DUMB - FORMULAIRE DE PAIEMENT RH
// ============================================

export function HRPaymentForm({ 
  projects, 
  employeeId,
  employeeName,
  dailyRate,
  onSubmit, 
  onCancel 
}: HRPaymentFormProps) {
  const [motif, setMotif] = useState<'AVANCE' | 'SALAIRE_GLOBAL' | 'PAIEMENT_CHANTIER'>('AVANCE');
  const [daysWorked, setDaysWorked] = useState<number>(0);
  const [calculatedAmount, setCalculatedAmount] = useState<number>(0);

  // Filtrer les projets actifs uniquement
  const activeProjects = projects.filter(p => p.status === 'en cours');

  // ✨ CALCUL AUTOMATIQUE DU MONTANT
  const handleDaysWorkedChange = (value: number) => {
    setDaysWorked(value);
    if (dailyRate && value > 0) {
      setCalculatedAmount(value * dailyRate);
    } else {
      setCalculatedAmount(0);
    }
  };

  // ✨ Réinitialiser le calcul automatique quand on change de motif
  const handleMotifChange = (newMotif: 'AVANCE' | 'SALAIRE_GLOBAL' | 'PAIEMENT_CHANTIER') => {
    setMotif(newMotif);
    setDaysWorked(0);
    setCalculatedAmount(0);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    // ✨ Générer la description selon le motif (avec détails si calcul auto)
    let description = '';
    switch (motif) {
      case 'AVANCE':
        description = `Avance sur salaire - ${employeeName}`;
        break;
      case 'SALAIRE_GLOBAL':
        description = `Salaire global - ${employeeName}`;
        break;
      case 'PAIEMENT_CHANTIER':
        const selectedProject = activeProjects.find(p => p.id === formData.get('projectId'));
        // Si calcul auto, inclure les jours travaillés dans la description
        if (calculatedAmount > 0 && daysWorked > 0 && dailyRate) {
          description = `Paiement de chantier - ${employeeName} (${selectedProject?.name || 'Chantier inconnu'}) - ${daysWorked} jour${daysWorked > 1 ? 's' : ''} à ${new Intl.NumberFormat('fr-FR').format(dailyRate)} FCFA`;
        } else {
          description = `Paiement de chantier - ${employeeName} (${selectedProject?.name || 'Chantier inconnu'})`;
        }
        break;
    }

    const data: HRPaymentData = {
      motif,
      projectId: motif === 'PAIEMENT_CHANTIER' 
        ? (formData.get('projectId') as string) 
        : 'GENERAL',
      amount: calculatedAmount > 0 ? calculatedAmount : Number(formData.get('amount')),
      date: formData.get('date') as string,
      paymentMethod: formData.get('paymentMethod') as string,
      description
    };

    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Motif du paiement */}
      <div>
        <label className="block text-sm font-medium text-[#111827] mb-2">
          Motif du paiement *
        </label>
        <select
          value={motif}
          onChange={(e) => handleMotifChange(e.target.value as any)}
          className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
        >
          <option value="AVANCE">Avance sur salaire</option>
          <option value="SALAIRE_GLOBAL">Salaire global</option>
          <option value="PAIEMENT_CHANTIER">Paiement de chantier</option>
        </select>
        <p className="mt-1 text-xs text-[#6B7280]">
          {motif === 'AVANCE' && '���� Avance remboursable sur le salaire mensuel'}
          {motif === 'SALAIRE_GLOBAL' && '📅 Salaire mensuel complet'}
          {motif === 'PAIEMENT_CHANTIER' && '🏗️ Paiement lié à un chantier spécifique'}
        </p>
      </div>

      {/* Chantier (conditionnel) */}
      {motif === 'PAIEMENT_CHANTIER' && (
        <div>
          <label className="block text-sm font-medium text-[#111827] mb-2">
            Chantier *
          </label>
          <select
            name="projectId"
            required
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
          >
            <option value="">Sélectionner un chantier</option>
            {activeProjects.map(project => (
              <option key={project.id} value={project.id}>
                {project.name} - {project.location}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-[#6B7280]">
            Seuls les chantiers actifs sont affichés
          </p>
        </div>
      )}

      {/* Jours travaillés (conditionnel - POINTAGE) */}
      {motif === 'PAIEMENT_CHANTIER' && dailyRate && (
        <div>
          <label className="block text-sm font-medium text-[#111827] mb-2">
            Jours travaillés
          </label>
          <input
            type="number"
            value={daysWorked || ''}
            onChange={(e) => handleDaysWorkedChange(Number(e.target.value))}
            min="0.5"
            step="0.5"
            placeholder="Ex: 5.5"
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
          />
          <p className="mt-1 text-xs text-[#10B981]">
            💡 Taux journalier : {new Intl.NumberFormat('fr-FR').format(dailyRate)} FCFA/jour
          </p>
        </div>
      )}

      {/* Montant */}
      <div>
        <label className="block text-sm font-medium text-[#111827] mb-2">
          Montant (FCFA) *
        </label>
        <input
          type="number"
          name="amount"
          required
          min="1000"
          step="1000"
          placeholder="Ex: 500000"
          value={calculatedAmount > 0 ? calculatedAmount : ''}
          readOnly={calculatedAmount > 0}
          onChange={(e) => {
            // Si pas de calcul auto, permettre la saisie manuelle
            if (calculatedAmount === 0) {
              // Le onChange natif fonctionne
            }
          }}
          className={calculatedAmount > 0 
            ? 'w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none bg-[#F9FAFB] text-[#6B7280] cursor-not-allowed' 
            : 'w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent'
          }
        />
        {calculatedAmount > 0 && (
          <p className="mt-1 text-xs text-[#10B981]">
            ✓ Calculé automatiquement : {daysWorked} jour{daysWorked > 1 ? 's' : ''} × {new Intl.NumberFormat('fr-FR').format(dailyRate!)} FCFA
          </p>
        )}
      </div>

      {/* Date */}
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

      {/* Mode de paiement */}
      <div>
        <label className="block text-sm font-medium text-[#111827] mb-2">
          Mode de paiement *
        </label>
        <select
          name="paymentMethod"
          required
          defaultValue="Espèces"
          className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
        >
          <option value="Espèces">Espèces</option>
          <option value="Virement bancaire">Virement bancaire</option>
          <option value="Chèque">Chèque</option>
          <option value="Mobile Money">Mobile Money</option>
        </select>
      </div>

      {/* Alerte */}
      <div className="bg-[#EFF6FF] border border-[#3B82F6] rounded-lg p-3">
        <p className="text-xs text-[#1E40AF]">
          ℹ️ Ce paiement sera automatiquement enregistré comme une <strong>dépense</strong> dans la trésorerie globale avec la catégorie "Personnel".
        </p>
      </div>

      {/* Boutons */}
      <div className="flex justify-end gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-[#6B7280] hover:text-[#111827] transition-colors"
        >
          Annuler
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-[#4338CA] transition-colors"
        >
          Enregistrer le Paiement
        </button>
      </div>
    </form>
  );
}