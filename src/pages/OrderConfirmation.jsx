import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { getOrder } from "../DolibarrApi";

export default function OrderConfirmation() {
  const [params] = useSearchParams();
  // Récupération de l'ID de la commande à partir des paramètres d'URL
  const orderId = Number(params.get("id")); 
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  // Effet pour charger les détails de la commande
  useEffect(() => {
    if (!orderId) return;
    getOrder(orderId)
      .then(setDetails)
      .catch((err) => {
        // En cas d'erreur lors de la récupération (logique pour le débogage)
        console.error("Erreur récupération commande:", err.response?.data || err.message);
        // Utilisation d'un alert standard, à remplacer par un état/message d'erreur si nécessaire
        alert("❌ Erreur lors de la récupération de la commande. Veuillez réessayer plus tard."); 
      })
      // Quoi qu'il arrive, arrête le chargement
      .finally(() => setLoading(false)); 
  }, [orderId]);

  // Fonction utilitaire pour formater le prix en Dinars Tunisiens (DT)
  const formatPrice = (price) =>
    new Intl.NumberFormat("fr-TN", {
      minimumFractionDigits: 3,
      maximumFractionDigits: 3
    }).format(price) + " DT";

  // --- Affichage des états de chargement et d'erreur ---

  if (!orderId) {
    return (
      <div className="container my-4">
        <h1>Confirmation de Commande</h1>
        <p className="text-danger">❌ **Aucun ID de commande fourni** dans l'URL.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container my-4">
        <h1>Confirmation de Commande</h1>
        <p>Chargement des détails de la commande...</p>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="container my-4">
        <h1 className="text-danger">Confirmation de Commande</h1>
        <p className="text-danger">❌ **Impossible de récupérer les détails de la commande** (ID: {orderId}).</p>
      </div>
    );
  }

  // Calcul du total HT (basé sur la ligne de Dolibarr, pas le total TTC)
  const total = Array.isArray(details.lines)
    ? details.lines.reduce((acc, line) => acc + (line.subprice * line.qty), 0)
    : 0;



  return (
    <main className="py-5 bg-light">
      <div className="container container-xl">
        <div className="row justify-content-center">
          <div className="col-lg-10">

            {/* Boîte de Confirmation */}
            <div className="confirmation-box shadow-lg text-center mb-5">
              <i className="bi bi-check-circle-fill text-brand-blue display-3 mb-3"></i>
              <h1 className="fw-bolder mb-2 text-dark-charcoal">Commande Placé avec Succès !</h1>
              <p className="lead text-secondary mb-4">
                Votre commande <strong>#{details.ref || details.id}</strong> a été confirmée et est en cours de traitement.
              </p>

              <div className="alert alert-info py-2" role="alert">
                <i className="bi bi-truck me-2"></i> Livraison Estimée : <strong>À planifier</strong>
              </div>

              <Link
                to={`/order/confirmation?id=${orderId}`}
                className="btn btn-accent-cyan btn-lg rounded-pill px-4 mt-3"
              >
                <i className="bi bi-box-seam me-2"></i> Voir les détails de la commande
              </Link>
            </div>

            {/* Détails de la Commande */}
            <div className="row g-4">
              <div className="col-md-6">
                <div className="card order-detail-card p-3 shadow-sm h-100">
                  <div className="card-body">
                    <h5 className="fw-bold mb-3 text-dark-charcoal">
                      <i className="bi bi-geo-alt-fill me-2 text-brand-blue"></i> Adresse de livraison
                    </h5>
                    <p className="mb-1 fw-semibold">{details?.thirdparty?.name || "Client"}</p>
                    <p className="mb-1 small text-secondary">{details?.thirdparty?.address || "—"}</p>
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="card order-detail-card p-3 shadow-sm h-100">
                  <div className="card-body">
                    <h5 className="fw-bold mb-3 text-dark-charcoal">
                      <i className="bi bi-credit-card-fill me-2 text-brand-blue"></i> Informations de Paiement
                    </h5>
                    <p className="mb-1 small">Méthode de Paiement :</p>
                    <p className="mb-1 fw-semibold">En attente / Manuel</p>
                    <p className="mb-0 small text-secondary">Adresse de facturation : Identique à l'adresse de livraison</p>
                  </div>
                </div>
              </div>

              <div className="col-12">
                <div className="card order-detail-card p-4 shadow-sm">
                  <h5 className="fw-bold mb-3 text-dark-charcoal">
                    <i className="bi bi-list-task me-2 text-brand-blue"></i> Résumé de la commande
                  </h5>
                  <ul className="list-group list-group-flush small">
                    {Array.isArray(details.lines) && details.lines.map((line, idx) => (
                      <li key={idx} className="list-group-item d-flex justify-content-between align-items-center px-0">
                        <span>{line.product_label || line.label || `Produit ${line.fk_product}`} × {line.qty}</span>
                        <span className="fw-semibold">{formatPrice(line.subprice * line.qty)}</span>
                      </li>
                    ))}
                    <li className="list-group-item d-flex justify-content-between align-items-center px-0 fw-bold bg-light mt-2">
                      <span className="fs-6 text-dark-charcoal">Total de la Commande (HT)</span>
                      <span className="fs-6 text-accent-cyan">{formatPrice(total)}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Actions supplémentaires */}
            <div className="text-center mt-5">
              <Link to="/" className="btn btn-outline-secondary rounded-pill me-3 px-4">
                <i className="bi bi-house-fill me-2"></i> Retour à la page d'accueil
              </Link>
              <button className="btn btn-outline-secondary rounded-pill px-4" onClick={() => window.print()}>
                <i className="bi bi-printer me-2"></i> Imprimer le reçu
              </button>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}