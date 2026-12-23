import type { CSSProperties } from "react";
import { buttonBorderPath } from "../svgData/button-border";
import { cardBorderPath } from "../svgData/card-border";
import { path1PP, path2PP, path3PP } from "../svgData/p-icon";
import { path1, path2 } from "../svgData/zine-icon";
import { lineZine } from "../svgData/zine-script";
import { path1Z } from "../svgData/zine-z";

interface ArtProps {
  alive?: boolean;
  label?: string;
  style?: CSSProperties;
}

interface InkArtProps extends ArtProps {
  viewBox: string;
  paths: string[];
}

function InkArt({ viewBox, paths, alive, label, style }: InkArtProps) {
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      className={alive ? "ink-art ink-alive" : "ink-art"}
      style={style}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {paths.map((d) => (
        <path
          key={d.slice(0, 32)}
          d={d}
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
        />
      ))}
    </svg>
  );
}

export function ZineZ(props: ArtProps) {
  return <InkArt viewBox="0 0 78 103" paths={[path1Z]} {...props} />;
}

export function ZineScribble(props: ArtProps) {
  return <InkArt viewBox="0 0 49 38" paths={[path1, path2]} {...props} />;
}

export function ZineFace(props: ArtProps) {
  return (
    <InkArt
      viewBox="0 0 24 28"
      paths={[path1PP, path2PP, path3PP]}
      {...props}
    />
  );
}

export function ZineScript(props: ArtProps) {
  return <InkArt viewBox="0 0 439 251" paths={[lineZine]} {...props} />;
}

export function CardBorder(props: ArtProps) {
  return <InkArt viewBox="0 0 215 305" paths={[cardBorderPath]} {...props} />;
}

export function ButtonBorder(props: ArtProps) {
  return <InkArt viewBox="0 0 113 39" paths={[buttonBorderPath]} {...props} />;
}
