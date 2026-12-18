import { ImageResponse } from "next/og";

export const alt = "Polisha AI — AI Marketing Assistant for Nail Salons";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #171310 0%, #2a2118 100%)",
          color: "#fbf7f3",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 34,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: "#f7e1e4",
          }}
        >
          Polisha AI
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 28,
            fontSize: 76,
            lineHeight: 1.1,
            fontWeight: 600,
          }}
        >
          A week of nail salon posts, written for you.
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 32,
            fontSize: 32,
            color: "#f4eae1",
            fontFamily: "Arial, sans-serif",
          }}
        >
          Captions, promos and client win-backs — no software switch needed.
        </div>
      </div>
    ),
    size,
  );
}
