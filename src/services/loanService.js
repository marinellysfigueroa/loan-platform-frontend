// src/services/loanService.js
const API_URL = import.meta.env.VITE_API_URL;

const BASIC_AUTH = btoa("admin:admin123"); 

export async function createLoan(data) {
  const response = await fetch(`${API_URL}/api/loans`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Authorization": `Basic ${BASIC_AUTH}`
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error creando préstamo: ${response.status} ${errorText}`);
  }

  return response.json();
}

export async function getLoans() {
  const response = await fetch(`${API_URL}/api/loans`, {
    headers: {
      "Accept": "application/json",
      "Authorization": `Basic ${BASIC_AUTH}`
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error obteniendo préstamos: ${response.status} ${errorText}`);
  }

  return response.json();
}