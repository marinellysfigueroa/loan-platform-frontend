import { useState, useEffect } from "react";
import { createLoan, getLoans } from "../services/loanService";

const TASA_EA = 0.015;

function calcularCuota(monto, años) {
  const meses = años * 12;
  const tasaMensual = Math.pow(1 + TASA_EA, 1 / 12) - 1;
  return (
    monto * tasaMensual / (1 - Math.pow(1 + tasaMensual, -meses))
  ).toFixed(2);
}

export default function LoanSimulator() {
  const [form, setForm] = useState({
    clienteId: "",
    monto: "",
    plazo: "",
    tipoCredito: "CONSUMO"
  });

  const [cuota, setCuota] = useState(0);
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Calcular cuota automáticamente
  useEffect(() => {
    if (form.monto && form.plazo) {
      setCuota(calcularCuota(form.monto, form.plazo));
    } else {
      setCuota(0);
    }
  }, [form.monto, form.plazo]);

  // Cargar historial al iniciar
  useEffect(() => {
    fetchHistorial();
  }, []);

  const fetchHistorial = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getLoans();
      // Asegurarse de que es un array
      setHistorial(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError("Error cargando historial");
      setHistorial([]);
    } finally {
      setLoading(false);
    }
  };

  const submit = async () => {
    if (!form.clienteId || !form.monto || !form.plazo) {
      alert("Completa todos los campos");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await createLoan({
        clienteId: form.clienteId,
        amount: parseFloat(form.monto),
        termYears: parseInt(form.plazo),
        interestRate: TASA_EA,
        monthlyInstallment: parseFloat(cuota),
        createdAt: new Date().toISOString(),
        status: "CREATED",
        tipoCredito: form.tipoCredito
      });

      alert("Solicitud enviada correctamente");
      setForm({ ...form, monto: "", plazo: "" });
      fetchHistorial(); // refrescar historial
    } catch (err) {
      console.error(err);
      setError(err.message || "Error enviando solicitud");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial, sans-serif" }}>
      <h2>Simulación de Crédito</h2>

      <div style={{ marginBottom: "1rem" }}>
        <input
          placeholder="Cliente ID"
          value={form.clienteId}
          onChange={e => setForm({ ...form, clienteId: e.target.value })}
          style={{ marginRight: "0.5rem" }}
        />
        <input
          type="number"
          placeholder="Monto"
          value={form.monto}
          onChange={e => setForm({ ...form, monto: e.target.value })}
          style={{ marginRight: "0.5rem" }}
        />
        <input
          type="number"
          placeholder="Plazo (años)"
          value={form.plazo}
          onChange={e => setForm({ ...form, plazo: e.target.value })}
          style={{ marginRight: "0.5rem" }}
        />
        <select
          value={form.tipoCredito}
          onChange={e => setForm({ ...form, tipoCredito: e.target.value })}
          style={{ marginRight: "0.5rem" }}
        >
          <option>CONSUMO</option>
          <option>HIPOTECARIO</option>
          <option>VEHICULO</option>
        </select>
        <button onClick={submit} disabled={loading}>
          {loading ? "Enviando..." : "Enviar solicitud"}
        </button>
      </div>

      <p>Cuota estimada: {cuota}</p>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <h2>Historial de Solicitudes</h2>
      {loading && <p>Cargando historial...</p>}
      <ul>
        {historial.length === 0 && <li>No hay solicitudes</li>}
        {historial.map((loan) => (
          <li key={loan.id}>
            ID: {loan.id} | Cliente: {loan.clienteId} | Monto: {loan.amount} | Plazo: {loan.termYears} años | Cuota: {loan.monthlyInstallment} | Estado: {loan.status} | Tipo: {loan.tipoCredito}
          </li>
        ))}
      </ul>
    </div>
  );
}