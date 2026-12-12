/**
 * Identificação do colaborador para entrega de EPI / conferência em campo.
 * Formato estável e legível por QR: SGSCOL:<id>
 *
 * Preferimos QR a biometria facial: mais simples, funciona offline no scan,
 * sem tratamento de dado biométrico sensível (LGPD).
 */

export const QR_PREFIX = "SGSCOL:";

export function encodeColaboradorQr(colaboradorId: string): string {
  return `${QR_PREFIX}${colaboradorId}`;
}

export function decodeColaboradorQr(raw: string): string | null {
  const t = raw.trim();
  if (!t) return null;

  // Payload direto
  if (t.startsWith(QR_PREFIX)) {
    const id = t.slice(QR_PREFIX.length).trim();
    return id || null;
  }

  // URL com ?c= ou /colaboradores/id
  try {
    if (t.includes("http") || t.includes("?")) {
      const url = new URL(t, "https://local.invalid");
      const c = url.searchParams.get("c") || url.searchParams.get("colaborador");
      if (c) return c.trim();
      const parts = url.pathname.split("/").filter(Boolean);
      const idx = parts.findIndex((p) => p === "colaboradores" || p === "c");
      if (idx >= 0 && parts[idx + 1]) return parts[idx + 1];
    }
  } catch {
    /* ignore */
  }

  // Só o id (cuid)
  if (/^[a-z0-9]{20,}$/i.test(t)) return t;

  return null;
}

/** URL de imagem QR sem dependência npm (bom para PWA/mobile). */
export function qrImageUrl(payload: string, size = 160): string {
  const data = encodeURIComponent(payload);
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=8&data=${data}`;
}
