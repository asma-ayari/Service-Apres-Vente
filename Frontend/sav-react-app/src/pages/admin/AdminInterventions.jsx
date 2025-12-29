import { useState, useEffect } from 'react';
import { interventionsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminInterventions = () => {
  const [interventions, setInterventions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIntervention, setSelectedIntervention] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  
  const [editData, setEditData] = useState({
    status: 0,
    diagnosticReport: '',
    workPerformed: '',
    startTime: '',
    endTime: '',
  });

  const statusOptions = [
    { value: 0, name: 'Planifiee', label: 'Planifiée', color: 'badge-warning', bgColor: 'bg-amber-50 border-amber-200', icon: '🕐' },
    { value: 1, name: 'EnCours', label: 'En cours', color: 'badge-info', bgColor: 'bg-blue-50 border-blue-200', icon: '⚡' },
    { value: 2, name: 'Terminee', label: 'Terminée', color: 'badge-success', bgColor: 'bg-emerald-50 border-emerald-200', icon: '✓' },
    { value: 3, name: 'Annulee', label: 'Annulée', color: 'badge-danger', bgColor: 'bg-red-50 border-red-200', icon: '✕' },
  ];

  useEffect(() => {
    loadInterventions();
  }, []);

  const loadInterventions = async () => {
    try {
      const response = await interventionsAPI.getAll();
      setInterventions(response.data);
    } catch (error) {
      console.error('Erreur chargement interventions:', error);
      setError('Erreur lors du chargement des interventions');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const option = statusOptions.find(o => o.name === status || o.value === status);
    return option ? (
      <span className={option.color}>
        {option.icon} {option.label}
      </span>
    ) : status;
  };

  const openDetail = (intervention) => {
    setSelectedIntervention(intervention);
    setShowDetailModal(true);
  };

  const openEditModal = (intervention) => {
    setSelectedIntervention(intervention);
    const statusOption = statusOptions.find(o => o.name === intervention.status);
    setEditData({
      status: statusOption ? statusOption.value : 0,
      diagnosticReport: intervention.diagnosticReport || '',
      workPerformed: intervention.workPerformed || '',
      startTime: intervention.startTime 
        ? new Date(intervention.startTime).toISOString().slice(0, 16) 
        : '',
      endTime: intervention.endTime 
        ? new Date(intervention.endTime).toISOString().slice(0, 16) 
        : '',
    });
    setShowEditModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const payload = {
        status: parseInt(editData.status),
        diagnosticReport: editData.diagnosticReport || null,
        workPerformed: editData.workPerformed || null,
        startTime: editData.startTime || null,
        endTime: editData.endTime || null,
      };
      
      await interventionsAPI.updateStatus(selectedIntervention.id, payload);
      setSuccess('Intervention mise à jour avec succès');
      setShowEditModal(false);
      loadInterventions();
    } catch (error) {
      setError(error.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  };

  const handleStartIntervention = async (intervention) => {
    try {
      await interventionsAPI.updateStatus(intervention.id, { status: 1 }); // EnCours = 1
      setSuccess('Intervention démarrée');
      loadInterventions();
    } catch (error) {
      setError(error.response?.data?.message || 'Erreur lors du démarrage');
    }
  };

  const handleCompleteIntervention = async (intervention) => {
    const workPerformed = prompt('Travaux effectués:');
    if (!workPerformed) return;
    
    try {
      await interventionsAPI.updateStatus(intervention.id, { 
        status: 2, // Terminee = 2
        workPerformed,
        endTime: new Date().toISOString(),
      });
      setSuccess('Intervention terminée');
      loadInterventions();
    } catch (error) {
      setError(error.response?.data?.message || 'Erreur lors de la complétion');
    }
  };

  const filteredInterventions = filterStatus !== ''
    ? interventions.filter(i => {
        const option = statusOptions.find(o => o.value === filterStatus);
        return option && i.status === option.name;
      })
    : interventions;

  if (loading) {
    return <LoadingSpinner text="Chargement des interventions..." />;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Page Header */}
      <div className="page-header">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-700 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/25">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <h1 className="page-title">Gestion des Interventions</h1>
            <p className="page-subtitle">Planifiez et suivez les interventions terrain</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert-error mb-6">
          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert-success mb-6">
          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span>{success}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statusOptions.map((status) => {
          const count = interventions.filter(i => i.status === status.name).length;
          return (
            <div 
              key={status.value} 
              className={`stats-card ${status.bgColor} border-2 ${
                filterStatus === status.value ? 'ring-2 ring-primary-500 scale-[1.02]' : 'hover:scale-[1.01]'
              }`}
              onClick={() => setFilterStatus(filterStatus === status.value ? '' : status.value)}
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">{status.icon}</span>
                  {filterStatus === status.value && (
                    <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></span>
                  )}
                </div>
                <div className="text-3xl font-bold mb-1">{count}</div>
                <div className="text-sm font-medium opacity-75">{status.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter */}
      <div className="card mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              <label className="font-medium text-gray-700">Filtrer par statut:</label>
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value === '' ? '' : parseInt(e.target.value))}
              className="input-field max-w-xs"
            >
              <option value="">Tous les statuts</option>
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.icon} {opt.label}</option>
              ))}
            </select>
          </div>
          <div className="badge-info">
            {filteredInterventions.length} intervention(s)
          </div>
        </div>
      </div>

      {/* Interventions Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredInterventions.length === 0 ? (
          <div className="col-span-full">
            <div className="card text-center py-16">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Aucune intervention</h3>
              <p className="text-gray-500">Aucune intervention ne correspond à vos critères</p>
            </div>
          </div>
        ) : (
          filteredInterventions.map((intervention) => (
            <div key={intervention.id} className="card-hover group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl flex items-center justify-center">
                    <span className="text-purple-600 font-bold text-sm">#{intervention.id}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Intervention</h3>
                    <p className="text-xs text-gray-500">Récl. #{intervention.reclamationId}</p>
                  </div>
                </div>
                {getStatusBadge(intervention.status)}
              </div>

              <div className="space-y-3 mb-5">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span>👤</span>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Client</p>
                    <p className="font-medium text-gray-900">{intervention.clientFirstName} {intervention.clientLastName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span>📅</span>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Planifiée</p>
                    <p className="font-medium text-gray-900">
                      {intervention.scheduledDate 
                        ? new Date(intervention.scheduledDate).toLocaleString('fr-FR')
                        : 'Non planifiée'}
                    </p>
                  </div>
                </div>
                {intervention.technicianId && (
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span>🔧</span>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">Technicien</p>
                      <p className="font-medium text-gray-900">ID: {intervention.technicianId}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-100 space-y-2">
                <div className="flex gap-2">
                  <button
                    onClick={() => openDetail(intervention)}
                    className="btn-secondary text-sm flex-1"
                  >
                    Détails
                  </button>
                  <button
                    onClick={() => openEditModal(intervention)}
                    className="btn-primary text-sm flex-1"
                  >
                    Modifier
                  </button>
                </div>

                {intervention.status === 'Planifiee' && (
                  <button
                    onClick={() => handleStartIntervention(intervention)}
                    className="w-full btn-success text-sm"
                  >
                    ▶ Démarrer l'intervention
                  </button>
                )}

                {intervention.status === 'EnCours' && (
                  <button
                    onClick={() => handleCompleteIntervention(intervention)}
                    className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium shadow-md hover:shadow-lg transition-all"
                  >
                    ✓ Terminer l'intervention
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedIntervention && (
        <div className="modal-overlay">
          <div className="modal-content max-w-2xl w-full">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-100 to-purple-200 rounded-2xl flex items-center justify-center">
                    <span className="text-purple-600 font-bold text-lg">#{selectedIntervention.id}</span>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Intervention</h2>
                    <div className="mt-1">{getStatusBadge(selectedIntervention.status)}</div>
                  </div>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 p-5 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg">👤</span>
                      <h4 className="font-semibold text-gray-900">Client</h4>
                    </div>
                    <p className="font-medium">{selectedIntervention.clientFirstName} {selectedIntervention.clientLastName}</p>
                    <p className="text-sm text-gray-500 mt-1">{selectedIntervention.clientPhone}</p>
                    <p className="text-sm text-gray-500">{selectedIntervention.clientAddress}</p>
                  </div>
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 p-5 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg">📅</span>
                      <h4 className="font-semibold text-gray-900">Planification</h4>
                    </div>
                    <p className="text-sm">
                      <span className="text-gray-500">Date:</span>{' '}
                      <span className="font-medium">
                        {selectedIntervention.scheduledDate 
                          ? new Date(selectedIntervention.scheduledDate).toLocaleString('fr-FR')
                          : 'Non planifiée'}
                      </span>
                    </p>
                    {selectedIntervention.completedDate && (
                      <p className="text-sm mt-1">
                        <span className="text-gray-500">Terminée:</span>{' '}
                        <span className="font-medium">
                          {new Date(selectedIntervention.completedDate).toLocaleString('fr-FR')}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                {selectedIntervention.diagnosticReport && (
                  <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 p-5 rounded-2xl border border-amber-200">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg">🔍</span>
                      <h4 className="font-semibold text-amber-800">Diagnostic</h4>
                    </div>
                    <p className="text-amber-900">{selectedIntervention.diagnosticReport}</p>
                  </div>
                )}

                {selectedIntervention.workPerformed && (
                  <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 p-5 rounded-2xl border border-emerald-200">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg">✅</span>
                      <h4 className="font-semibold text-emerald-800">Travaux effectués</h4>
                    </div>
                    <p className="text-emerald-900">{selectedIntervention.workPerformed}</p>
                  </div>
                )}

                {selectedIntervention.partsUsed && (
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 p-5 rounded-2xl border border-blue-200">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg">🛠️</span>
                      <h4 className="font-semibold text-blue-800">Pièces utilisées</h4>
                    </div>
                    <p className="text-blue-900">{selectedIntervention.partsUsed}</p>
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6 pt-6 border-t border-gray-100">
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Fermer
                </button>
                <button
                  onClick={() => {
                    setShowDetailModal(false);
                    openEditModal(selectedIntervention);
                  }}
                  className="flex-1 btn-primary"
                >
                  Modifier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedIntervention && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Modifier l'intervention</h2>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Statut
                  </label>
                  <select
                    value={editData.status}
                    onChange={(e) => setEditData({ ...editData, status: parseInt(e.target.value) })}
                    className="input-field"
                  >
                    {statusOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Heure de début
                  </label>
                  <input
                    type="datetime-local"
                    value={editData.startTime}
                    onChange={(e) => setEditData({ ...editData, startTime: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Heure de fin
                  </label>
                  <input
                    type="datetime-local"
                    value={editData.endTime}
                    onChange={(e) => setEditData({ ...editData, endTime: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rapport diagnostic
                  </label>
                  <textarea
                    value={editData.diagnosticReport}
                    onChange={(e) => setEditData({ ...editData, diagnosticReport: e.target.value })}
                    className="input-field"
                    rows="2"
                    placeholder="Diagnostic effectué..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Travaux effectués
                  </label>
                  <textarea
                    value={editData.workPerformed}
                    onChange={(e) => setEditData({ ...editData, workPerformed: e.target.value })}
                    className="input-field"
                    rows="2"
                    placeholder="Description des travaux..."
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="flex-1 btn-secondary"
                  >
                    Annuler
                  </button>
                  <button type="submit" className="flex-1 btn-primary">
                    Sauvegarder
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInterventions;
