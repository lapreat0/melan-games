export interface Jogador { id: string; nome: string; avatar: number; par: string | null; on: boolean; pts: number }
export interface Sala { codigo: string; anfitriao: string; js: Jogador[]; vitrine: string | null; partidas: number }
export interface VistaJogo { id: string; n: number; v: any; resta: number | null }
export interface Envelope { sala: Sala; jogo: VistaJogo | null }

/** O que cada jogo enxerga do anfitrião. */
export interface Ctx {
  js: Jogador[];
  agora: number;
  nome(id: string): string;
  /** todos os conectados (menos os ignorados) já aparecem em `feito`? */
  todos(feito: Record<string, unknown>, fora?: string[]): boolean;
  fx(para: string | null, dados: any): void;
  /** encerra o jogo e soma os pontos no placar da noite */
  encerrar(pts: Record<string, number>, noJogo?: Record<string, number>): void;
  sortear<T>(lista: T[], chave: string, n?: number): T[];
}
export interface Jogo {
  id: string;
  min: number;
  iniciar(ctx: Ctx, op: any): any;
  acao(s: any, id: string, a: any, ctx: Ctx): void;
  /** avança de fase quando todo mundo já respondeu */
  checar?(s: any, ctx: Ctx): void;
  /** prazo estourou, ou o anfitrião apertou "pular" */
  tempo(s: any, ctx: Ctx): void;
  ver(s: any, id: string, ctx: Ctx): any;
}
/** pontos do jogo -> pontos da noite por colocação, para nenhum jogo pesar mais que outro */
export const colocacao = (p: Record<string, number>) => {
  const v = Object.values(p);
  return Object.fromEntries(Object.entries(p).map(([i, n]) => [i, n > 0 ? [5, 3, 2, 1][new Set(v.filter(x => x > n)).size] ?? 0 : 0]));
};
export const embaralhar = <T,>(l: readonly T[]): T[] => {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const texto = (x: unknown, max = 60) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
