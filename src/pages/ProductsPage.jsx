import { useEffect, useState } from "react";
import { getProducts, getProductDocuments, getProductImageUrl } from "../DolibarrApi";
import ProductCard from "../components/ProductCard";

export default function ProductsPage({ cart, setCart }) {
  // État pour stocker la liste des produits
  const [products, setProducts] = useState([]);
  // État pour indiquer si le chargement est en cours
  const [loading, setLoading] = useState(true);
  // État pour gérer les erreurs de l'API/du chargement
  const [error, setError] = useState(null); 

  // Effet exécuté au montage pour récupérer la liste des produits
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // 1. Récupérer la liste brute des produits
        const list = await getProducts();
        
        // 2. Normaliser les données et tenter de récupérer l'URL de l'image pour chaque produit
        const normalized = await Promise.all(
          (list || []).map(async (p) => {
            const product = {
              id: p.id,
              // Utiliser le label, la référence, ou un libellé par défaut si manquant
              label: p.label || p.ref || "Produit", 
              // Assurer que le prix est un nombre (ou 0 par défaut)
              price: typeof p.price === "number" ? p.price : (p.price || 0), 
              // Assurer que la TVA est un nombre (ou 0 par défaut)
              tva_tx: typeof p.tva_tx === "number" ? p.tva_tx : 0, 
              // Catégories
              categories: Array.isArray(p.categories) ? p.categories : []
            };

            try {
              // Tenter de récupérer les documents associés au produit
              const docs = await getProductDocuments(p.id);
              if (docs.length > 0) {
                // Si des documents existent, récupérer l'URL de la première image
                product.imageUrl = getProductImageUrl(docs[0]);
              }
            } catch (err) {
              // En cas d'erreur de récupération d'image (non bloquante)
              console.error(`Erreur lors de la récupération de l'image du produit ${p.id}:`, err);
              product.imageUrl = null;
            }

            return product;
          })
        );
        setProducts(normalized);
      } catch (err) {
        // Gérer les erreurs de l'API principale
        console.error("Erreur API produits:", err);
        setError("❌ Impossible de charger les produits. Veuillez vérifier la connexion.");
      } finally {
        // Terminer l'état de chargement
        setLoading(false);
      }
    };

    fetchProducts();
  }, []); // Dépendances vides : exécution unique au montage

  // Ajout d'un produit au panier
  const addToCart = (product) => {
    // Note : Cette implémentation simple ajoute toujours une nouvelle ligne (quantité 1).
    // La logique de fusion avec un produit existant devrait être gérée ailleurs si nécessaire.
    setCart([...cart, { ...product, qty: 1 }]); 
  };

  // Affichage des états
  if (loading) return <p className="p-4">Chargement des produits...</p>;
  // Affichage de l'erreur en rouge
  if (error) return <p className="p-4 text-danger">{error}</p>; 
  
  // Affichage d'un message si la liste est vide après chargement
  if (products.length === 0) return <p className="p-4">Aucun produit disponible pour le moment.</p>;

  return (
    <div className="container my-4">
      <h1 className="mb-4">Catalogue de Produits</h1>
      <div className="row g-4">
        {products.map((p) => (
          <div key={p.id} className="col-sm-6 col-md-4">
            {/* Le composant ProductCard doit être traduit séparément */}
            <ProductCard 
              product={p} 
              onAdd={() => addToCart(p)} 
            />
          </div>
        ))}
      </div>
    </div>
  );
}