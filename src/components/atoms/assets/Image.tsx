// The one picture element of the library: draws hero.url, swaps once to fallbackSrc when that
// fails, and ends on a neutral placeholder button rather than a broken image. It loads nothing on
// its own and decides nothing about which picture may be shown. Called by Hero and by consumers.
import { useState } from "react";
import type { HeroProps } from "@nxs-molecules/index";

// How many load failures one hero.url has produced. The first may hand over to fallbackSrc; the
// second (the fallback failing too) always ends on the placeholder.
const FIRST_FAILURE = 1;

type LoadFailure = { url: string; count: number };

const Image = (props: HeroProps) => {
  const { className, onImageClick, imageRef, hero, onImageLoad, crossOrigin, fallbackSrc } = props;

  // Track the failures of the CURRENT hero.url so a broken or unreachable image degrades to
  // fallbackSrc, then to the neutral placeholder below, instead of the browser's broken-image glyph
  // on a public surface. Keying the count to hero.url (rather than a plain number) resets it
  // automatically when the url changes, so a corrected or retried asset can load on the next
  // render without a separate effect.
  const [failure, setFailure] = useState<LoadFailure | null>(null);
  const failureCount = hero.url && failure?.url === hero.url ? failure.count : 0;
  // A fallback equal to the url that just failed would set the same src again: the browser starts
  // no new load, fires no new error, and paints the broken glyph, so it counts as no fallback.
  const hasUsableFallback = !!fallbackSrc && fallbackSrc !== hero.url;
  const isShowingFallback = failureCount === FIRST_FAILURE && hasUsableFallback;

  if (!hero.url || (failureCount > 0 && !isShowingFallback)) {
    // aria-label: visible content is "?", so give assistive tech a meaningful label
    return (
      <button
        name="unknown-img"
        type="button"
        className="preview-hero-empty highlight"
        aria-label="No image available"
        onClick={onImageClick}
        disabled={!onImageClick}
      >
        ?
      </button>
    );
  }
  const failedUrl = hero.url;
  return (
    <img
      loading="lazy"
      // crossOrigin is opt in (default off). Forcing "anonymous" made every image a
      // CORS-enforced load, which fails for cross-origin assets whose host omits the
      // Access-Control-Allow-Origin header (the production S3 bucket, FUTURE_PLANS
      // item 68), painting a broken image. Nothing here reads pixels via canvas, so
      // CORS is not needed by default; a caller that needs a clean canvas opts in.
      crossOrigin={crossOrigin ? "anonymous" : undefined}
      className={className ? `hero ${className}` : "hero"}
      ref={imageRef}
      src={isShowingFallback ? fallbackSrc : hero.url}
      alt={hero.alt}
      onLoad={onImageLoad}
      onError={() => setFailure({ url: failedUrl, count: failureCount + 1 })}
    />
  );
};
export default Image;
