import { useEffect, useReducer } from 'preact/hooks';
import { app } from './cliente';
export const pwa = { estado: 'nao' as 'nao' | 'baixando' | 'pronto', n: 0, de: 1, pedir: null as null | (() => void), instalado: matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true };
const ouv = new Set<() => void>(), mudou = () => ouv.forEach(f => f());
export function usePwa() { const [, f] = useReducer((x: number) => x + 1, 0); useEffect(() => { const g = () => f(0); ouv.add(g); return () => { ouv.delete(g); }; }, []); return pwa; }
addEventListener('beforeinstallprompt', (e: any) => { e.preventDefault(); pwa.pedir = () => { e.prompt(); pwa.pedir = null; mudou(); }; mudou(); });
addEventListener('appinstalled', () => { pwa.instalado = true; mudou(); });
/** dentro do APK tudo já vem junto */
export const nativo = !!(window as any).MelanNativo;
if (nativo) Object.assign(pwa, { estado: 'pronto', instalado: true });
if (!nativo && 'serviceWorker' in navigator && import.meta.env.PROD) {
  const tinha = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('message', e => {
    if (e.data.t === 'baixando' && !tinha) Object.assign(pwa, { estado: 'baixando', n: e.data.n, de: e.data.de });
    if (e.data.t === 'pronto') pwa.estado = 'pronto';
    mudou();
  });
  // versão nova baixada: recarrega só se ninguém estiver jogando
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha && app.tela === 'inicio') location.reload(); });
  navigator.serviceWorker.register('./sw.js').then(r => { r.active?.postMessage('status'); r.update().catch(() => {}); }).catch(() => {});
  navigator.storage?.persist?.().catch(() => {});
}
