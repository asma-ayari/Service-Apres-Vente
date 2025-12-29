import { useState, useEffect } from 'react';
import { articlesAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminArticles = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [categories, setCategories] = useState([]);
  
  const [formData, setFormData] = useState({
    reference: '',
    name: '',
    category: '',
    description: '',
    price: '',
    warrantyMonths: '',
    brand: '',
    model: '',
    imageUrl: '',
    isActive: true,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [articlesRes, categoriesRes] = await Promise.all([
        articlesAPI.getAll(),
        articlesAPI.getCategories(),
      ]);
      setArticles(articlesRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Erreur chargement articles:', error);
      setError('Erreur lors du chargement des articles');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const resetForm = () => {
    setFormData({
      reference: '',
      name: '',
      category: '',
      description: '',
      price: '',
      warrantyMonths: '',
      brand: '',
      model: '',
      imageUrl: '',
      isActive: true,
    });
    setEditingArticle(null);
    setError('');
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (article) => {
    setEditingArticle(article);
    setFormData({
      reference: article.reference,
      name: article.name,
      category: article.category,
      description: article.description,
      price: article.price.toString(),
      warrantyMonths: article.warrantyMonths.toString(),
      brand: article.brand,
      model: article.model,
      imageUrl: article.imageUrl || '',
      isActive: article.isActive,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        warrantyMonths: parseInt(formData.warrantyMonths),
      };

      if (editingArticle) {
        await articlesAPI.update(editingArticle.id, payload);
        setSuccess('Article mis à jour avec succès');
      } else {
        await articlesAPI.create(payload);
        setSuccess('Article créé avec succès');
      }

      setShowModal(false);
      resetForm();
      loadData();
    } catch (error) {
      setError(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir désactiver cet article ?')) return;

    try {
      await articlesAPI.delete(id);
      setSuccess('Article désactivé avec succès');
      loadData();
    } catch (error) {
      setError(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const filteredArticles = filterCategory
    ? articles.filter(a => a.category === filterCategory)
    : articles;

  if (loading) {
    return <LoadingSpinner text="Chargement du catalogue..." />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion du Catalogue</h1>
          <p className="text-gray-600 mt-2">Gérez les articles disponibles</p>
        </div>
        <button onClick={openCreateModal} className="btn-primary">
          + Nouvel Article
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg">
          {success}
        </div>
      )}

      {/* Filter */}
      <div className="card mb-6">
        <div className="flex items-center gap-4">
          <label className="font-medium">Filtrer par catégorie:</label>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="input-field max-w-xs"
          >
            <option value="">Toutes les catégories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <span className="text-gray-500">
            {filteredArticles.length} article(s)
          </span>
        </div>
      </div>

      {/* Articles Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Référence</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Nom</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Catégorie</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Marque</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Prix</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Garantie</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Statut</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredArticles.map((article) => (
                <tr key={article.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-mono">{article.reference}</td>
                  <td className="px-4 py-3 text-sm font-medium">{article.name}</td>
                  <td className="px-4 py-3 text-sm">{article.category}</td>
                  <td className="px-4 py-3 text-sm">{article.brand}</td>
                  <td className="px-4 py-3 text-sm">{article.price.toFixed(2)} DT</td>
                  <td className="px-4 py-3 text-sm">{article.warrantyMonths} mois</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      article.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {article.isActive ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(article)}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDelete(article.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Désactiver
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">
                  {editingArticle ? 'Modifier l\'article' : 'Nouvel article'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Référence *
                    </label>
                    <input
                      type="text"
                      name="reference"
                      required
                      disabled={!!editingArticle}
                      value={formData.reference}
                      onChange={handleChange}
                      className="input-field disabled:bg-gray-100"
                      placeholder="ART-001"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nom *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="Nom de l'article"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Catégorie *
                    </label>
                    <select
                      name="category"
                      required
                      value={formData.category}
                      onChange={handleChange}
                      className="input-field"
                    >
                      <option value="">Sélectionner</option>
                      <option value="Sanitaire">Sanitaire</option>
                      <option value="Chauffage">Chauffage</option>
                      <option value="Climatisation">Climatisation</option>
                      <option value="Électroménager">Électroménager</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Marque *
                    </label>
                    <input
                      type="text"
                      name="brand"
                      required
                      value={formData.brand}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="Marque"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Modèle
                    </label>
                    <input
                      type="text"
                      name="model"
                      value={formData.model}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="Modèle"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Prix (DT) *
                    </label>
                    <input
                      type="number"
                      name="price"
                      required
                      min="0"
                      step="0.01"
                      value={formData.price}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Garantie (mois) *
                    </label>
                    <input
                      type="number"
                      name="warrantyMonths"
                      required
                      min="0"
                      value={formData.warrantyMonths}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="12"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      URL Image
                    </label>
                    <input
                      type="url"
                      name="imageUrl"
                      value={formData.imageUrl}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="input-field"
                    rows="3"
                    placeholder="Description de l'article..."
                  />
                </div>

                {editingArticle && (
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="isActive"
                      id="isActive"
                      checked={formData.isActive}
                      onChange={handleChange}
                      className="mr-2"
                    />
                    <label htmlFor="isActive" className="text-sm text-gray-700">
                      Article actif
                    </label>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 btn-secondary"
                  >
                    Annuler
                  </button>
                  <button type="submit" className="flex-1 btn-primary">
                    {editingArticle ? 'Mettre à jour' : 'Créer'}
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

export default AdminArticles;
