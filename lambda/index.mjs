// Inquilino — registro de lista de espera
// Runtime: Node.js 20.x o 22.x (el SDK de AWS v3 ya viene incluido en Lambda)
// Variables de entorno: TABLE_NAME (obligatoria), POLICY_VERSION (opcional, por defecto "1.0")

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.TABLE_NAME;
const POLICY_VERSION = process.env.POLICY_VERSION || "1.0";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ROLES = new Set(["arrendatario", "propietario"]);

const reply = (statusCode, obj) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(obj),
});
const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, max);

export const handler = async (event) => {
  const method = event?.requestContext?.http?.method;
  if (method && method !== "POST") return reply(405, { error: "method_not_allowed" });

  let body;
  try {
    const raw = event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString("utf8") : event.body || "{}";
    if (raw.length > 4000) return reply(413, { error: "too_large" });
    body = JSON.parse(raw);
  } catch {
    return reply(400, { error: "invalid_json" });
  }

  // Trampa para bots: un humano nunca llena este campo oculto
  if (body.website) return reply(200, { ok: true });

  const email = clean(body.email, 254).toLowerCase();
  const rol = clean(body.rol, 20).toLowerCase();
  if (!EMAIL_RE.test(email)) return reply(400, { error: "invalid_email" });
  if (!ROLES.has(rol)) return reply(400, { error: "invalid_rol" });
  if (body.consent !== true) return reply(400, { error: "consent_required" });

  const item = {
    email,
    rol,
    ciudad: clean(body.ciudad, 60),
    utm_source: clean(body.utm_source, 60),
    utm_medium: clean(body.utm_medium, 60),
    utm_campaign: clean(body.utm_campaign, 60),
    consentimiento: true,
    version_politica: POLICY_VERSION,
    fecha_registro: new Date().toISOString(),
    ip: clean(event?.requestContext?.http?.sourceIp, 64),
    user_agent: clean(event?.requestContext?.http?.userAgent, 300),
  };

  try {
    await ddb.send(
      new PutCommand({
        TableName: TABLE,
        Item: item,
        ConditionExpression: "attribute_not_exists(email)", // no duplica correos
      })
    );
  } catch (e) {
    if (e?.name === "ConditionalCheckFailedException") return reply(200, { ok: true, ya_registrado: true });
    console.error("Error guardando registro", e);
    return reply(500, { error: "server_error" });
  }
  return reply(200, { ok: true });
};
