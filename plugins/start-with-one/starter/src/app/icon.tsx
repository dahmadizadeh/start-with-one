import { ImageResponse } from "next/og";
import config from "@/app.config";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

/** The first letter of the name. Replace this file with a picture called icon.png when there's a logo. */
export default function Icon() {
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: config.color, color: "white", fontSize: 300 }}>{config.name.trim()[0]?.toUpperCase()}</div>, size);
}
