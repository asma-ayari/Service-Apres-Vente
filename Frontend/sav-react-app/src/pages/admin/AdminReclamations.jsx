import { useState, useEffect } from 'react';
import { reclamationsAPI, interventionsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminReclamations = () => {
  const [reclamations, setReclamations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReclamation, setSelectedReclamation] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [showInterventionModal, setShowInterventionModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  
  const [responseData, setResponseData] = useState({
    status: '',
    responseSAV: '',
  });
  
  const [interventionData, setInterventionData] = useState({
    scheduledDate: '',
    notes: '',
  });

  const statusOptions = [
    { value: 0, name: 'EnAttente', label: 'En attente', color: 'badge-warning', bgColor: 'bg-amber-50 border-amber-200', icon: '⏳' },
    { value: 1, name: 'EnCours', label: 'En cours', color: 'badge-info', bgColor: 'bg-blue-50 border-blue-200', icon: '⚡' },
    { value: 2, name: 'Resolue', label: 'Résolue', color: 'badge-success', bgColor: 'bg-emerald-50 border-emerald-200', icon: '✓' },
    { value: 3, name: 'InterventionCreee', label: 'Intervention créée', color: 'badge-purple', bgColor: 'bg-purple-50 border-purple-200', icon: '🔧' },
    { value: 4, name: 'Cloturee', label: 'Clôturée', color: 'badge-gray', bgColor: 'bg-gray-50 border-gray-200', icon: '📜' },
  ];

  useEffect(() => {
    loadReclamations();
  }, []);

  const loadReclamations = async () => {
    try {
      const response = await reclamationsAPI.getAll();
      setReclamations(response.data);
    } catch (error) {
      console.error('Erreur chargement réclamations:', error);
      setError('Erreur lors du chargement des réclamations');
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

  const openDetail = (reclamation) => {
    setSelectedReclamation(reclamation);
    setShowDetailModal(true);
  };

  const openResponseModal = (reclamation) => {
    setSelectedReclamation(reclamation);
    const statusOption = statusOptions.find(o => o.name === reclamation.status);
    setResponseData({
      status: statusOption ? statusOption.value : 0,
      responseSAV: reclamation.responseSAV || '',
    });
    setShowResponseModal(true);
  };

  const openInterventionModal = (reclamation) => {
    setSelectedReclamation(reclamation);
    setInterventionData({
      scheduledDate: '',
      description: '',
      technicianId: '',
    });
    setShowInterventionModal(true);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const payload = {
        status: parseInt(responseData.status),
        responseSAV: responseData.responseSAV || null,
      };
      await reclamationsAPI.updateStatus(selectedReclamation.id, payload);
      setSuccess('Réclamation mise à jour avec succès');
      setShowResponseModal(false);
      loadReclamations();
    } catch (error) {
      setError(error.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  };

  const handleCreateIntervention = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await interventionsAPI.create({
        reclamationId: selectedReclamation.id,
        clientId: selectedReclamation.clientId,
        clientArticleId: selectedReclamation.clientArticleId,
        technicianId: parseInt(interventionData.technicianId) || 1,
        scheduledDate: interventionData.scheduledDate,
        description: interventionData.description || selectedReclamation.title,
        isUnderWarranty: selectedReclamation.article?.isUnderWarranty || false,
      });
      setSuccess('Intervention créée avec succès');
      setShowInterventionModal(false);
      loadReclamations();
    } catch (error) {
      setError(error.response?.data?.message || 'Erreur lors de la création');
    }
  };

  const filteredReclamations = filterStatus !== ''
    ? reclamations.filter(r => {
        const option = statusOptions.find(o => o.value === filterStatus);
        return option && r.status === option.name;
      })
    : reclamations;

  if (loading) {
    return <LoadingSpinner text="Chargement des réclamations..." />;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Page Header */}
      <div className="page-header">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-700 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/25">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          </div>
          <div>
            <h1 className="page-title">Gestion des Réclamations</h1>
            <p className="page-subtitle">Traitez les réclamations clients</p>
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
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        {statusOptions.map((status) => {
          const count = reclamations.filter(r => r.status === status.name).length;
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
            {filteredReclamations.length} réclamation(s)
          </div>
        </div>
      </div>

      {/* Reclamations List */}
      <div className="space-y-4">
        {filteredReclamations.length === 0 ? (
          <div className="card text-center py-16">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Aucune réclamation</h3>
            <p className="text-gray-500">Aucune réclamation ne correspond à vos critères</p>
          </div>
        ) : (
          filteredReclamations.map((reclamation) => (
            <div key={reclamation.id} className="card card-hover">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                {/* Reclamation Info */}
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center shadow-md">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{reclamation.title}</h3>
                      {getStatusBadge(reclamation.status)}
                    </div>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2 bg-gray-50 p-3 rounded-lg">
                    {reclamation.description}
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="flex items-center gap-2 text-sm bg-amber-50 px-3 py-2 rounded-lg border border-amber-100">
                      <span className="text-amber-600">📦</span>
                      <span className="text-gray-700 font-medium truncate">{reclamation.articleName || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm bg-blue-50 px-3 py-2 rounded-lg border border-blue-100">
                      <span className="text-blue-600">👤</span>
                      <span className="text-gray-700 font-medium truncate">{reclamation.clientFirstName} {reclamation.clientLastName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
                      <span className="text-gray-600">📅</span>
                      <span className="text-gray-700 font-medium">{new Date(reclamation.createdAt).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex flex-row lg:flex-col gap-2 pt-2 lg:pt-0">
                  <button
                    onClick={() => openDetail(reclamation)}
                    className="btn-secondary text-sm flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    Détails
                  </button>
                  <button
                    onClick={() => openResponseModal(reclamation)}
                    className="btn-primary text-sm flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                    </svg>
                    Répondre
                  </button>
                  {(reclamation.status === 'EnAttente' || reclamation.status === 'EnCours') && (
                    <button
                      onClick={() => openInterventionModal(reclamation)}
                      className="bg-gradient-to-r from-purple-600 to-violet-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:from-purple-700 hover:to-violet-700 shadow-md hover:shadow-lg transition-all flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Intervention
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedReclamation && (
        <div className="modal-overlay">
          <div className="modal-content max-w-2xl">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-orange-500 to-amber-600 -m-6 mb-6 p-6 rounded-t-2xl">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">{selectedReclamation.title}</h2>
                    <div className="mt-2">{getStatusBadge(selectedReclamation.status)}</div>
                  </div>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-white/80 hover:text-white hover:bg-white/20 rounded-xl p-2 transition-all"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="space-y-5">
              {/* Description */}
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-5 rounded-xl border border-gray-200">
                <div className="flex items-center gap-2 mb-3">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                  </svg>
                  <h4 className="font-semibold text-gray-800">Description</h4>
                </div>
                <p className="text-gray-700 leading-relaxed">{selectedReclamation.description}</p>
              </div>

              {/* Client & Article Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-100">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <h4 className="font-semibold text-blue-800">Client</h4>
                  </div>
                  <p className="font-medium text-gray-900">{selectedReclamation.clientFirstName} {selectedReclamation.clientLastName}</p>
                  <p className="text-sm text-gray-600 mt-1">✉️ {selectedReclamation.clientEmail}</p>
                  <p className="text-sm text-gray-600">📞 {selectedReclamation.clientPhone}</p>
                </div>
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-5 rounded-xl border border-amber-100">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    </div>
                    <h4 className="font-semibold text-amber-800">Article</h4>
                  </div>
                  <p className="font-medium text-gray-900">{selectedReclamation.articleName}</p>
                  <p className="text-sm text-gray-600 mt-1">🏷️ Réf: {selectedReclamation.articleReference}</p>
                </div>
              </div>

              {/* SAV Response */}
              {selectedReclamation.responseSAV && (
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-5 rounded-xl border border-green-200">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                      </svg>
                    </div>
                    <h4 className="font-semibold text-green-800">Réponse SAV</h4>
                  </div>
                  <p className="text-gray-700 leading-relaxed">{selectedReclamation.responseSAV}</p>
                </div>
              )}

              {/* Date */}
              <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-4 py-2 rounded-lg">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Créée le {new Date(selectedReclamation.createdAt).toLocaleString('fr-FR')}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
              <button
                onClick={() => setShowDetailModal(false)}
                className="flex-1 btn-secondary"
              >
                Fermer
              </button>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  openResponseModal(selectedReclamation);
                }}
                className="flex-1 btn-primary flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                </svg>
                Répondre
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Response Modal */}
      {showResponseModal && selectedReclamation && (
        <div className="modal-overlay">
          <div className="modal-content max-w-lg">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-primary-500 to-primary-700 -m-6 mb-6 p-6 rounded-t-2xl">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-white">Répondre à la réclamation</h2>
                </div>
                <button
                  onClick={() => setShowResponseModal(false)}
                  className="text-white/80 hover:text-white hover:bg-white/20 rounded-xl p-2 transition-all"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Statut
                </label>
                <select
                  value={responseData.status}
                  onChange={(e) => setResponseData({ ...responseData, status: e.target.value })}
                  className="input-field"
                >
                  {statusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.icon} {opt.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Réponse SAV
                </label>
                <textarea
                  value={responseData.responseSAV}
                  onChange={(e) => setResponseData({ ...responseData, responseSAV: e.target.value })}
                  className="input-field"
                  rows="4"
                  placeholder="Votre réponse au client..."
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowResponseModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Annuler
                </button>
                <button type="submit" className="flex-1 btn-primary flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Mettre à jour
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Intervention Modal */}
      {showInterventionModal && selectedReclamation && (
        <div className="modal-overlay">
          <div className="modal-content max-w-lg">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-purple-600 to-violet-700 -m-6 mb-6 p-6 rounded-t-2xl">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-white">Créer une intervention</h2>
                </div>
                <button
                  onClick={() => setShowInterventionModal(false)}
                  className="text-white/80 hover:text-white hover:bg-white/20 rounded-xl p-2 transition-all"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Reclamation Info */}
            <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-4 rounded-xl mb-5 border border-purple-100">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm font-medium text-purple-700">Réclamation liée</span>
              </div>
              <p className="text-sm text-gray-700">
                <strong>{selectedReclamation.title}</strong>
              </p>
              <p className="text-sm text-gray-600">
                👤 {selectedReclamation.clientFirstName} {selectedReclamation.clientLastName}
              </p>
            </div>

            <form onSubmit={handleCreateIntervention} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Date planifiée *
                  </span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={interventionData.scheduledDate}
                  onChange={(e) => setInterventionData({ ...interventionData, scheduledDate: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    ID Technicien *
                  </span>
                </label>
                <input
                  type="number"
                  required
                  value={interventionData.technicianId}
                  onChange={(e) => setInterventionData({ ...interventionData, technicianId: e.target.value })}
                  className="input-field"
                  placeholder="ID du technicien"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                    </svg>
                    Description
                  </span>
                </label>
                <textarea
                  value={interventionData.description}
                  onChange={(e) => setInterventionData({ ...interventionData, description: e.target.value })}
                  className="input-field"
                  rows="3"
                  placeholder="Description de l'intervention..."
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowInterventionModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Annuler
                </button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-purple-600 to-violet-600 text-white px-4 py-3 rounded-xl font-medium hover:from-purple-700 hover:to-violet-700 shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Créer Intervention
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReclamations;
