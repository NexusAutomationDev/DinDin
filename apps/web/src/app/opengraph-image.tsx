import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "DinDin - Controle de Gastos";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#09090b",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
            marginBottom: "24px",
          }}
        >
          <span style={{ fontSize: "120px" }}>💰</span>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: "72px",
              fontWeight: "bold",
              color: "#fafafa",
              marginBottom: "16px",
            }}
          >
            DinDin
          </span>
          <span
            style={{
              fontSize: "32px",
              color: "#a1a1aa",
            }}
          >
            Controle de gastos simples para jovens
          </span>
        </div>
        <div
          style={{
            display: "flex",
            gap: "32px",
            marginTop: "48px",
          }}
        >
          <span style={{ fontSize: "24px", color: "#71717a" }}>
            🔥 Streak de controle
          </span>
          <span style={{ fontSize: "24px", color: "#71717a" }}>
            📊 Graficos simples
          </span>
          <span style={{ fontSize: "24px", color: "#71717a" }}>
            🎯 Metas rapidas
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
