import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { clientArticlesAPI, articlesAPI, clientInfoAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ClientArticles = () => {
  const [myArticles, setMyArticles] = useState([]);
  const [allArticles, setAllArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [clientId, setClientId] = useState(null);
  const [hasClientInfo, setHasClientInfo] = useState(true);
  const [formData, setFormData] = useState({
    articleId: '',
    purchaseDate: '',
    serialNumber: '',
    invoiceNumber: '',
    notes: '',
  });
  const [addLoading, setAddLoading] = useState(false);
  const [selectedArticlePreview, setSelectedArticlePreview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const clientInfoRes = await clientInfoAPI.getMyInfo();
      const id = clientInfoRes.data.id;
      setClientId(id);
      setHasClientInfo(true);

      const [myArticlesRes, allArticlesRes] = await Promise.all([
        clientArticlesAPI.getByClient(id),
        articlesAPI.getAll(),
      ]);

      // Si le backend ne renvoie pas l'objet `article` dans les clientArticles,
      // tenter de récupérer les fiches articles individuellement afin d'afficher les infos.
      const rawMyArticles = myArticlesRes.data;
      const enrichedMyArticles = await Promise.all(rawMyArticles.map(async (ca) => {
        if (!ca.article && ca.articleId) {
          try {
            const aRes = await articlesAPI.getById(ca.articleId);
            return { ...ca, article: aRes.data };
          } catch (err) {
            return ca;
          }
        }
        return ca;
      }));

      setMyArticles(enrichedMyArticles);
      setAllArticles(allArticlesRes.data);
    } catch (error) {
      if (error.response?.status === 404) {
        // User hasn't completed their profile yet
        setHasClientInfo(false);
        // Still try to load all articles for display
        try {
          const allArticlesRes = await articlesAPI.getAll();
          setAllArticles(allArticlesRes.data);
        } catch (e) {
          console.error('Erreur chargement catalogue:', e);
        }
      } else {
        console.error('Erreur chargement articles:', error);
        setError('Impossible de charger les articles. Vérifiez que le backend est démarré.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddArticle = async (e) => {
    e.preventDefault();
    setError('');

    try {
      setAddLoading(true);
      const payload = {
        ...formData,
        articleId: Number(formData.articleId),
      };
      await clientArticlesAPI.add(clientId, payload);
      setShowAddModal(false);
      setFormData({
        articleId: '',
        purchaseDate: '',
        serialNumber: '',
        invoiceNumber: '',
        notes: '',
      });
      setSelectedArticlePreview(null);
      await loadData();
    } catch (error) {
      setError(error.response?.data?.message || "Erreur lors de l'ajout de l'article");
    } finally {
      setAddLoading(false);
    }
  };

  // Mettre à jour l'aperçu de l'article sélectionné
  const handleArticleChange = (value) => {
    setFormData({ ...formData, articleId: value });
    const found = allArticles.find((a) => String(a.id) === String(value));
    setSelectedArticlePreview(found || null);
  };

  const getWarrantyStatus = (article) => {
    if (article.isUnderWarranty) {
      const endDate = new Date(article.warrantyEndDate);
      const daysLeft = Math.ceil((endDate - new Date()) / (1000 * 60 * 60 * 24));
      return {
        status: 'Sous garantie',
        className: 'badge-success',
        icon: '✓',
        message: `Expire le ${endDate.toLocaleDateString('fr-FR')} (${daysLeft} jours)`,
        isValid: true,
      };
    }
    return {
      status: 'Hors garantie',
      className: 'badge-danger',
      icon: '✕',
      message: 'Garantie expirée',
      isValid: false,
    };
  };

  if (loading) {
    return <LoadingSpinner text="Chargement de vos articles..." />;
  }

  // Show profile completion message if user hasn't completed their profile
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
                    Pour ajouter des articles, veuillez d'abord compléter vos informations de profil (adresse, ville, code postal).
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
      {/* Page Header */}
      <div className="page-header">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div>
              <h1 className="page-title">Mes Articles</h1>
              <p className="page-subtitle">Gérez vos articles et leurs garanties</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Ajouter un article
          </button>
        </div>
      </div>

      {myArticles.length === 0 ? (
        <div className="card text-center py-16">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Aucun article enregistré</h3>
          <p className="text-gray-600 mb-6">
            Ajoutez vos articles pour pouvoir créer des réclamations
          </p>
          <button onClick={() => setShowAddModal(true)} className="btn-primary inline-flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Ajouter mon premier article
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myArticles.map((clientArticle) => {
            const warranty = getWarrantyStatus(clientArticle);
            return (
              <div key={clientArticle.id} className="card card-hover">
                {/* Header with warranty badge */}
                <div className="flex justify-between items-start mb-4">
                  <span className={warranty.className}>
                    {warranty.icon} {warranty.status}
                  </span>
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-100 to-green-100 rounded-xl flex items-center justify-center">
                    <span className="text-xl">
                      {clientArticle.article?.category === 'Sanitaire' ? '🚿' : '🔥'}
                    </span>
                  </div>
                </div>

                {/* Article Info */}
                <h3 className="font-bold text-lg text-gray-900 mb-3">{clientArticle.article?.name}</h3>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg">
                    <span className="text-gray-400">🏷️</span>
                    <span className="text-gray-600">Réf:</span>
                    <span className="font-medium text-gray-900">{clientArticle.article?.reference}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg">
                    <span className="text-gray-400">🏢</span>
                    <span className="text-gray-600">Marque:</span>
                    <span className="font-medium text-gray-900">{clientArticle.article?.brand}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg">
                    <span className="text-gray-400">📋</span>
                    <span className="text-gray-600">N° Série:</span>
                    <span className="font-medium text-gray-900">{clientArticle.serialNumber}</span>
                  </div>
                </div>
                
                {/* Purchase & Warranty Info */}
                <div className={`mt-4 pt-4 border-t-2 ${warranty.isValid ? 'border-emerald-100' : 'border-red-100'}`}>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                      <div className="text-blue-600 text-xs font-medium mb-1">📅 Date d'achat</div>
                      <div className="font-semibold text-gray-900">
                        {new Date(clientArticle.purchaseDate).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg border border-purple-100">
                      <div className="text-purple-600 text-xs font-medium mb-1">🛡️ Garantie</div>
                      <div className="font-semibold text-gray-900">{clientArticle.article?.warrantyMonths} mois</div>
                    </div>
                  </div>
                  <p className={`text-xs mt-3 px-3 py-2 rounded-lg ${warranty.isValid ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                    {warranty.message}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Ajouter Article */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content max-w-2xl">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-emerald-500 to-green-600 -m-6 mb-6 p-6 rounded-t-2xl">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-white">Ajouter un article</h2>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-white/80 hover:text-white hover:bg-white/20 rounded-xl p-2 transition-all"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {error && (
              <div className="alert-error mb-5">
                <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleAddArticle} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    Article *
                  </span>
                </label>
                <select
                  required
                  value={formData.articleId}
                  onChange={(e) => handleArticleChange(e.target.value)}
                  className="input-field"
                >
                  <option value="">Sélectionner un article</option>
                  {allArticles.map((article) => (
                    <option key={article.id} value={article.id}>
                      {article.name} - {article.brand} ({article.reference})
                    </option>
                  ))}
                </select>
              </div>

              {allArticles.length === 0 && (
                <div className="alert-warning">
                  <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <span>Aucune fiche article disponible. Vérifiez que le backend fournit des articles.</span>
                </div>
              )}

              {selectedArticlePreview && (
                <div className="bg-gradient-to-br from-emerald-50 to-green-50 p-4 rounded-xl border border-emerald-200">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </div>
                    <span className="font-semibold text-emerald-800">Aperçu de l'article</span>
                  </div>
                  <div className="text-gray-800 font-medium">{selectedArticlePreview.name} — {selectedArticlePreview.brand}</div>
                  <div className="text-gray-600 text-sm mt-1">🏷️ Réf: {selectedArticlePreview.reference} • 🛡️ Garantie: {selectedArticlePreview.warrantyMonths} mois</div>
                  {selectedArticlePreview.description && (
                    <div className="text-gray-600 text-sm mt-2 bg-white/60 p-2 rounded-lg">{selectedArticlePreview.description}</div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Date d'achat *
                    </span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.purchaseDate}
                    onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                      Numéro de série *
                    </span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.serialNumber}
                    onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                    className="input-field"
                    placeholder="SN-2024-001"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Numéro de facture
                  </span>
                </label>
                <input
                  type="text"
                  value={formData.invoiceNumber}
                  onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                  className="input-field"
                  placeholder="INV-2024-001"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                    </svg>
                    Notes
                  </span>
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="input-field"
                  rows="3"
                  placeholder="Informations supplémentaires..."
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-success flex items-center justify-center gap-2"
                  disabled={addLoading || !formData.articleId || allArticles.length === 0}
                >
                  {addLoading ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Ajout en cours...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Ajouter l'article
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientArticles;