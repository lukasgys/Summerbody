import { ANDROID } from './native';

/** Het product zoals het in de Play Console moet heten: een eenmalige aankoop. */
export const PRODUCT_ID = 'eigen_voedingsschema';
/**
 * Staat de verkoop aan? De eerste versie in Google Play is volledig gratis.
 * Bouw met VITE_VERKOOP=ja zodra het product in de Play Console bestaat.
 */
export const SELLING = import.meta.env.VITE_VERKOOP === 'ja';
/** Zonder verkoop toont de Android-app het eigen schema niet. Een lege koopknop keurt Google af. */
export const SHOW_CUSTOM = !ANDROID || SELLING;
const KEY = 'summerbody-plus';

/** Los van de back-up bewaard, zodat een back-up geen aankoop kan doorgeven. */
export function savedPlus(): boolean {
  try {
    return ANDROID && SELLING && localStorage.getItem(KEY) === 'ja';
  } catch {
    return false;
  }
}

function remember(plus: boolean): boolean {
  try {
    if (plus) localStorage.setItem(KEY, 'ja');
    else localStorage.removeItem(KEY);
  } catch {
    // Zonder opslag vraagt de app het bij de volgende start opnieuw aan Google Play.
  }
  return plus;
}

const load = async () => (await import('@capgo/native-purchases')) as typeof import('@capgo/native-purchases');

/** Vraagt aan Google Play of de aankoop er is. Zonder internet geldt wat al bekend was. */
export async function checkPlus(): Promise<boolean> {
  if (!ANDROID || !SELLING) return false;
  try {
    const { NativePurchases, PURCHASE_TYPE } = await load();
    // Bevestigt ook een aankoop die door een storing niet bevestigd raakte; anders betaalt Google terug.
    await NativePurchases.restorePurchases();
    const { purchases } = await NativePurchases.getPurchases({ productType: PURCHASE_TYPE.INAPP });
    // Status 1 is betaald. Een betaling die nog loopt, opent het schema niet.
    return remember(purchases.some((p) => p.productIdentifier === PRODUCT_ID && ['1', 'PURCHASED'].includes(String(p.purchaseState))));
  } catch {
    return savedPlus();
  }
}

/** De prijs zoals Google Play ze toont, met btw en in de munt van de gebruiker. */
export async function plusPrice(): Promise<string | undefined> {
  if (!ANDROID || !SELLING) return undefined;
  try {
    const { NativePurchases, PURCHASE_TYPE } = await load();
    const { products } = await NativePurchases.getProducts({ productIdentifiers: [PRODUCT_ID], productType: PURCHASE_TYPE.INAPP });
    return products[0]?.priceString;
  } catch {
    return undefined;
  }
}

export async function buyPlus(): Promise<boolean> {
  const { NativePurchases, PURCHASE_TYPE } = await load();
  await NativePurchases.purchaseProduct({ productIdentifier: PRODUCT_ID, productType: PURCHASE_TYPE.INAPP, quantity: 1 });
  return checkPlus();
}
