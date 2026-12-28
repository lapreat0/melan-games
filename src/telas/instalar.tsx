import { usePwa } from '../pwa';
import { arte, Bt, Folha } from '../ui';
import { QR } from './qr';

export const SITE = /github\.io$/.test(location.hostname) ? location.origin + '/melan-games/' : location.origin + location.pathname;
export const APK = 'https://github.com/lapreat0/melan-games/releases/latest/download/melan-games.apk';
const nat = () => (window as any).MelanNativo;
export const podeCompartilhar = () => !!nat()?.compartilhar || 'share' in navigator;
export const compartilhar = (url: string) => { if (nat()?.compartilhar) nat().compartilhar(url); else navigator.share({ title: 'Melan Games', url }).catch(() => {}); };

/** a palavra "melan" desenhada, direto do logo oficial */
export const Marca = () => <svg class="marcaM" viewBox="243 20 636 184" aria-hidden="true" dangerouslySetInnerHTML={{ __html: `<g transform="translate(244.99999999999997 187.5)"><path transform="translate(13.5 0)" d="M0 0V-100M0 -69A31 31 0 0 1 62 -69V0M62 -69A31 31 0 0 1 124 -69V0" fill="none" stroke="currentColor" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(189.5 0)" d="M0 -50H100A50 50 0 1 0 84.11106036438068 -13.442708513655212" fill="none" stroke="currentColor" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(341.5 0)" d="M0 0V-152" fill="none" stroke="currentColor" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(393.5 0)" d="M100 -50A50 50 0 1 0 100 -49.99M100 0V-100" fill="none" stroke="currentColor" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(545.5 0)" d="M0 0V-100M0 -64.35A35.65 35.65 0 0 1 71.3 -64.35V0" fill="none" stroke="currentColor" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/></g>` }} />;

const ua = navigator.userAgent, iphone = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
const Compart = () => <svg viewBox="0 0 24 24" class="ic"><path d="M12 15V3M8 6.500 12 2.500l4 4M7 10H5v11h14V10h-2" /></svg>;
const Mais = () => <svg viewBox="0 0 24 24" class="ic"><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M12 8v8M8 12h8" /></svg>;
const Pontos = () => <svg viewBox="0 0 24 24" class="ic"><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></svg>;

function PassosIphone() {
  return <ol class="guia">
    <li><i><Compart /></i><p>No <b>Safari</b>, toque em <b>Compartilhar</b>. Se não aparecer, toque antes nos três pontinhos <Pontos /></p></li>
    <li><i><Mais /></i><p>Role a lista e toque em <b>Adicionar à Tela de Início</b>. Depois, em <b>Adicionar</b>.</p></li>
    <li><i class="cone"><img src={arte('logo')} alt="" /></i><p>Abra pelo <b>ícone novo</b>, ainda com internet, e espere aparecer "Pronto para jogar sem internet".</p></li>
  </ol>;
}
function PassosAndroid() {
  return <><a class="bt larg" href={APK}>Baixar o aplicativo</a><ol class="guia">
    <li><i>1</i><p>Toque no botão acima. Se o Chrome avisar que o arquivo pode ser perigoso, toque em <b>Baixar mesmo assim</b>.</p></li>
    <li><i>2</i><p>Abra o arquivo baixado. Se pedir, libere <b>Instalar deste app desconhecido</b> e volte.</p></li>
    <li><i>3</i><p>Toque em <b>Instalar</b>. Se o Play Protect perguntar, escolha <b>Instalar assim mesmo</b>: ele avisa porque o jogo não está na loja.</p></li>
  </ol></>;
}
export function Instalar({ fechar }: { fechar: () => void }) {
  const p = usePwa();
  return <Folha titulo="Instalar no celular" fechar={fechar}>
    {iphone ? <PassosIphone /> : android ? <><PassosAndroid />{p.pedir && <><p class="nota">Prefere sem baixar arquivo? Dá para instalar direto pelo Chrome:</p><Bt cl="larg liso" onClick={() => p.pedir?.()}>Instalar pelo Chrome</Bt></>}</>
      : <><div class="par"><QR txt={SITE} /><p>Aponte a câmera do celular para abrir o jogo nele. Depois toque em <b>Instalar no celular</b>.</p></div><details><summary>Passos no iPhone</summary><PassosIphone /></details><details><summary>Passos no Android</summary><PassosAndroid /></details></>}
  </Folha>;
}
