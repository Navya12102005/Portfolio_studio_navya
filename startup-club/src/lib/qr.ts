import "server-only";
import QRCode from "qrcode";
import { ticketToken } from "./crypto";

const opts = { errorCorrectionLevel: "M" as const, margin: 2, color: { dark: "#111111", light: "#FFFFFF" } };

export const qrDataUrl = (code: string) => QRCode.toDataURL(ticketToken(code), { ...opts, width: 280 });
export const qrPng = (code: string) => QRCode.toBuffer(ticketToken(code), { ...opts, width: 480, type: "png" });
