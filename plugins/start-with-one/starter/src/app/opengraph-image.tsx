import { ImageResponse } from "next/og";
import config from "@/app.config";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${config.name}: ${config.promise}`;

/** The picture shown when someone shares a link. */
export default function Share() {
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: config.color, color: "white" }}><div style={{ fontSize: 40 }}>{config.name}</div><div style={{ fontSize: 76, lineHeight: 1.1 }}>{config.promise}</div></div>, size);
}
