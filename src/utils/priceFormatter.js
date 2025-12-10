// src/utils/priceFormatter.js
// Fonction d'utilitaire pour formater les prix en Dinar Tunisien (DT) 
// avec 3 décimales et la virgule comme séparateur décimal.

/**
 * Formate un nombre en chaîne de caractères représentant un prix en DT.
 * Ex: 9 -> 9,000 DT, 125.5 -> 125,500 DT
 * @param {number} price Le prix à formater.
 * @returns {string} Le prix formaté.
 */
export const formatPriceDT = (price) => {
  const num = Number(price);
  if (isNaN(num)) {
    return "0,000 DT";
  }

  // Utiliser le formatage manuel pour garantir 3 décimales et la virgule.
  
  // Multiplier par 1000 pour travailler avec des entiers (DT * 1000)
  // Rounder pour gérer les imprécisions des flottants, puis diviser par 1000
  const totalMillimes = Math.round(num * 1000); 
  
  // Séparer les dinars et les millimes (3 chiffres)
  const dinars = Math.floor(totalMillimes / 1000);
  let millimes = totalMillimes % 1000;
  
  // Assurer que les millimes ont toujours 3 chiffres (avec des zéros à gauche si besoin)
  millimes = String(millimes).padStart(3, '0');

  // Formatage final avec virgule comme séparateur et ajout de "DT"
  return `${dinars},${millimes} DT`;
};