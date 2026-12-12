/* eslint-disable @next/next/no-img-element */
import type { ImgHTMLAttributes } from "react";

type Props = ImgHTMLAttributes<HTMLImageElement> & { src: string | { src: string }; fill?: boolean; priority?: boolean; quality?: number; placeholder?: string };

export default function Image({ src, fill, priority, quality, placeholder, style, ...rest }: Props) {
  void priority; void quality; void placeholder;
  const url = typeof src === "string" ? src : src.src;
  const fillStyle = fill ? { position: "absolute" as const, inset: 0, width: "100%", height: "100%" } : undefined;
  return <img src={url} style={{ ...fillStyle, ...style }} alt={rest.alt ?? ""} {...rest} />;
}
