import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  searchProducts,
  getProductDocuments,
  getProductImageUrl,
} from "../DolibarrApi";

export default function SearchPage({ cart, setCart }) {
  const [params] = useSearchParams();
  // Récupérer le terme de recherche 'q' dans l'URL
  const query = params.get("q") || "";
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  // Exécuter la recherche chaque fois que le terme de recherche (query) change
  useEffect(() => {
    const fetchResults = async () => {
      try {
        // 1. Lancer la recherche de produits
        const prods = await searchProducts(query);
        
        // 2. Récupérer les images pour chaque produit
        const withImages = await Promise.all(
          prods.map(async (p) => {
            let imageUrl = null;
            try {
              const docs = await getProductDocuments(p.id);
              if (docs.length > 0) imageUrl = getProductImageUrl(docs[0]);
            } catch (err) {
              // Ignorer l'erreur si l'image n'est pas trouvée
            }
            // Normalisation de l'objet produit
            return {
              id: p.id,
              label: p.label || p.ref || "Produit",
              // Assurer que le prix est un nombre
              price: typeof p.price === "number" ? p.price : Number(p.price) || 0, 
              imageUrl,
            };
          })
        );
        setResults(withImages);
      } catch (err) {
        // Log de l'erreur en cas d'échec de l'API de recherche
        console.error("Erreur lors de la recherche de produits:", err); 
        // Note: Un état d'erreur pour l'UI pourrait être ajouté ici si l'on souhaite afficher un message d'erreur à l'utilisateur.
      } finally {
        setLoading(false);
      }
    };
    
    // N'exécuter la recherche que si un terme est présent
    if (query) fetchResults(); 
  }, [query]);

  // Fonction de formatage du prix en DT
  const formatPrice = (price) =>
    new Intl.NumberFormat("fr-TN", {
      minimumFractionDigits: 3,
      maximumFractionDigits: 3,
    }).format(price) + " DT";

  // Ajout d'un produit au panier
  const addToCart = (prod) => {
    setCart((prev) => {
      // Vérifier si le produit est déjà dans le panier
      const existing = prev.find((item) => item.id === prod.id); 
      if (existing) {
        // Si oui, incrémenter la quantité
        return prev.map((item) =>
          item.id === prod.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      // Sinon, ajouter le nouveau produit avec une quantité de 1
      return [...prev, { ...prod, qty: 1 }]; 
    });
  };

  return (
    <main className="py-5 bg-light">
      <div className="container container-xl">
        <h1 className="fw-bolder mb-3 text-dark-charcoal">
          Résultats de recherche pour "{query}"
        </h1>

        {loading ? (
          <p>Chargement des résultats...</p>
        ) : !query ? (
            <p>Veuillez entrer un terme de recherche.</p>
        ) : results.length === 0 ? (
          <p>Aucun produit trouvé correspondant à votre recherche.</p>
        ) : (
          <div className="row g-4">
            {results.map((prod) => (
              <div key={prod.id} className="col-lg-3 col-md-6">
                <div className="card border-0 shadow-sm product-card text-center h-100">
                  {/* Badge en ROUGE */}
                  <span className="badge bg-danger position-absolute top-0 start-0 m-2"> 
                    PROMO
                  </span>

                  {/* Image cliquable */}
                  <Link
                    to={`/product/${prod.id}`}
                    className="text-decoration-none"
                  >
                    <img
                      src={
                        prod.imageUrl ||
                        "http://localhost:8090/dolibarr/dolibarr_documents/produit/produit.svg"
                      }
                      className="card-img-top p-4"
                      alt={prod.label}
                      style={{ height: 220, objectFit: "cover" }}
                    />
                  </Link>

                  <div className="card-body d-flex flex-column">
                    {/* Titre cliquable */}
                    <Link
                      to={`/product/${prod.id}`}
                      className="card-title fw-semibold text-dark-charcoal text-decoration-none"
                    >
                      {prod.label}
                    </Link>

                    <p className="card-text fw-bold text-accent-cyan fs-5">
                      {formatPrice(prod.price)}
                    </p>

                    {/* Bouton Ajouter au Panier */}
                    <button
                      onClick={() => addToCart(prod)}
                      className="btn btn-sm btn-accent-cyan w-100 mt-2"
                    >
                      <i className="bi bi-cart-plus me-1"></i> Ajouter au panier
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}