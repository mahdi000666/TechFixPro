// src/DolibarrApi.js
import { httpAdmin, httpClient, setClientApiKey } from "./http";

/* -------------------- AUTHENTIFICATION CLIENT -------------------- */
export const loginCustomer = async (login, password) => {
  const res = await httpClient.post("/login", { login, password });
  const data = res.data?.success || res.data;
  setClientApiKey(data.token); // active la clé client pour les prochains appels
  return data;
};

export const getCurrentUserInfo = async () => {
  const res = await httpClient.get("/users/info");
  return res.data;
};

/* -------------------- PRODUITS & CATÉGORIES (ADMIN) -------------------- */
export const getProducts = async () => {
  const res = await httpAdmin.get("/products");
  return res.data;
};

export const getCategories = async () => {
  const res = await httpAdmin.get("/categories");
  return res.data;
};

export const getCategoryById = async (categoryId) => {
  const res = await httpAdmin.get("/categories", {
    params: { id: categoryId }
  });
  return res.data;
};


export const getProductsByCategory = async (categoryId) => {
  const res = await httpAdmin.get("/products", {
    params: {
      category: categoryId,
      sortfield: "t.ref",
      sortorder: "ASC",
      limit: 100
    }
  });
  return res.data;
};

/* -------------------- DOCUMENTS PRODUITS (ADMIN) -------------------- */
export const getProductDocuments = async (productId) => {
  const res = await httpAdmin.get("/documents", {
    params: { modulepart: "product", id: productId }
  });
  return res.data;
};

export const getProductImageUrl = (doc) => {
  const baseUrl = import.meta.env.VITE_DOLIBARR_API_URL.replace("/api/index.php", "");
  //return `${baseUrl}/viewimage.php?modulepart=product&file=${doc.level1name}/${doc.relativename}`;
  return `${baseUrl}/dolibarr_documents/produit/${doc.level1name}/${doc.relativename}`;
};

/* -------------------- DOCUMENTS CATEGORIES (ADMIN) -------------------- */

// Récupérer les documents liés à une catégorie
export const getCategoryDocuments = async (categoryId) => {
  const res = await httpAdmin.get("/documents", {
    params: { modulepart: "category", id: categoryId }
  });
  return res.data;
};

// Construire l’URL de l’image de catégorie à partir de fullname
export const getCategoryImageUrl = (doc) => {
  if (!doc || !doc.fullname) return null;

  // Remplacer le chemin local Windows par l'URL publique
  return doc.fullname.replace(
    /^C:\\dolibarr\\www\\dolibarr\\htdocs\\/,
    "http://localhost:8090/dolibarr/"
  );
};



/* -------------------- COMMANDES (CLIENT) -------------------- */
export const createOrder = async (socid, products) => {
  const payload = {
    socid,
    date: new Date().toISOString().split("T")[0],
    type: 0,
    note_public: `Commande web pour le tiers ID: ${socid}`,
    lines: products.map(p => ({
      fk_product: p.id,
      qty: p.qty,
      subprice: p.price,
      tva_tx: p.tva_tx || 0,
      label: p.label
    }))
  };

  const res = await httpClient.post("/orders", payload);
  return res.data; // Dolibarr renvoie l’ID de la commande
};

export const getOrder = async (orderId) => {
  const res = await httpClient.get(`/orders/${orderId}`);
  return res.data;
};

/* -------------------- REGISTRATION WORKFLOW -------------------- */

// 1. Create Thirdparty (client)
export const createThirdparty = async ({ name, email, address }) => {
  const payload = {
    name,
    client: 1,
    email,
    status: 1,
    address: address || "",
    code_client: "CLI" + Date.now()
  };
  const res = await httpAdmin.post("/thirdparties", payload);
  return { id: res.data, ...payload };
};

// 2. Create Contact linked to thirdparty
export const createContact = async ({ firstname, lastname, email, socid, address }) => {
  const payload = {
    firstname,
    lastname,
    email,
    socid,
    statut: 1,
    address: address || ""
  };
  const res = await httpAdmin.post("/contacts", payload);
  return { id: res.data, ...payload };
};

// 3. Create external user from contact
export const createUserFromContact = async (contactId, { login, password }) => {
  const payload = { login, password };
  const res = await httpAdmin.post(`/contacts/${contactId}/createUser`, payload);
  return { id: res.data, ...payload };
};

// 3.5. Force password update (fix for ignored password)
export const setUserPassword = async (userId, password) => {
  const payload = { password };
  const res = await httpAdmin.put(`/users/${userId}`, payload);
  return res.data;
};

// 4. Add user to group
export const addUserToGroup = async (userId, groupId = 1) => {
  const res = await httpAdmin.get(`/users/${userId}/setGroup/${groupId}`);
  return res.data;
};

// 5. Get user details
export const getUser = async (userId) => {
  const res = await httpAdmin.get(`/users/${userId}`);
  return res.data;
};

// Recherche de produits par mot-clé
export const searchProducts = async (query) => {
  const res = await httpAdmin.get("/products", {
    params: {
      sqlfilters: `(t.label:like:'%${query}%')`,
      sortfield: "t.ref",
      sortorder: "ASC",
      limit: 50
    }
  });
  return res.data;
};
