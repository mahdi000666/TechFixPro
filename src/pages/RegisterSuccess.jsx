import { useLocation, Link } from "react-router-dom";

export default function RegisterSuccess() {
  // Récupère l'état passé par navigate (qui contient l'identifiant et le mot de passe)
  const { state } = useLocation(); 

  return (
    <main className="py-5 bg-light">
      <div className="container container-xl">
        <div className="row justify-content-center">
          <div className="col-lg-8">

            {/* Boîte de Succès */}
            <div className="success-box shadow-lg text-center mb-5">
              <i className="bi bi-person-check-fill text-brand-blue display-3 mb-3"></i>
              <h1 className="fw-bolder mb-2 text-dark-charcoal">
                Compte Créé avec Succès !
              </h1>
              <p className="lead text-secondary mb-4">
                Bienvenue dans la famille TechFix Pro. Vous pouvez maintenant vous connecter pour gérer votre profil et commencer vos achats.
              </p>

              {/* Boîte d'Identifiants */}
              <div className="credentials-box mx-auto mb-4">
                <h5 className="fw-bold mb-3 text-dark-charcoal">
                  <i className="bi bi-key-fill me-2 text-brand-blue"></i> Vos Nouveaux Identifiants
                </h5>

                <div className="d-flex justify-content-between mb-2 small">
                  <span>Nom d'utilisateur :</span>
                  <strong>{state?.username}</strong>
                </div>

                <div className="d-flex justify-content-between small">
                  <span>Mot de passe :</span>
                  <strong>{state?.password}</strong>
                </div>

                <hr className="my-3" />
                {/* Message d'avertissement en ROUGE */}
                <p className="mb-0 small text-danger fw-bold"> 
                  ⚠️ **IMPORTANT** : Veuillez copier et stocker votre mot de passe en toute sécurité.
                </p>
              </div>

              <Link
                to="/login"
                className="btn btn-accent-cyan btn-lg rounded-pill px-5 mt-3 shadow"
              >
                <i className="bi bi-box-arrow-in-right me-2"></i> Procéder à la Connexion
              </Link>
            </div>

            {/* Actions supplémentaires */}
            <div className="text-center mt-4">
              <Link
                to="/products"
                className="btn btn-outline-secondary rounded-pill me-3 px-4"
              >
                <i className="bi bi-house-fill me-2"></i> Parcourir les Produits
              </Link>
              <Link
                to="/profile"
                className="btn btn-outline-secondary rounded-pill px-4"
              >
                <i className="bi bi-person-circle me-2"></i> Mettre à jour le Profil
              </Link>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}