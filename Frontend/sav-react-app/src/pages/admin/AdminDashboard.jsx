import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { articlesAPI, reclamationsAPI, interventionsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalArticles: 0,
    activeArticles: 0,
    totalReclamations: 0,
    pendingReclamations: 0,
    totalInterventions: 0,
    scheduledInterventions: 0,
  });
  const [recentReclamations, setRecentReclamations] = useState([]);
  const [recentInterventions, setRecentInterventions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [articlesRes, reclamationsRes, interventionsRes] = await Promise.all([
        articlesAPI.getAll(),
        reclamationsAPI.getAll(),
        interventionsAPI.getAll(),
      ]);

      const articles = articlesRes.data;
      const reclamations = reclamationsRes.data;
      const interventions = interventionsRes.data;

      setStats({
        totalArticles: articles.length,
        activeArticles: articles.filter(a => a.isActive).length,
        totalReclamations: reclamations.length,
        pendingReclamations: reclamations.filter(r => r.status === 'EnAttente').length,
        totalInterventions: interventions.length,
        scheduledInterventions: interventions.filter(i => i.status === 'Planifiee').length,
      });

      setRecentReclamations(reclamations.slice(0, 5));
      setRecentInterventions(interventions.slice(0, 5));
    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status, type = 'reclamation') => {
    const reclamationStyles = {
      EnAttente: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'En attente' },
      EnCours: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'En cours' },
      Resolue: { bg: 'bg-green-100', text: 'text-green-800', label: 'Résolue' },
      InterventionCreee: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Intervention créée' },
      Cloturee: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Clôturée' },
    };
    
    const interventionStyles = {
      Planifiee: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Planifiée' },
      EnCours: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'En cours' },
      Terminee: { bg: 'bg-green-100', text: 'text-green-800', label: 'Terminée' },
      Annulee: { bg: 'bg-red-100', text: 'text-red-800', label: 'Annulée' },
    };

    const styles = type === 'intervention' ? interventionStyles : reclamationStyles;
    const style = styles[status] || { bg: 'bg-gray-100', text: 'text-gray-800', label: status };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${style.bg} ${style.text}`}>
        {style.label}
      </span>
    );
  };

  if (loading) {
    return <LoadingSpinner text="Chargement du tableau de bord..." />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Tableau de bord Administrateur
        </h1>
        <p className="text-gray-600 mt-2">Bienvenue, {user?.firstName} {user?.lastName}</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <p className="text-blue-100 text-sm">Total Articles</p>
          <p className="text-3xl font-bold mt-2">{stats.totalArticles}</p>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <p className="text-green-100 text-sm">Articles Actifs</p>
          <p className="text-3xl font-bold mt-2">{stats.activeArticles}</p>
        </div>
        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <p className="text-purple-100 text-sm">Réclamations</p>
          <p className="text-3xl font-bold mt-2">{stats.totalReclamations}</p>
        </div>
        <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
          <p className="text-yellow-100 text-sm">En Attente</p>
          <p className="text-3xl font-bold mt-2">{stats.pendingReclamations}</p>
        </div>
        <div className="card bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
          <p className="text-indigo-100 text-sm">Interventions</p>
          <p className="text-3xl font-bold mt-2">{stats.totalInterventions}</p>
        </div>
        <div className="card bg-gradient-to-br from-teal-500 to-teal-600 text-white">
          <p className="text-teal-100 text-sm">Planifiées</p>
          <p className="text-3xl font-bold mt-2">{stats.scheduledInterventions}</p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Link to="/admin/articles" className="card hover:shadow-lg transition-shadow text-center">
          <div className="text-4xl mb-2">📦</div>
          <h3 className="font-bold">Gérer le Catalogue</h3>
          <p className="text-sm text-gray-600">Ajouter/modifier des articles</p>
        </Link>
        <Link to="/admin/reclamations" className="card hover:shadow-lg transition-shadow text-center">
          <div className="text-4xl mb-2">📋</div>
          <h3 className="font-bold">Réclamations</h3>
          <p className="text-sm text-gray-600">Traiter les demandes clients</p>
        </Link>
        <Link to="/admin/interventions" className="card hover:shadow-lg transition-shadow text-center">
          <div className="text-4xl mb-2">🔧</div>
          <h3 className="font-bold">Interventions</h3>
          <p className="text-sm text-gray-600">Planifier les interventions</p>
        </Link>
        <div className="card bg-gray-50 text-center">
          <div className="text-4xl mb-2">📊</div>
          <h3 className="font-bold text-gray-400">Rapports</h3>
          <p className="text-sm text-gray-400">Bientôt disponible</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Reclamations */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Réclamations Récentes</h2>
            <Link to="/admin/reclamations" className="text-primary-600 hover:underline text-sm">
              Voir tout →
            </Link>
          </div>
          {recentReclamations.length === 0 ? (
            <p className="text-gray-500 text-center py-4">Aucune réclamation</p>
          ) : (
            <div className="space-y-3">
              {recentReclamations.map((reclamation) => (
                <div key={reclamation.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">{reclamation.title}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(reclamation.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  {getStatusBadge(reclamation.status)}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Interventions */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Interventions Récentes</h2>
            <Link to="/admin/interventions" className="text-primary-600 hover:underline text-sm">
              Voir tout →
            </Link>
          </div>
          {recentInterventions.length === 0 ? (
            <p className="text-gray-500 text-center py-4">Aucune intervention</p>
          ) : (
            <div className="space-y-3">
              {recentInterventions.map((intervention) => (
                <div key={intervention.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Intervention #{intervention.id}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(intervention.scheduledDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  {getStatusBadge(intervention.status, 'intervention')}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
