// Gera uma "capa" determinística (gradiente) a partir do destino, para dar identidade visual a cada roteiro.
const paletas: [string, string][] = [
  ['#0f4c5c', '#2a7f8f'], ['#b8461f', '#e08a4f'], ['#3d5a40', '#8aa37b'],
  ['#5b3a6b', '#a77bb8'], ['#1f3a5f', '#5b8fc7'], ['#8a5a14', '#d9a441'],
];

export function capa(texto: string): string {
  let h = 0;
  for (const c of texto) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const [a, b] = paletas[h % paletas.length];
  return `linear-gradient(135deg, ${a}, ${b})`;
}
