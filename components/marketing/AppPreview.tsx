import Image from "next/image";

export function AppPreview({ screen, alt, className = "", eager = false }: {
  screen: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  return (
    <div className={`app-preview ${className}`}>
      <Image src={`/app-ui/${screen}.webp`} alt={alt} width={390} height={844}
        unoptimized loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} />
    </div>
  );
}
