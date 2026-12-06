// Catálogo de conexiones que cada cliente puede activar.
// `config` = datos visibles (se guardan en integrations.config)
// `secrets` = credenciales (se cifran en integration_secrets; nunca vuelven al navegador)
export const INTEGRATIONS = [
  {
    provider: "whatsapp_cloud", name: "WhatsApp Cloud API", group: "Mensajería",
    config: [{ key: "phone_number_id", label: "Phone number ID" }, { key: "waba_id", label: "WhatsApp Business Account ID" }, { key: "display_phone", label: "Número visible" }],
    secrets: [{ key: "access_token", label: "Access token (System User)" }],
  },
  {
    provider: "resend", name: "Resend (email)", group: "Mensajería",
    config: [{ key: "from_email", label: "Remitente (ej. hola@cliente.com)" }, { key: "from_name", label: "Nombre del remitente" }, { key: "domain", label: "Dominio verificado" }],
    secrets: [{ key: "api_key", label: "API key de Resend" }],
  },
  {
    provider: "stripe", name: "Stripe", group: "Pagos",
    config: [{ key: "account_name", label: "Nombre de la cuenta" }],
    secrets: [{ key: "secret_key", label: "Secret key (sk_...)" }, { key: "webhook_secret", label: "Webhook secret (whsec_...)" }],
  },
  {
    provider: "mercadopago", name: "Mercado Pago", group: "Pagos",
    config: [{ key: "country", label: "País (CO, MX, AR...)" }],
    secrets: [{ key: "access_token", label: "Access token" }],
  },
  {
    provider: "wompi", name: "Wompi", group: "Pagos",
    config: [{ key: "environment", label: "Entorno (sandbox / production)" }],
    secrets: [{ key: "public_key", label: "Llave pública" }, { key: "integrity_secret", label: "Secreto de integridad" }, { key: "events_secret", label: "Secreto de eventos" }],
  },
] as const;

export type IntegrationDef = (typeof INTEGRATIONS)[number];
