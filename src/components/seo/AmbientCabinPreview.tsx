"use client";

import { useId } from "react";

type CabinZone = "dash" | "doors" | "console" | "feet";

const lights: { zone: CabinZone; line: string; marker: [number, number]; number: number }[] = [
  { zone: "dash", line: "M108 153 Q280 126 452 153", marker: [330, 135], number: 1 },
  { zone: "doors", line: "M33 176 L92 194 M527 176 L468 194", marker: [47, 155], number: 2 },
  { zone: "console", line: "M251 204 L229 293 M309 204 L331 293", marker: [280, 242], number: 3 },
  { zone: "feet", line: "M116 222 Q157 232 205 222 M355 222 Q403 232 444 222", marker: [171, 246], number: 4 },
];

/** Generic cabin illustration, not a photograph or a model-specific fitment guarantee. */
export function AmbientCabinPreview({ color, selected, label }: {
  color: string;
  selected: readonly string[];
  label: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const paint = (name: string) => "url(#" + uid + "-" + name + ")";
  const feetOn = selected.includes("feet");

  return (
    <svg viewBox="0 0 560 340" role="img" aria-label={label} data-testid="planner-preview"
      className="block h-auto w-full rounded-xl border border-white/10 bg-[#080b11]">
      <defs>
        <linearGradient id={uid + "-glass"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#263c50"/><stop offset="1" stopColor="#111a24"/>
        </linearGradient>
        <linearGradient id={uid + "-trim"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b4656"/><stop offset=".42" stopColor="#1c2531"/><stop offset="1" stopColor="#0d131b"/>
        </linearGradient>
        <linearGradient id={uid + "-leather"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#303a47"/><stop offset=".5" stopColor="#161d27"/><stop offset="1" stopColor="#080d14"/>
        </linearGradient>
        <radialGradient id={uid + "-foot"}>
          <stop offset="0" stopColor={color} stopOpacity=".56"/><stop offset="1" stopColor={color} stopOpacity="0"/>
        </radialGradient>
        <filter id={uid + "-glow"} x="-40%" y="-100%" width="180%" height="300%">
          <feGaussianBlur stdDeviation="5"/>
        </filter>
      </defs>

      <rect x="1" y="1" width="558" height="338" rx="18" fill="#080b11"/>
      {/* Windscreen, A pillars and rear-view mirror */}
      <path d="M75 26 Q280 3 485 26 L541 126 L19 126Z" fill="#101620" stroke="#435063" strokeWidth="2"/>
      <path d="M105 36 Q280 14 455 36 L501 112 H59Z" fill={paint("glass")} stroke="#536579" strokeWidth="1.5"/>
      <path d="M79 99 L171 85 L210 96 L293 78 L368 94 L433 84 L480 102" fill="none" stroke="#72869a" strokeOpacity=".22" strokeWidth="2"/>
      <path d="M74 27 L105 36 L59 112 L19 126Z M486 27 L455 36 L501 112 L541 126Z" fill="#202a36" stroke="#435063"/>
      <path d="M280 23 V42" stroke="#5b6675" strokeWidth="4"/>
      <rect x="244" y="40" width="72" height="19" rx="7" fill="#10161e" stroke="#5b6675"/>
      <path d="M253 46 H307" stroke="#7b8998" strokeOpacity=".45"/>

      {/* Front door cards, dashboard and lower footwell recesses */}
      <path d="M19 125 L103 150 L111 300 L23 324Z" fill={paint("trim")} stroke="#526072" strokeWidth="1.5"/>
      <path d="M541 125 L457 150 L449 300 L537 324Z" fill={paint("trim")} stroke="#526072" strokeWidth="1.5"/>
      <path d="M28 202 L94 221 L96 287 L30 305Z M532 202 L466 221 L464 287 L530 305Z" fill="#111922" stroke="#303b49"/>
      <path d="M39 163 L77 175 M521 163 L483 175" stroke="#a0a9b5" strokeWidth="5" strokeLinecap="round"/>
      <path d="M38 258 L78 246 M522 258 L482 246" stroke="#4d5968" strokeWidth="6" strokeLinecap="round"/>
      <path d="M100 121 Q280 82 460 121 L465 186 Q280 202 95 186Z" fill={paint("trim")} stroke="#657283" strokeWidth="1.6"/>
      <path d="M100 161 Q280 145 460 161 L452 192 Q280 207 108 192Z" fill="#151d27" stroke="#3d4857"/>
      <path d="M108 194 L226 204 L216 267 L111 274Z M452 194 L334 204 L344 267 L449 274Z" fill="#080d14" stroke="#293542"/>
      {feetOn && <>
        <ellipse cx="162" cy="237" rx="68" ry="38" fill={paint("foot")}/>
        <ellipse cx="398" cy="237" rx="68" ry="38" fill={paint("foot")}/>
      </>}

      {/* Instrument panel, central display and vents */}
      <path d="M111 111 Q155 84 207 110 L211 145 H107Z" fill="#080e17" stroke="#657283"/>
      <path d="M122 130 A19 19 0 0 1 159 130 M162 130 A19 19 0 0 1 199 130" fill="none" stroke="#6b849d" strokeWidth="3"/>
      <path d="M140 130 L149 119 M180 130 L171 121" stroke="#d4e3f0" strokeWidth="1.8" strokeLinecap="round"/>
      <rect x="229" y="83" width="105" height="57" rx="8" fill="#080e17" stroke="#687686" strokeWidth="2"/>
      <rect x="235" y="89" width="93" height="45" rx="4" fill="#182c3a"/>
      <path d="M240 118 L252 105 L273 113 L294 98 L321 109" stroke="#5e8098" strokeWidth="2" fill="none"/>
      <path d="M247 126 H280 M292 126 H316" stroke="#bacbd6" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round"/>
      <rect x="242" y="160" width="76" height="22" rx="7" fill="#080e17" stroke="#536174"/>
      <path d="M250 166 H310 M250 171 H310 M250 176 H310 M280 163 V179" stroke="#788595" strokeWidth="1.4"/>
      <path d="M368 163 H432 M368 168 H432 M368 173 H432" stroke="#576474" strokeWidth="1.6" strokeLinecap="round"/>

      {/* Steering wheel, center tunnel and visible front-seat cushions */}
      <circle cx="158" cy="166" r="37" fill="#0c121a" stroke="#687584" strokeWidth="9"/>
      <circle cx="158" cy="166" r="29" fill="#0c121a" stroke="#252f3a" strokeWidth="4"/>
      <path d="M132 160 L153 166 L158 188 L163 166 L184 160" fill="none" stroke="#697581" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="158" cy="165" r="12" fill="#202b37" stroke="#6c7887"/>
      <path d="M244 185 H316 L349 319 Q280 335 211 319Z" fill={paint("leather")} stroke="#536173" strokeWidth="1.5"/>
      <path d="M257 192 H303 L315 228 H245Z" fill="#080d14" stroke="#475465"/>
      <rect x="272" y="198" width="16" height="24" rx="5" fill="#697584" stroke="#202832"/>
      <ellipse cx="280" cy="268" rx="16" ry="13" fill="#0a1119" stroke="#627184" strokeWidth="2"/>
      <path d="M260 296 Q280 287 300 296 L308 317 H252Z" fill="#2b3541" stroke="#505e6d"/>
      <path d="M104 264 Q148 247 195 262 L215 330 H75Z M456 264 Q412 247 365 262 L345 330 H485Z" fill={paint("leather")} stroke="#526071" strokeWidth="1.5"/>
      <path d="M120 275 Q150 262 181 275 L193 324 H98Z M440 275 Q410 262 379 275 L367 324 H462Z" fill="#111922" stroke="#384452"/>
      <path d="M118 287 L109 318 M442 287 L451 318" stroke="#7c8794" strokeOpacity=".45" strokeDasharray="3 4"/>

      {/* Four distinct light strips; active selections are bright, inactive ones stay muted. */}
      {lights.map(({ zone, line, marker, number }) => {
        const active = selected.includes(zone);
        return (
          <g key={zone} data-testid={"ambient-zone-" + zone} data-active={active ? "true" : "false"}>
            {active && <path d={line} stroke={color} strokeWidth="13" opacity=".65" filter={paint("glow")} fill="none" strokeLinecap="round"/>}
            <path d={line} data-testid={"ambient-strip-" + zone} stroke={active ? color : "#4a5565"} strokeWidth={active ? 4.5 : 2} fill="none" strokeLinecap="round"/>
            <circle cx={marker[0]} cy={marker[1]} r="13.5" fill={active ? color : "#222d3b"} stroke={active ? "#f5f7fa" : "#8a98ab"} strokeWidth="1.5"/>
            <text x={marker[0]} y={marker[1]} dy=".35em" textAnchor="middle" fill={active ? "#101620" : "#f2f5f9"} fontSize="17" fontWeight="700">{number}</text>
          </g>
        );
      })}
    </svg>
  );
}
