import { useNavigate, Link, useLocation } from "react-router-dom";
import { createOrder } from "../DolibarrApi";
import { formatPriceDT } from "../utils/priceFormatter";

export default function CartPage({ cart, setCart, user }) {
  const navigate = useNavigate();
  const location = useLocation();

  /**
   * Met à jour la quantité d'un produit dans le panier.
   * @param {number} productId L'ID du produit à mettre à jour.
   * @param {number|string} newQty La nouvelle quantité souhaitée.
   */
  const updateQuantity = (productId, newQty) => {
    const qty = Number(newQty);
    
    // **Contrôle de Saisie :** Vérifie que la quantité est un nombre valide >= 0
    if (isNaN(qty) || qty < 0) { 
        alert("⚠️ La quantité doit être un nombre positif.");
        return;
    }
    
    if (qty === 0) {
      // Supprimer l'article si la quantité est 0
      setCart(cart.filter(item => item.id !== productId));
    } else {
      // Mettre à jour la quantité
      setCart(cart.map(item =>
        item.id === productId ? { ...item, qty } : item
      ));
    }
  };

  // Calcul du total HT (somme des prix unitaires * quantité)
  const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);

  const placeOrder = async () => {
    try {
      const socid = user?.socid;
      if (!socid) {
        // Redirige vers la page de connexion si l'utilisateur n'est pas connecté
        navigate("/login", { state: { from: location.pathname } });
        return;
      }
      
      if (cart.length === 0) {
        alert("⚠️ Votre panier est vide. Ajoutez des produits avant de commander.");
        return;
      }
      
      // Créer la commande via l'API Dolibarr
      const orderId = await createOrder(socid, cart); 
      
      alert(`✅ Commande créée (brouillon). ID: ${orderId}`);
      setCart([]); // Vider le panier après succès
      
      // Rediriger vers la page de confirmation
      navigate(`/order/confirmation?id=${orderId}`); 
      
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      console.error("Erreur Dolibarr:", status, data || err.message);
      
      // Affichage d'une alerte d'erreur détaillée
      alert(`❌ Erreur lors de la création de la commande (${status || "Network"}): ${data?.error || data?.message || err.message}`);
    }
  };

  // Affichage si le panier est vide
  if (cart.length === 0) {
    return (
      <div className="container my-5">
        <h1 className="fw-bolder mb-4 text-dark-charcoal">Votre Panier</h1>
        <div className="alert alert-info text-center">
          Votre panier est **vide**. <Link to="/products">Découvrez nos produits !</Link>
        </div>
      </div>
    );
  }

  // Calcul de la TVA estimée (basé sur 3% comme dans le code original)
  const estimatedTax = total * 0.06;
  const grandTotal = total + estimatedTax;

  return (
    <main className="py-5 bg-light">
      <div className="container container-xl">
        <h1 className="fw-bolder mb-4 text-dark-charcoal">Votre Panier</h1>
        <div className="row g-4">

          {/* Articles du Panier */}
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-0">
                {cart.map((item) => (
                  <div key={item.id} className="d-flex align-items-center cart-item p-3 p-md-4">
                    <img
                      src={item.imageUrl || "/images/default-product.png"}
                      className="product-img-sm me-3"
                      alt={item.label}
                    />
                    <div className="flex-grow-1">
                      <h5 className="fw-semibold mb-1 text-dark-charcoal">{item.label}</h5>
                      <p className="mb-2 small text-secondary">Prix unitaire : {formatPriceDT(item.price)}</p>
                      
                      {/* Contrôle de la Quantité */}
                      <div className="input-group input-group-sm quantity-control mt-2" style={{ width: '130px' }}>
                        <button
                          className="btn btn-outline-secondary"
                          type="button"
                          onClick={() => updateQuantity(item.id, item.qty - 1)}
                          disabled={item.qty <= 1} // Désactiver si quantité est déjà 1
                        >
                          <i className="bi bi-dash"></i>
                        </button>
                        <input
                          type="number"
                          className="form-control text-center"
                          value={item.qty}
                          min="1"
                          onChange={(e) => updateQuantity(item.id, e.target.value)}
                        />
                        <button
                          className="btn btn-outline-secondary"
                          type="button"
                          onClick={() => updateQuantity(item.id, item.qty + 1)}
                        >
                          <i className="bi bi-plus"></i>
                        </button>
                      </div>
                    </div>
                    
                    <div className="text-end d-flex flex-column align-items-end ms-3">
                      <span className="fw-bolder text-accent-cyan fs-5 mb-2">
                        {formatPriceDT(item.price * item.qty)}
                      </span>
                      {/* Bouton Supprimer */}
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => updateQuantity(item.id, 0)}
                      >
                        <i className="bi bi-trash"></i> Supprimer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Résumé de la Commande */}
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm p-3">
              <div className="card-body">
                <h2 className="fw-bold mb-4 text-dark-charcoal fs-4">Résumé de la Commande</h2>

                <div className="d-flex justify-content-between mb-2 small">
                  <span>Sous-total ({cart.length} articles)</span>
                  <span className="fw-semibold">{formatPriceDT(total)}</span>
                </div>

                <div className="d-flex justify-content-between mb-2 small">
                  <span>Frais de livraison estimés</span>
                  <span className="text-success fw-bolder">À déterminer (TBD)</span>
                </div>

                <div className="d-flex justify-content-between mb-4 small">
                  <span>Taxe</span>
                  <span>Incluse</span>
                </div>

                <hr />

                <div className="d-flex justify-content-between mb-4">
                  <span className="fs-5 fw-bolder text-dark-charcoal">Total de la Commande</span>
                  <span className="fs-5 fw-bolder text-accent-cyan">
                    {formatPriceDT(total)}
                  </span>
                </div>

                {/* Bouton de Passage à la Caisse */}
                <button
                  onClick={placeOrder}
                  className="btn btn-lg btn-accent-cyan w-100 shadow"
                  disabled={cart.length === 0}
                >
                  <i className="bi bi-lock-fill me-2"></i>
                  {user ? "Passer à la Caisse" : "Connectez-vous"}
                </button>

                {!user && (
                  <p className="mt-2 text-danger text-center small">
                    Veuillez vous **connecter** pour valider votre commande.
                  </p>
                )}

                <div className="mt-3 text-center small text-secondary">
                  <p className="mb-0">La livraison est **GRATUITE** pour toute commande supérieure à 300 DT.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Continuer les Achats */}
        <div className="mt-4">
          <Link to="/products" className="btn btn-outline-secondary rounded-pill px-4">
            <i className="bi bi-arrow-left me-2"></i> Continuer mes Achats
          </Link>
        </div>
      </div>
    </main>
  );
}