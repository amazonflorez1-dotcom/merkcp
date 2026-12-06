// MODO DEMO — TEMPORAL
// Con MERKCP_DEMO_MODE=true la app no pide login: todos entran como staff de agencia
// y el servidor usa la clave secreta de Supabase (salta RLS).
// ⚠️ Cualquiera con la URL ve y modifica todo. Apagar antes de cargar datos reales de clientes.
export const DEMO_MODE = process.env.MERKCP_DEMO_MODE === "true";
