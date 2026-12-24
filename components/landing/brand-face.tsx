import Image from "next/image";

/**
 * Circular mascot icon with one artwork per color theme.
 */
export function BrandFace({ className = "" }: { className?: string }) {
  return (
    <span className={`brand-face ${className}`.trim()}>
      <Image className="brand-face-dark" src="/brand/face-dark.png" alt="" width={44} height={44} />
      <Image className="brand-face-light" src="/brand/face-light.png" alt="" width={44} height={44} />
    </span>
  );
}
