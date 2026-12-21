import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** iOS home-screen icon: gold P on lacquer noir. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#160d12",
          color: "#c9a45c",
          fontFamily: "Georgia, serif",
          fontSize: 120,
          fontWeight: 600,
        }}
      >
        P
      </div>
    ),
    size,
  );
}
