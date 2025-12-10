import { useParams } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getProducts,
  getProductDocuments,
  getProductImageUrl
} from "../DolibarrApi";
import Loader from "../components/Loader";

export default function ProductDetailPage({ cart, setCart }) {
  const { id } = useParams();
  const [qty, setQty] = useState(1);
  const [qtyError, setQtyError] = useState(null); // Nouvel état pour les erreurs de quantité

  // Récupérer le produit avec son image
  const {
    data: product,
    isLoading,
    error
  } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const products = await getProducts();
      // Chercher le produit correspondant à l'ID dans la liste
      const p = products.find((prod) => String(prod.id) === id); 
      if (!p) return null;

      let imageUrl = null;
      try {
        // Tenter de récupérer les documents (images) associés au produit
        const docs = await getProductDocuments(p.id);
        if (docs.length > 0) {
          imageUrl = getProductImageUrl(docs[0]);
        }
      } catch {
        // Ignorer l'erreur si l'image n'est pas trouvée
        imageUrl = null;
      }
      return { ...p, imageUrl };
    },
    staleTime: 5 * 60 * 1000 // Mise en cache pendant 5 minutes
  });

  // Fonction de formatage du prix en DT
  const formatPrice = (price) =>
    new Intl.NumberFormat("fr-TN", {
      minimumFractionDigits: 3,
      maximumFractionDigits: 3,
    }).format(price) + " DT";

  // Contrôle de la saisie de quantité
  const handleQtyChange = (e) => {
    setQtyError(null);
    const value = Number(e.target.value);
    
    if (isNaN(value) || value < 1) {
      // Afficher l'erreur en rouge
      setQtyError("La quantité doit être un nombre entier positif (minimum 1)."); 
      setQty(1);
    } else {
      setQty(value);
    }
  };

  const addToCart = () => {
    if (qty < 1) {
      setQtyError("Veuillez sélectionner au moins 1 article.");
      return;
    }
    
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        // Mettre à jour la quantité si le produit existe déjà
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + qty } : item
        );
      }
      // Ajouter le nouveau produit au panier
      return [...prev, { ...product, qty }];
    });
    alert(`✅ ${qty} × ${product.label} ajouté au panier avec succès.`);
  };

  // Gestion des états de chargement et des erreurs
  if (isLoading) return <Loader />;
  if (error) return <p className="p-4 text-danger">❌ Erreur lors du chargement des détails du produit.</p>;
  if (!product) return <p className="p-4">🔎 Produit introuvable.</p>;

  return (
    <main className="py-5 bg-light">
      <div className="container container-xl">

        {/* Fil d'Ariane */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <a href="/" className="text-decoration-none text-secondary">Accueil</a>
            </li>
            <li className="breadcrumb-item">
              <a href="/products" className="text-decoration-none text-secondary">Produits</a>
            </li>
            <li className="breadcrumb-item active text-dark-charcoal fw-semibold" aria-current="page">
              {product.label}
            </li>
          </ol>
        </nav>

        {/* Carte du Produit */}
        <div className="card border-0 shadow-sm p-4 mb-5">
          <div className="row g-5">
            <div className="col-lg-5 text-center">
              <img
                src={product.imageUrl || "/images/default-product.png"}
                alt={product.label}
                className="product-image shadow"
                style={{ maxHeight: "500px", objectFit: "contain" }}
              />
            </div>

            <div className="col-lg-7">
              <span className="badge bg-brand-blue mb-2 fw-semibold">NOUVEAU</span>
              <h1 className="fw-bolder mb-3 text-dark-charcoal">{product.label}</h1>

              {/* Prix */}
              <div className="mb-4">
                <span className="fw-bolder text-accent-cyan price-badge">{formatPrice(product.price)}</span>
                <span className="text-secondary small ms-2">
                  Prix de détail suggéré (PDSF) : <del>{formatPrice(product.price * 1.1)}</del>
                </span>
              </div>

              <p className="lead text-secondary">Performance élevée : {product.label}.</p>
              <hr />

              {/* Contrôle de la Quantité + Ajouter au Panier */}
              <div className="d-flex align-items-start flex-column flex-md-row align-items-md-center mb-4">
                
                <div className="d-flex flex-column me-md-3 mb-3 mb-md-0">
                  <div className="input-group input-group-sm quantity-control" style={{ width: "130px" }}>
                    <button
                      className="btn btn-outline-secondary"
                      type="button"
                      onClick={() => setQty(Math.max(1, qty - 1))}
                    >
                      <i className="bi bi-dash"></i>
                    </button>
                    <input
                      type="number"
                      className={`form-control text-center ${qtyError ? 'is-invalid' : ''}`}
                      value={qty}
                      min="1"
                      onChange={handleQtyChange}
                    />
                    <button
                      className="btn btn-outline-secondary"
                      type="button"
                      onClick={() => setQty(qty + 1)}
                    >
                      <i className="bi bi-plus"></i>
                    </button>
                  </div>
                  {/* Message d'erreur de quantité */}
                  {qtyError && <div className="text-danger small mt-1">{qtyError}</div>} 
                </div>

                <button onClick={addToCart} className="btn btn-lg btn-accent-cyan flex-grow-1 shadow w-100 w-md-auto">
                  <i className="bi bi-cart-plus-fill me-2"></i> Ajouter au panier
                </button>
              </div>

              <div className="small text-secondary mt-3">
                <p className="mb-1"><i className="bi bi-shield-check me-2 text-success"></i> Garantie limitée d'un an incluse</p>
                <p className="mb-0"><i className="bi bi-clock-history me-2 text-warning"></i> Stock Faible</p>
              </div>
            </div>
          </div>
        </div>

        {/* Description uniquement, rendu HTML */}
        <div className="card border-0 shadow-sm">
          <div className="card-body p-4">
            <h5 className="fw-bold mb-3">Description</h5>
            <div
              dangerouslySetInnerHTML={{
                __html: product.description || "Aucune description n'est disponible pour ce produit."
              }}
            />
          </div>
        </div>

      </div>
    </main>
  );
}