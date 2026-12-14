/** YouTube havolasidan embed manzilini oladi (youtu.be, watch?v=, shorts/) */
export function youtubeEmbed(url: string): string | null {
  const m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([A-Za-z0-9_-]{11})/.exec(url || "");
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}
