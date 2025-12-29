import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  clientArticlesAPI, 
  reclamationsAPI, 
  interventionsAPI,
  clientInfoAPI 
} from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ClientDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    articles: 0,
    reclamations: 0,
    interventions: 0,
    articlesUnderWarranty: 0,
  });
  const [recentReclamations, setRecentReclamations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasClientInfo, setHasClientInfo] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Vérifier si le client a complété ses informations
      const clientInfoResponse = await clientInfoAPI.getMyInfo();
      const clientId = clientInfoResponse.data.id;
      setHasClientInfo(true);

      // Charger les statistiques
      const [articlesRes, reclamationsRes, interventionsRes] = await Promise.all([
        clientArticlesAPI.getByClient(clientId),
        reclamationsAPI.getMyReclamations(),
        interventionsAPI.getByClient(clientId),
      ]);

      const articles = articlesRes.data;
      const articlesUnderWarranty = articles.filter(a => a.isUnderWarranty).length;

      setStats({
        articles: articles.length,
        reclamations: reclamationsRes.data.length,
        interventions: interventionsRes.data.length,
        articlesUnderWarranty,
      });

      // Réclamations récentes (3 dernières)
      setRecentReclamations(reclamationsRes.data.slice(0, 3));
    } catch (error) {
      if (error.response?.status === 404) {
        setHasClientInfo(false);
      }
      console.error('Erreur chargement dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      EnAttente: { className: 'badge-warning', icon: '⏳', label: 'En attente' },
      EnCours: { className: 'badge-info', icon: '🔄', label: 'En cours' },
      Resolue: { className: 'badge-success', icon: '✅', label: 'Résolue' },
      InterventionCreee: { className: 'badge-purple', icon: '🔧', label: 'Intervention' },
      Cloturee: { className: 'badge-gray', icon: '📁', label: 'Clôturée' },
    };
    const style = styles[status] || { className: 'badge-gray', icon: '•', label: status };
    return (
      <span className={style.className}>
        {style.icon} {style.label}
      </span>
    );
  };

  if (loading) {
    return <LoadingSpinner text="Chargement de votre tableau de bord..." />;
  }

  if (!hasClientInfo) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-lg font-medium text-yellow-800">
                  Complétez votre profil
                </h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>
                    Pour accéder à toutes les fonctionnalités, veuillez compléter vos informations de profil.
                  </p>
                </div>
                <div className="mt-4">
                  <Link
                    to="/client/profile"
                    className="btn-primary inline-block"
                  >
                    Compléter mon profil
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Welcome Header */}
      <div className="page-header">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/25">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <div>
            <h1 className="page-title">
              Bienvenue, {user.firstName} {user.lastName}
            </h1>
            <p className="page-subtitle">Voici un aperçu de votre compte SAV</p>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
        <div className="stats-card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/30">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.articles}</p>
            <p className="text-sm font-medium text-blue-700 mt-1">Mes Articles</p>
          </div>
        </div>

        <div className="stats-card bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md shadow-emerald-500/30">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.articlesUnderWarranty}</p>
            <p className="text-sm font-medium text-emerald-700 mt-1">Sous Garantie</p>
          </div>
        </div>

        <div className="stats-card bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md shadow-purple-500/30">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.reclamations}</p>
            <p className="text-sm font-medium text-purple-700 mt-1">Réclamations</p>
          </div>
        </div>

        <div className="stats-card bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-md shadow-orange-500/30">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.interventions}</p>
            <p className="text-sm font-medium text-orange-700 mt-1">Interventions</p>
          </div>
        </div>
      </div>

      {/* Actions rapides */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Link to="/client/reclamations" className="card card-hover group">
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-100 to-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
              <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">Nouvelle Réclamation</h3>
            <p className="text-gray-500 text-sm">Signaler un problème avec un article</p>
          </div>
        </Link>

        <Link to="/client/articles" className="card card-hover group">
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">Mes Articles</h3>
            <p className="text-gray-500 text-sm">Voir tous mes articles et garanties</p>
          </div>
        </Link>

        <Link to="/client/reclamations" className="card card-hover group">
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-violet-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">Suivre mes Demandes</h3>
            <p className="text-gray-500 text-sm">Consulter l'état de mes réclamations</p>
          </div>
        </Link>
      </div>

      {/* Réclamations récentes */}
      {recentReclamations.length > 0 && (
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl flex items-center justify-center shadow-md">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900">Réclamations Récentes</h2>
            </div>
            <Link to="/client/reclamations" className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
              Voir tout
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          <div className="space-y-4">
            {recentReclamations.map((reclamation) => (
              <div key={reclamation.id} className="bg-gray-50 hover:bg-gray-100 rounded-xl p-4 transition-colors">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h3 className="font-semibold text-gray-900">{reclamation.title}</h3>
                      {getStatusBadge(reclamation.status)}
                    </div>
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {reclamation.description}
                    </p>
                    <p className="text-gray-400 text-xs mt-2 flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Créée le {new Date(reclamation.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {recentReclamations.length === 0 && (
        <div className="card text-center py-16">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Aucune réclamation</h3>
          <p className="text-gray-500 mb-6">Vous n'avez pas encore créé de réclamation</p>
          <Link to="/client/reclamations" className="btn-primary inline-flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Créer ma première réclamation
          </Link>
        </div>
      )}
    </div>
  );
};

export default ClientDashboard;