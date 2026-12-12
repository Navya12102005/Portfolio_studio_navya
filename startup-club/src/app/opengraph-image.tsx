import { ImageResponse } from "next/og";
export const alt = "VIT Bhopal Startup Club: StartUp Synergy 2.0 and Nirman 2.0";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#23305C", color: "#fff", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, position: "relative", fontFamily: "Georgia, serif" }}>
        <div style={{ position: "absolute", right: 40, top: 20, fontSize: 520, color: "rgba(56,189,248,.25)", fontWeight: 700 }}>S²</div>
        <div style={{ fontSize: 28, color: "#38BDF8", letterSpacing: 6, textTransform: "uppercase", display: "flex" }}>VIT Bhopal Startup Club</div>
        <div style={{ fontSize: 96, fontWeight: 700, marginTop: 24, lineHeight: 1.05, display: "flex" }}>StartUp Synergy 2.0</div>
        <div style={{ fontSize: 40, marginTop: 24, color: "#dbe4f7", display: "flex" }}>21–22 January 2027 · + Nirman 2.0</div>
        <div style={{ width: 160, height: 10, background: "#E8590C", marginTop: 40, display: "flex" }} />
      </div>
    ),
    size,
  );
}
