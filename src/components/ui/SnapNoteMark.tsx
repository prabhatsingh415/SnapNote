import { useId } from "react";
import Svg, { Circle, ClipPath, Defs, G, Path, Polygon, Rect } from "react-native-svg";

// SVG props cannot use Tailwind classes, so brand colors live here.
const ACCENT = "#3DDC84";
const ACCENT_FOLD = "#1F9C58";
const VIEWBOX = { x: 128, y: 104, w: 256, h: 304 };

type SnapNoteMarkProps = {
  /** Width in dp. Height follows the artwork's proportions. */
  size?: number;
  /** Color of the cut-outs. Must match the surface the mark sits on. */
  cutout: string;
};

/** The SnapNote note-card logo mark, drawn as SVG. */
export default function SnapNoteMark({ size = 64, cutout }: SnapNoteMarkProps) {
  const clipId = `snapnote-mark-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const height = (size * VIEWBOX.h) / VIEWBOX.w;

  return (
    <Svg
      width={size}
      height={height}
      viewBox={`${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.w} ${VIEWBOX.h}`}
    >
      <Defs>
        <ClipPath id={clipId}>
          <Rect x={164} y={212} width={184} height={104} rx={18} />
        </ClipPath>
      </Defs>

      <Path
        d="M172 112H306L376 182V364a36 36 0 0 1-36 36H172a36 36 0 0 1-36-36V148a36 36 0 0 1 36-36Z"
        fill={ACCENT}
      />
      <Path d="M306 112V146a36 36 0 0 0 36 36H376Z" fill={ACCENT_FOLD} />

      <Rect x={164} y={152} width={84} height={14} rx={7} fill={cutout} />
      <Rect x={164} y={340} width={150} height={13} rx={6.5} fill={cutout} />
      <Rect x={164} y={364} width={96} height={13} rx={6.5} fill={cutout} />

      <Rect x={164} y={212} width={184} height={104} rx={18} fill={cutout} />
      <G clipPath={`url(#${clipId})`}>
        <Circle cx={308} cy={240} r={13} fill={ACCENT} />
        <Polygon points="150,304 214,248 252,276 282,262 370,304" fill={ACCENT} />
      </G>
    </Svg>
  );
}
