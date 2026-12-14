import QRCode from "./qrcode-vendor";

/** Matndan QR kod SVG (server tomonda, tashqi xizmatsiz). level: M (0) */
export function qrSvg(text: string, opts: { size?: number; dark?: string; light?: string } = {}): string {
  const { size = 240, dark = "#12112b", light = "#ffffff" } = opts;
  const qr = new QRCode(-1, 0);
  qr.addData(text);
  qr.make();
  const n: number = qr.getModuleCount();
  const q = 3; // atrofdagi bo'sh joy (modul)
  const total = n + q * 2;
  let d = "";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.isDark(r, c)) d += `M${c + q} ${r + q}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="${total}" height="${total}" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
}
