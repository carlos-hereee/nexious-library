export type UnplashAsset = {
  artistName: string;
  artistUrl: string;
  assetUrl: string;
};
export type AssetProps = {
  url?: string;
  alt?: string;
  name?: string;
  icon?: string;
  media?: string;
  small?: string;
  label?: string;
  link?: string;
  creditTo?: UnplashAsset;
  className?: string;
  // variable id
  uid?: string;
  sharedKey?: string;
  title?: string;
  assetId?: string;
  logoId?: string;
};
export type UnsplashProps = { creditTo: UnplashAsset };
export interface HeroProps {
  hero: AssetProps;
  // Silences (or forces) this component's dev-mode error panel, overriding setDevMode and
  // the NODE_ENV probe. Optional on every component that can render one. See utils/app/devMode.
  isDev?: boolean;
  className?: string;
  layout?: string;
  label?: string;
  isDisable?: boolean;
  imageRef?: React.LegacyRef<HTMLImageElement>;
  onImageLoad?: () => void;
  onImageClick?: (e: unknown) => void;
  onLogoClick?: () => void;
  // Opt in to a CORS-enforced load (sets the img crossOrigin attribute). Default
  // off so cross-origin assets without an Access-Control-Allow-Origin header (the
  // production S3 bucket, FUTURE_PLANS item 68) still paint. Only set this when a
  // caller actually needs a clean canvas read.
  crossOrigin?: boolean;
  /**
   * A second picture to try when `hero.url` fails to load, for example a stock photo behind a
   * stored upload whose file is gone. It is tried once: if it fails too, or when it is absent or
   * equals `hero.url`, the image shows its usual placeholder, so a load error can never loop.
   * A missing `hero.url` is not a load failure and still shows the placeholder straight away.
   */
  fallbackSrc?: string;
}
export interface UserProps {
  hero?: string;
  name?: string;
  nickname?: string;
  address?: string;
  username?: string;
  email?: string;
  phone?: string;
  uid?: string;
  userId?: string;
}
export interface TextBubbleProps {
  hero: AssetProps;
  data: { rating: number; title: string; body: string; data: string };
  className?: string;
  sender?: boolean;
  children?: React.ReactNode;
}
export interface BubbleProps {
  title: string;
  data: string;
  body: string;
}
export interface BubblyProps {
  bubbles?: number;
}
export interface MediaProps {
  medias: AssetProps[];
  hero?: AssetProps;
  className?: string;
  label?: string;
  heading?: string;
}
export type RatingProps = {
  star: number;
  onClick?: (e: unknown) => void;
};
