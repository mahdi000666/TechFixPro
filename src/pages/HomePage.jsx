import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  getCategories,
  getCategoryDocuments,
  getCategoryImageUrl,
  getProducts,
  getProductDocuments,
  getProductImageUrl,
} from "../DolibarrApi";
import ProductCard from "../components/ProductCard";
import CategoryCard from "../components/CategoryCard"; // ✅ nouveau composant
import Loader from "../components/Loader";

export default function HomePage({ cart, setCart }) {
  // ✅ Requête pour les catégories
  const { data: categories, isLoading: loadingCats, error: errorCats } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const cats = await getCategories();
      return Promise.all(
        cats.map(async (cat) => {
          try {
            const docs = await getCategoryDocuments(cat.id);
            const imageUrl = docs.length ? getCategoryImageUrl(docs[0]) : null;
            return { id: cat.id, label: cat.label || cat.ref, imageUrl };
          } catch {
            return { id: cat.id, label: cat.label || cat.ref, imageUrl: null };
          }
        })
      );
    },
    staleTime: 5 * 60 * 1000,
  });

  // ✅ Requête pour les nouveaux produits (8 premiers)
  const { data: newArrivals, isLoading: loadingProds, error: errorProds } = useQuery({
    queryKey: ["newArrivals"],
    queryFn: async () => {
      const prods = await getProducts();
      const picked = prods.slice(0, 8);
      return Promise.all(
        picked.map(async (p) => {
          let imageUrl = null;
          try {
            const docs = await getProductDocuments(p.id);
            if (docs.length) imageUrl = getProductImageUrl(docs[0]);
          } catch {}
          return {
            id: p.id,
            label: p.label || p.ref || "Produit",
            price: typeof p.price === "number" ? p.price : Number(p.price) || 0,
            imageUrl,
          };
        })
      );
    },
    staleTime: 5 * 60 * 1000,
  });

  // ✅ Gestion globale du chargement et des erreurs
  if (loadingCats || loadingProds) return <Loader />;
  if (errorCats || errorProds)
    return <p className="p-4 text-danger">❌ Erreur de chargement des données.</p>;

  // ✅ Fonction utilitaire pour ajouter un produit au panier
  const ajouterAuPanier = (prod) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === prod.id);
      if (existing) {
        return prev.map((item) =>
          item.id === prod.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...prod, qty: 1 }];
    });
  };

  return (
    <main>
      {/* Section Hero */}
      <section className="py-5 bg-white border-bottom">
        <div className="container container-xl">
          <div className="row align-items-center">
            <div className="col-lg-6 mb-4 mb-lg-0">
              <span className="badge bg-brand-blue mb-2 fw-semibold">
                NOUVELLE GÉNÉRATION DE MATÉRIEL DISPONIBLE
              </span>
              <h1 className="display-5 fw-bolder mb-3 text-dark-charcoal">
                Libérez des Performances de Prochain Niveau avec nos PC Sur Mesure.
              </h1>
              <p className="lead mb-4 text-secondary">
                Des systèmes conçus avec précision, soutenus par notre garantie de 3 ans.
              </p>
              <Link
                to="/"
                className="btn btn-lg btn-accent-cyan shadow-lg rounded-pill px-4 me-3"
              >
                En Savoir Plus
              </Link>
            </div>
            <div className="col-lg-6">
              <img
                src="http://localhost:8090/dolibarr/dolibarr_documents/produit/hero.jpg"
                className="img-fluid rounded-4 shadow-lg"
                alt="Configuration PC haut de gamme"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Badges de Service */}
      <section className="bg-light py-3 border-bottom">
        <div className="container container-xl">
          <div className="row text-center text-dark-charcoal lead">
            <div className="col-md-4 py-1">
              <i className="bi bi-truck me-2 text-accent-cyan fs-4"></i>{" "}
              <span className="fw-bolder">LIVRAISON GRATUITE</span> dès 300 DT
            </div>
            <div className="col-md-4 py-1">
              <i className="bi bi-shield-check me-2 text-accent-cyan fs-4"></i>{" "}
              <span className="fw-bolder">GARANTIE 1 AN</span> inclus
            </div>
            <div className="col-md-4 py-1">
              <i className="bi bi-headset me-2 text-accent-cyan fs-4"></i>{" "}
              <span className="fw-bolder">SUPPORT 24/7</span> Assistance technique
            </div>
          </div>
        </div>
      </section>

      {/* Catégories */}
      <section className="py-5">
        <div className="container container-xl">
          <h2 className="text-center mb-5 fw-bold text-dark-charcoal">
            Parcourir par Catégorie
          </h2>
          <div className="row g-4">
            {categories.map((cat) => (
              <div key={cat.id} className="col-lg-3 col-md-6">
                <CategoryCard category={cat} /> {/* ✅ utilisation du nouveau composant */}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Nouveaux Produits */}
      <section className="py-5 bg-light border-top">
        <div className="container container-xl">
          <h2 className="text-center mb-5 fw-bold text-dark-charcoal">
            <i className="bi bi-stars me-2"></i> Nouvelles Arrivées
          </h2>
          <div className="row g-4">
            {newArrivals.map((prod) => (
              <div key={prod.id} className="col-lg-3 col-md-6">
                <ProductCard product={prod} onAdd={() => ajouterAuPanier(prod)} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
