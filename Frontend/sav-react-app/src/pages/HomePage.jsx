import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Bienvenue chez <span className="text-primary-600">SAV Pro</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Votre service après-vente professionnel pour articles sanitaires et chauffages centraux
          </p>
          
          {!isAuthenticated() && (
            <div className="flex gap-4 justify-center">
              <Link to="/register" className="btn-primary text-lg px-8 py-3">
                Créer un compte
              </Link>
              <Link to="/login" className="btn-secondary text-lg px-8 py-3">
                Se connecter
              </Link>
            </div>
          )}

          {isAuthenticated() && (
            <div className="flex gap-4 justify-center">
              {isAdmin() ? (
                <Link to="/admin/dashboard" className="btn-primary text-lg px-8 py-3">
                  Accéder au Dashboard Admin
                </Link>
              ) : (
                <Link to="/client/dashboard" className="btn-primary text-lg px-8 py-3">
                  Accéder à mon espace
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <div className="card text-center">
            <div className="text-5xl mb-4">📋</div>
            <h3 className="text-xl font-bold mb-2">Gestion des Réclamations</h3>
            <p className="text-gray-600">
              Soumettez vos réclamations facilement et suivez leur traitement en temps réel
            </p>
          </div>

          <div className="card text-center">
            <div className="text-5xl mb-4">🔧</div>
            <h3 className="text-xl font-bold mb-2">Interventions Techniques</h3>
            <p className="text-gray-600">
              Planification et suivi des interventions par nos techniciens qualifiés
            </p>
          </div>

          <div className="card text-center">
            <div className="text-5xl mb-4">💰</div>
            <h3 className="text-xl font-bold mb-2">Gestion de Garantie</h3>
            <p className="text-gray-600">
              Vérification automatique de la garantie et facturation transparente
            </p>
          </div>
        </div>

        {/* Services */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-center mb-12">Nos Services</h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <div className="flex items-start space-x-4 p-6 bg-white rounded-lg shadow-md">
              <div className="text-3xl">🚿</div>
              <div>
                <h4 className="font-bold text-lg mb-2">Articles Sanitaires</h4>
                <p className="text-gray-600">
                  Robinetterie, lavabos, douches, WC et tous accessoires sanitaires
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4 p-6 bg-white rounded-lg shadow-md">
              <div className="text-3xl">🔥</div>
              <div>
                <h4 className="font-bold text-lg mb-2">Chauffage Central</h4>
                <p className="text-gray-600">
                  Chaudières, radiateurs, thermostats et systèmes de chauffage
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4 p-6 bg-white rounded-lg shadow-md">
              <div className="text-3xl">⚡</div>
              <div>
                <h4 className="font-bold text-lg mb-2">Intervention Rapide</h4>
                <p className="text-gray-600">
                  Prise en charge rapide sous 48h pour toute réclamation
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4 p-6 bg-white rounded-lg shadow-md">
              <div className="text-3xl">✅</div>
              <div>
                <h4 className="font-bold text-lg mb-2">Garantie jusqu'à 3 ans</h4>
                <p className="text-gray-600">
                  Protection étendue sur tous nos articles selon les modèles
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        {!isAuthenticated() && (
          <div className="mt-20 text-center bg-primary-600 text-white rounded-lg p-12">
            <h2 className="text-3xl font-bold mb-4">Prêt à commencer ?</h2>
            <p className="text-lg mb-6 opacity-90">
              Créez votre compte en quelques minutes et accédez à tous nos services
            </p>
            <Link to="/register" className="inline-block bg-white text-primary-600 px-8 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors">
              Créer un compte maintenant
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;