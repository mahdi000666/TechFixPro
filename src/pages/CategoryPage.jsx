import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  getProductsByCategory,
  getProductDocuments,
  getProductImageUrl
} from "../DolibarrApi";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

export default function CategoryPage({ cart, setCart }) {
  const { id } = useParams(); // ID de la catégorie

  // Récupérer les produits de la catégorie avec images
  const {
    data: products,
    isLoading,
    error
  } = useQuery({
    queryKey: ["categoryProducts", id],
    queryFn: async () => {
      // 1. Récupérer la liste des produits pour cette catégorie
      const prods = await getProductsByCategory(id); 

      // 2. Tenter de récupérer l'image pour chaque produit
      return Promise.all(
        prods.map(async (prod) => {
          let imageUrl = null;
          try {
            const docs = await getProductDocuments(prod.id);
            if (docs.length > 0) {
              imageUrl = getProductImageUrl(docs[0]);
            }
          } catch {
            imageUrl = null;
          }
          return { ...prod, imageUrl };
        })
      );
    },
    staleTime: 5 * 60 * 1000 // Mise en cache pendant 5 minutes
  });

  // Affichage du chargement
  if (isLoading) return <Loader />;
  
  // Affichage des erreurs en rouge
  if (error) return <p className="p-4 text-danger">❌ Erreur lors du chargement des produits de la catégorie.</p>;

  // Fonction utilitaire pour ajouter au panier
  const addToCart = (product) => {
    // Vérifier si le produit existe déjà dans le panier
    const existing = cart.find((item) => item.id === product.id); 
    
    if (existing) {
      // Incrémenter la quantité si le produit existe
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, qty: item.qty + 1 }
            : item
        )
      );
    } else {
      // Ajouter le nouveau produit avec une quantité de 1
      setCart([...cart, { ...product, qty: 1 }]); 
    }
  };
  
  // Affichage si aucun produit n'est trouvé
  if (products && products.length === 0) {
    return (
      <div className="container my-5">
        <h1 className="text-center mb-5 fw-bold text-dark-charcoal">
          Produits de la Catégorie
        </h1>
        <p className="p-4 text-info text-center">
          Aucun produit n'a été trouvé dans cette catégorie.
        </p>
      </div>
    );
  }

  return (
    <div className="container my-5">
      <h1 className="text-center mb-5 fw-bold text-dark-charcoal">
        Produits de la Catégorie
      </h1>

      <div className="row g-4">
        {products && products.map((prod) => (
          <div key={prod.id} className="col-12 col-sm-6 col-md-4 col-lg-3">
            <ProductCard
              product={prod}
              onAdd={() => addToCart(prod)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}