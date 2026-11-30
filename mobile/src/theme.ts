// Identidade "diário de viagem": papel quente, terracota e azul-petróleo. Mesma paleta do web.
export const cores = {
  primaria: '#B8461F',
  primariaEscura: '#9A3815',
  destaque: '#F6E6D8',
  petroleo: '#0F4C5C',
  fundo: '#FAF6EF',
  cartao: '#FFFDF9',
  texto: '#1C2B33',
  suave: '#6B6558',
  borda: '#E4DCCD',
  erro: '#B42318',
  estrela: '#D98A0B',
};

export const raio = { sm: 10, md: 14, lg: 20, pilula: 999 };

export const sombra = {
  shadowColor: '#3A2A14',
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};

const capas = ['#0F4C5C', '#B8461F', '#3D5A40', '#5B3A6B', '#1F3A5F', '#8A5A14'];

/** Cor de capa determinística a partir do destino. */
export function corCapa(texto: string): string {
  let h = 0;
  for (const c of texto) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return capas[h % capas.length];
}
