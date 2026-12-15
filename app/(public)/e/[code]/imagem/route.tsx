import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { resolveSharedLineup } from "@/lib/football/shared-lineup";

const FONT_PATH = "/fonts/ArchivoBlack-Regular.ttf";

/**
 * Lê a fonte dos arquivos estáticos do próprio site. No Cloudflare vem pelo
 * binding ASSETS (um Worker buscando o próprio endereço não é confiável); no
 * `next dev`, por HTTP. Sem a fonte, a imagem sai com a fonte padrão.
 */
async function loadFont(origin: string): Promise<ArrayBuffer | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const assets = (env as { ASSETS?: { fetch: (input: string) => Promise<Response> } }).ASSETS;
    if (assets) {
      const response = await assets.fetch(new URL(FONT_PATH, origin).toString());
      if (response.ok) return await response.arrayBuffer();
    }
  } catch {
    // Fora do Cloudflare.
  }
  try {
    const response = await fetch(new URL(FONT_PATH, origin));
    if (response.ok) return await response.arrayBuffer();
  } catch {
    // Sem rede: segue com a fonte padrão.
  }
  return null;
}

function pct(n: number) {
  return `${Math.round(n * 100)}%`;
}

/**
 * Imagem 1200×630 que aparece quando o link da escalação é colado no WhatsApp,
 * X, Facebook ou Telegram.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const shared = await resolveSharedLineup(code);
  if (!shared) return new Response("Escalação não encontrada", { status: 404 });

  const origin = request.nextUrl.origin;
  const font = await loadFont(origin);
  const host = request.nextUrl.host;

  const pitchW = 360;
  const pitchH = (pitchW * 90) / 68;
  const stats = [
    shared.insights.sintonia !== null
      ? { label: "Sintonia com a torcida", value: pct(shared.insights.sintonia) }
      : { label: "Perfil", value: shared.insights.profile },
    { label: "Capitão", value: shared.captain?.name ?? "—" },
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0a0a0a",
          color: "#f4f2ef",
          fontFamily: font ? "Archivo Black" : undefined,
          borderTop: "12px solid #c0231b",
          padding: "40px 56px",
          gap: 48,
        }}
      >
        <div
          style={{
            position: "relative",
            display: "flex",
            width: pitchW,
            height: pitchH,
            marginTop: -8,
            background: "repeating-linear-gradient(180deg,#0f2116 0px,#0f2116 47px,#11261a 47px,#11261a 94px)",
            border: "2px solid rgba(255,255,255,0.22)",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: pitchH / 2,
              height: 2,
              background: "rgba(255,255,255,0.22)",
            }}
          />
          {shared.spots.map(({ slot, player }) => (
            <div
              key={slot.id}
              style={{
                position: "absolute",
                left: (slot.x / 100) * pitchW - 50,
                top: (slot.y / 100) * pitchH - 20,
                width: 100,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  background: "#c0231b",
                  border: "3px solid rgba(255,255,255,0.9)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 15,
                  color: "#fff",
                }}
              >
                {player.number}
              </div>
              <div
                style={{
                  marginTop: 3,
                  fontSize: 12,
                  background: "rgba(0,0,0,0.75)",
                  padding: "1px 5px",
                  borderRadius: 3,
                  color: "#fff",
                  maxWidth: 100,
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                }}
              >
                {`${player.name.split(" ").at(-1)}${shared.captain?.id === player.id ? " (C)" : ""}`}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", fontSize: 26, color: "#e8352b" }}>MINHA ESCALAÇÃO</div>
          <div style={{ display: "flex", fontSize: 46, lineHeight: 1.05, marginTop: 8 }}>
            {shared.matchLine.toUpperCase()}
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#a8a6a1", marginTop: 10 }}>{shared.details}</div>

          <div style={{ display: "flex", alignItems: "baseline", gap: 20, marginTop: 28 }}>
            <div style={{ display: "flex", fontSize: 112, lineHeight: 1 }}>{shared.lineup.formation}</div>
            <div style={{ display: "flex", fontSize: 26, color: "#e8352b" }}>
              {shared.insights.profile.toUpperCase()}
            </div>
          </div>

          <div style={{ display: "flex", gap: 40, marginTop: 30 }}>
            {stats.map((stat) => (
              <div key={stat.label} style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", fontSize: 18, color: "#a8a6a1" }}>{stat.label}</div>
                <div style={{ display: "flex", fontSize: 40, marginTop: 4 }}>{stat.value}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", marginTop: "auto", fontSize: 24, color: "#f4f2ef" }}>
            {`Monte a sua em ${host}/escalacao`}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: font ? [{ name: "Archivo Black", data: font, weight: 400, style: "normal" }] : undefined,
      headers: { "Cache-Control": "public, max-age=3600" },
    },
  );
}
