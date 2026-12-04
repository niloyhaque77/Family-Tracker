"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

type MemberId =
  | "boromama"
  | "zahirul"
  | "hasina"
  | "fouzia"
  | "jasmine"
  | "mehedi"
  | "mishu"
  | "sabbir"
  | "ishrat"
  | "niloy"
  | "maiza";

type TreeMember = {
  id: MemberId;
  name: string;
  role: string;
  generation: "Parents" | "Uncle" | "Children" | "Spouse" | "Granddaughter";
  orderBadge?: string;
  accent: "violet" | "rose" | "cyan" | "emerald" | "amber";
  parents?: MemberId[];
  siblings?: MemberId[];
  spouse?: MemberId;
  children?: MemberId[];
};

const familyTreeMembers: Record<MemberId, TreeMember> = {
  boromama: {
    id: "boromama",
    name: "Boro Mama",
    role: "Maternal Uncle",
    generation: "Uncle",
    accent: "amber",
    siblings: ["hasina"],
  },
  zahirul: {
    id: "zahirul",
    name: "Zahirul Haque",
    role: "Father",
    generation: "Parents",
    accent: "cyan",
    spouse: "hasina",
    children: ["fouzia", "jasmine", "mishu", "sabbir", "ishrat", "niloy"],
  },
  hasina: {
    id: "hasina",
    name: "Hasina Akter",
    role: "Mother",
    generation: "Parents",
    accent: "rose",
    spouse: "zahirul",
    siblings: ["boromama"],
    children: ["fouzia", "jasmine", "mishu", "sabbir", "ishrat", "niloy"],
  },
  fouzia: {
    id: "fouzia",
    name: "Fouzia Mitul",
    role: "Eldest Daughter",
    generation: "Children",
    orderBadge: "1st",
    accent: "violet",
    parents: ["zahirul", "hasina"],
  },
  jasmine: {
    id: "jasmine",
    name: "Jasmine Akter",
    role: "Second Daughter",
    generation: "Children",
    orderBadge: "2nd",
    accent: "rose",
    parents: ["zahirul", "hasina"],
    spouse: "mehedi",
    children: ["maiza"],
  },
  mehedi: {
    id: "mehedi",
    name: "Mehedi Hasan",
    role: "Husband · Son-in-law",
    generation: "Spouse",
    accent: "cyan",
    spouse: "jasmine",
    children: ["maiza"],
  },
  mishu: {
    id: "mishu",
    name: "Farzana Haque Mishu",
    role: "Third Daughter",
    generation: "Children",
    orderBadge: "3rd",
    accent: "violet",
    parents: ["zahirul", "hasina"],
  },
  sabbir: {
    id: "sabbir",
    name: "Sabbir Hossain",
    role: "Fourth Child · Eldest Son",
    generation: "Children",
    orderBadge: "4th",
    accent: "cyan",
    parents: ["zahirul", "hasina"],
  },
  ishrat: {
    id: "ishrat",
    name: "Ishrat Jahan",
    role: "Fifth Child · Youngest Daughter",
    generation: "Children",
    orderBadge: "5th",
    accent: "violet",
    parents: ["zahirul", "hasina"],
  },
  niloy: {
    id: "niloy",
    name: "Hasibul Haque Niloy",
    role: "Youngest Son",
    generation: "Children",
    orderBadge: "6th",
    accent: "amber",
    parents: ["zahirul", "hasina"],
  },
  maiza: {
    id: "maiza",
    name: "Maiza Hasan",
    role: "Daughter of Jasmine & Mehedi",
    generation: "Granddaughter",
    accent: "emerald",
    parents: ["jasmine", "mehedi"],
  },
};

const childOrder: { id: MemberId; svgX: number }[] = [
  { id: "fouzia", svgX: 100 },
  { id: "jasmine", svgX: 300 },
  { id: "mishu", svgX: 700 },
  { id: "sabbir", svgX: 900 },
  { id: "ishrat", svgX: 1100 },
  { id: "niloy", svgX: 1300 },
];

const quickJumpOrder: MemberId[] = [
  "boromama",
  "zahirul",
  "hasina",
  "fouzia",
  "jasmine",
  "mehedi",
  "mishu",
  "sabbir",
  "ishrat",
  "niloy",
  "maiza",
];

const MOBILE_TREE_BASE_WIDTH = 680;

function getImmediateConnections(id: MemberId): Set<MemberId> {
  const member = familyTreeMembers[id];
  const connected = new Set<MemberId>([id]);
  member.parents?.forEach((p) => connected.add(p));
  member.siblings?.forEach((sibling) => connected.add(sibling));
  if (member.spouse) connected.add(member.spouse);
  member.children?.forEach((c) => connected.add(c));
  return connected;
}

function isParentChildLinkActive(activeId: MemberId | null, childId: MemberId): boolean {
  if (!activeId) return false;
  if (activeId === "zahirul" || activeId === "hasina") return true;
  return activeId === childId;
}

function getRailSpan(activeId: MemberId | null): { x1: number; x2: number } | null {
  if (!activeId) return null;
  if (activeId === "zahirul" || activeId === "hasina") {
    return { x1: 100, x2: 1300 };
  }
  const match = childOrder.find((item) => item.id === activeId);
  if (!match) return null;
  return { x1: Math.min(700, match.svgX), x2: Math.max(700, match.svgX) };
}

function accentStyles(accent: TreeMember["accent"], isSelected: boolean, isConnected: boolean) {
  if (isSelected) {
    return "border-violet-300/80 bg-gradient-to-b from-[#141c30]/95 to-[#0c1120]/95 shadow-[0_0_24px_rgba(167,139,250,0.3)] ring-2 ring-violet-400/40";
  }
  if (isConnected) {
    return "border-cyan-300/60 bg-gradient-to-b from-[#141c30]/95 to-[#0c1120]/95 shadow-[0_0_18px_rgba(103,232,249,0.2)]";
  }

  const base = {
    violet: "border-violet-400/25 hover:border-violet-300/50",
    rose: "border-rose-400/25 hover:border-rose-300/50",
    cyan: "border-cyan-400/25 hover:border-cyan-300/50",
    emerald: "border-emerald-400/30 hover:border-emerald-300/55",
    amber: "border-amber-400/30 hover:border-amber-300/55",
  }[accent];

  return `${base} bg-gradient-to-b from-[#141c30]/95 to-[#0c1120]/95`;
}

function avatarBadgeColors(accent: TreeMember["accent"]) {
  return {
    violet: "border-violet-400/35 bg-violet-500/15 text-violet-200",
    rose: "border-rose-400/35 bg-rose-500/15 text-rose-200",
    cyan: "border-cyan-400/35 bg-cyan-500/15 text-cyan-200",
    emerald: "border-emerald-400/35 bg-emerald-500/15 text-emerald-200",
    amber: "border-amber-400/35 bg-amber-500/15 text-amber-200",
  }[accent];
}

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function FamilyTree({ photos = {} }: { photos?: Record<string, string> }) {
  const [selectedId, setSelectedId] = useState<MemberId | null>(null);
  const [hoveredId, setHoveredId] = useState<MemberId | null>(null);
  // Start at native 100% scale on every visit; members can still choose fit-to-phone.
  const [zoomed, setZoomed] = useState(true);
  const [introActive, setIntroActive] = useState(false);
  const [metrics, setMetrics] = useState<{ width: number; height: number } | null>(null);

  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const introPlayedRef = useRef(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const canvas = canvasRef.current;
    if (!viewport || !canvas) return;

    const updateMetrics = () => {
      setMetrics({
        width: viewport.clientWidth,
        height: canvas.scrollHeight,
      });
    };

    const observer = new ResizeObserver(updateMetrics);
    observer.observe(viewport);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (
      !metrics ||
      metrics.width >= 640 ||
      !viewport ||
      introPlayedRef.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    let timer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || introPlayedRef.current) return;
      introPlayedRef.current = true;
      setIntroActive(true);
      timer = window.setTimeout(() => setIntroActive(false), 14_000);
      observer.disconnect();
    }, { threshold: 0.15 });
    observer.observe(viewport);

    return () => {
      observer.disconnect();
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [metrics?.width]);

  const activeId = hoveredId ?? selectedId;
  const connectedIds = activeId ? getImmediateConnections(activeId) : null;
  const activeMember = activeId ? familyTreeMembers[activeId] : null;

  const parentsCoupleLit =
    activeId === "zahirul" ||
    activeId === "hasina" ||
    Boolean(activeId && familyTreeMembers[activeId].parents?.includes("zahirul"));
  const parentTrunkLit =
    activeId === "zahirul" ||
    activeId === "hasina" ||
    Boolean(activeId && familyTreeMembers[activeId].parents?.includes("zahirul"));
  const railSpan = getRailSpan(activeId);

  const jasmineCoupleLit = activeId === "jasmine" || activeId === "mehedi" || activeId === "maiza";
  const maizaLineLit = activeId === "jasmine" || activeId === "mehedi" || activeId === "maiza";

  const isMobileViewport = metrics !== null && metrics.width < 920;
  const fitScale =
    metrics && isMobileViewport && !zoomed
      ? Math.min(1, metrics.width / MOBILE_TREE_BASE_WIDTH)
      : 1;
  const introFitScale = metrics
    ? Math.min(1, metrics.width / MOBILE_TREE_BASE_WIDTH)
    : 0.5;
  const scaledHeight =
    metrics && isMobileViewport && !zoomed ? Math.ceil(metrics.height * fitScale) : undefined;

  function focusMember(id: MemberId) {
    setSelectedId((prev) => (prev === id ? null : id));
  }

  return (
    <section
      id="family-tree"
      aria-labelledby="family-tree-heading"
      className="portal-card scroll-mt-28 rounded-3xl p-4 sm:p-6 lg:p-7"
    >
      {/* Section Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5">
              <circle cx="10" cy="4.5" r="2" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="4.5" cy="15" r="2" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="15.5" cy="15" r="2" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10 6.5v3.25m0 0-4.2 3.4m4.2-3.4 4.2 3.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Generations &amp; Bonds
          </span>
          <h2 id="family-tree-heading" className="mt-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
            Our Family Tree<span className="text-violet-400">.</span>
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs leading-5 text-gray-400 sm:text-sm">
            Tap or hover over any member to highlight their immediate family connections across three generations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className="portal-card-subtle rounded-full px-3.5 py-1.5 text-xs font-medium text-cyan-200 transition hover:bg-white/10 active:scale-95 lg:hidden"
          >
            {zoomed ? "Fit to phone" : "Zoom 100%"}
          </button>
          {selectedId && (
            <button
              type="button"
              onClick={() => {
                setSelectedId(null);
                setHoveredId(null);
              }}
              className="portal-card-subtle rounded-full px-3.5 py-1.5 text-xs font-medium text-violet-200 transition hover:bg-white/10 active:scale-95"
            >
              Clear selection
            </button>
          )}
        </div>
      </div>

      {/* Quick Member Pills */}
      <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span className="shrink-0 pr-1 text-[11px] font-medium text-gray-500">Quick focus:</span>
        {quickJumpOrder.map((id) => {
          const person = familyTreeMembers[id];
          const isSelected = selectedId === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => focusMember(id)}
              className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition active:scale-95 ${
                isSelected
                  ? "border-violet-400/70 bg-violet-500/25 text-white"
                  : "border-white/10 bg-white/[0.03] text-gray-300 hover:border-white/25 hover:text-white"
              }`}
            >
              {person.name}
            </button>
          );
        })}
      </div>

      {/* Active Connection Spotlight Card */}
      <div
        aria-live="polite"
        className="portal-card-subtle mt-3 flex min-h-12 flex-wrap items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs sm:px-4 lg:h-[76px] lg:min-h-[76px] lg:flex-nowrap lg:overflow-hidden"
      >
        {activeMember ? (
          <div className="flex w-full flex-wrap items-center gap-3 lg:flex-nowrap lg:overflow-hidden">
            <span
              className={`relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border text-[11px] font-bold ${avatarBadgeColors(
                activeMember.accent,
              )}`}
            >
              {photos[activeMember.id] ? (
                <Image
                  src={photos[activeMember.id]}
                  alt={activeMember.name}
                  fill
                  sizes="36px"
                  className="object-cover object-top"
                />
              ) : (
                initialsOf(activeMember.name)
              )}
            </span>
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 lg:flex-nowrap lg:overflow-hidden">
              <span className="shrink-0 text-sm font-semibold text-white">{activeMember.name}</span>
              <span className="shrink-0 rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[11px] font-medium text-violet-200">
                {activeMember.role}
              </span>
              {activeMember.parents && (
                <span className="text-gray-300">
                  Parents:{" "}
                  <strong className="font-medium text-cyan-200">
                    {activeMember.parents.map((pid) => familyTreeMembers[pid].name).join(" & ")}
                  </strong>
                </span>
              )}
              {activeMember.siblings && (
                <span className="text-gray-300">
                  Sibling: <strong className="font-medium text-cyan-200">{activeMember.siblings.map((id) => familyTreeMembers[id].name).join(", ")}</strong>
                </span>
              )}
              {activeMember.spouse && (
                <span className="text-gray-300">
                  Spouse:{" "}
                  <strong className="font-medium text-rose-200">
                    {familyTreeMembers[activeMember.spouse].name}
                  </strong>
                </span>
              )}
              {activeMember.children && (
                <span className="text-gray-300">
                  {activeMember.children.length === 1 ? "Daughter" : "Children"}:{" "}
                  <strong className="font-medium text-emerald-200">
                    {activeMember.children.length === 1
                      ? familyTreeMembers[activeMember.children[0]].name
                      : `${activeMember.children.length} children`}
                  </strong>
                </span>
              )}
            </div>
          </div>
        ) : (
          <span className="text-gray-400">
            Tap any member in the tree to see full details and trace connections.
          </span>
        )}
      </div>

      {/* Unified Proper Hierarchical Tree (Scales cleanly to fit phone, native full size on laptop/PC) */}
      <div
        ref={viewportRef}
        className={`relative mt-5 w-full ${zoomed ? "family-tree-scroll overflow-x-auto pb-3" : "overflow-hidden"}`}
      >
        <div
          style={{
            height: scaledHeight ? `${scaledHeight}px` : undefined,
          }}
          className="relative w-full"
        >
          <div
            ref={canvasRef}
            style={
              isMobileViewport
                ? {
                    width: `${MOBILE_TREE_BASE_WIDTH}px`,
                    transform: zoomed ? "none" : `scale(${fitScale})`,
                    transformOrigin: "top left",
                    "--tree-fit-scale": introFitScale,
                  } as CSSProperties
                : undefined
            }
            className={`mx-auto w-full max-w-[1140px] pt-1 transition-transform duration-200 lg:w-full ${introActive ? "family-tree-phone-intro" : ""}`}
          >
            {/* LEVEL 1: PARENTS */}
            <div className="flex flex-col items-center">
              <span className="mb-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
                Parents &amp; maternal uncle
              </span>

              <div className="relative flex items-center justify-center gap-4 lg:gap-6">
                <MemberNodeCard
                  member={familyTreeMembers.zahirul}
                  photoSrc={photos.zahirul}
                  activeId={activeId}
                  selectedId={selectedId}
                  connectedIds={connectedIds}
                  onSelect={focusMember}
                  onHover={setHoveredId}
                  widthClass="w-[146px] lg:w-[172px]"
                />

                {/* Marriage connector between Father & Mother */}
                <div className="relative flex w-10 items-center justify-center lg:w-14" aria-hidden="true">
                  <svg viewBox="0 0 64 24" className="h-6 w-full overflow-visible">
                    <line
                      x1="0"
                      y1="12"
                      x2="64"
                      y2="12"
                      stroke={parentsCoupleLit ? "#f472b6" : "rgba(255,255,255,0.22)"}
                      strokeWidth={parentsCoupleLit ? "2.5" : "1.75"}
                      className={parentsCoupleLit ? "family-tree-line-active" : ""}
                    />
                  </svg>
                  <span
                    className={`absolute grid h-6 w-6 place-items-center rounded-full border text-[10px] transition duration-300 ${
                      parentsCoupleLit
                        ? "scale-110 border-rose-300/60 bg-rose-500/25 text-rose-200 shadow-[0_0_16px_rgba(244,114,182,0.45)]"
                        : "border-white/15 bg-[#0f1628] text-rose-300/80"
                    }`}
                  >
                    ♥
                  </span>
                </div>

                <MemberNodeCard
                  member={familyTreeMembers.hasina}
                  photoSrc={photos.hasina}
                  activeId={activeId}
                  selectedId={selectedId}
                  connectedIds={connectedIds}
                  onSelect={focusMember}
                  onHover={setHoveredId}
                  widthClass="w-[146px] lg:w-[172px]"
                />
                <div className="flex w-10 flex-col items-center justify-center gap-1 lg:w-14" aria-label="Siblings">
                  <svg viewBox="0 0 64 24" className="h-6 w-full overflow-visible" aria-hidden="true">
                    <line
                      x1="0"
                      y1="12"
                      x2="64"
                      y2="12"
                      stroke={activeId === "hasina" || activeId === "boromama" ? "#67e8f9" : "rgba(255,255,255,0.22)"}
                      strokeWidth="2"
                      strokeDasharray="4 3"
                      className={activeId === "hasina" || activeId === "boromama" ? "family-tree-line-active" : ""}
                    />
                  </svg>
                  <span className="text-[8px] uppercase tracking-wide text-gray-500">siblings</span>
                </div>
                <MemberNodeCard
                  member={familyTreeMembers.boromama}
                  photoSrc={photos.boromama}
                  activeId={activeId}
                  selectedId={selectedId}
                  connectedIds={connectedIds}
                  onSelect={focusMember}
                  onHover={setHoveredId}
                  widthClass="w-[146px] lg:w-[172px]"
                />
              </div>
            </div>

            {/* SVG CONNECTORS: PARENTS -> 6 CHILDREN */}
            <div className="relative h-11 w-full lg:h-14" aria-hidden="true">
              <svg viewBox="0 0 1400 56" preserveAspectRatio="none" className="h-full w-full overflow-visible">
                <line x1="700" y1="0" x2="700" y2="26" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
                <line x1="100" y1="26" x2="1300" y2="26" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
                {childOrder.map(({ id, svgX }) => (
                  <line
                    key={`base-${id}`}
                    x1={svgX}
                    y1="26"
                    x2={svgX}
                    y2="56"
                    stroke="rgba(255,255,255,0.18)"
                    strokeWidth="2"
                  />
                ))}

                {parentTrunkLit && (
                  <line
                    x1="700"
                    y1="0"
                    x2="700"
                    y2="26"
                    stroke="#a78bfa"
                    strokeWidth="3"
                    className="family-tree-line-active"
                  />
                )}
                {railSpan && (
                  <line
                    x1={railSpan.x1}
                    y1="26"
                    x2={railSpan.x2}
                    y2="26"
                    stroke="#67e8f9"
                    strokeWidth="3"
                    className="family-tree-line-active"
                  />
                )}
                {childOrder.map(({ id, svgX }) =>
                  isParentChildLinkActive(activeId, id) ? (
                    <line
                      key={`active-${id}`}
                      x1={svgX}
                      y1="26"
                      x2={svgX}
                      y2="56"
                      stroke="#67e8f9"
                      strokeWidth="3"
                      className="family-tree-line-active"
                    />
                  ) : null,
                )}
              </svg>
            </div>

            {/* LEVEL 2: SIX CHILDREN IN BIRTH ORDER + MARRIED SPOUSE FOR JASMINE */}
            <div className="grid grid-cols-7 items-stretch gap-1.5 lg:gap-2.5">
              <div className="col-start-1 flex flex-col">
                <MemberNodeCard
                  member={familyTreeMembers.fouzia}
                  photoSrc={photos.fouzia}
                  activeId={activeId}
                  selectedId={selectedId}
                  connectedIds={connectedIds}
                  onSelect={focusMember}
                  onHover={setHoveredId}
                />
              </div>

              <div className="relative col-span-2 col-start-2 grid grid-cols-2 gap-1.5 lg:gap-2.5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                >
                  <span
                    className={`grid h-5 w-5 place-items-center rounded-full border text-[9px] transition duration-300 lg:h-6 lg:w-6 lg:text-[10px] ${
                      jasmineCoupleLit
                        ? "scale-110 border-rose-300/70 bg-rose-500/30 text-rose-100 shadow-[0_0_16px_rgba(244,114,182,0.5)]"
                        : "border-white/20 bg-[#101729] text-rose-300/80"
                    }`}
                  >
                    ♥
                  </span>
                </div>

                <MemberNodeCard
                  member={familyTreeMembers.jasmine}
                  photoSrc={photos.jasmine}
                  activeId={activeId}
                  selectedId={selectedId}
                  connectedIds={connectedIds}
                  onSelect={focusMember}
                  onHover={setHoveredId}
                />

                <MemberNodeCard
                  member={familyTreeMembers.mehedi}
                  photoSrc={photos.mehedi}
                  activeId={activeId}
                  selectedId={selectedId}
                  connectedIds={connectedIds}
                  onSelect={focusMember}
                  onHover={setHoveredId}
                />
              </div>

              <div className="col-start-4 flex flex-col">
                <MemberNodeCard
                  member={familyTreeMembers.mishu}
                  photoSrc={photos.mishu}
                  activeId={activeId}
                  selectedId={selectedId}
                  connectedIds={connectedIds}
                  onSelect={focusMember}
                  onHover={setHoveredId}
                />
              </div>

              <div className="col-start-5 flex flex-col">
                <MemberNodeCard
                  member={familyTreeMembers.sabbir}
                  photoSrc={photos.sabbir}
                  activeId={activeId}
                  selectedId={selectedId}
                  connectedIds={connectedIds}
                  onSelect={focusMember}
                  onHover={setHoveredId}
                />
              </div>

              <div className="col-start-6 flex flex-col">
                <MemberNodeCard
                  member={familyTreeMembers.ishrat}
                  photoSrc={photos.ishrat}
                  activeId={activeId}
                  selectedId={selectedId}
                  connectedIds={connectedIds}
                  onSelect={focusMember}
                  onHover={setHoveredId}
                />
              </div>

              <div className="col-start-7 flex flex-col">
                <MemberNodeCard
                  member={familyTreeMembers.niloy}
                  photoSrc={photos.niloy}
                  activeId={activeId}
                  selectedId={selectedId}
                  connectedIds={connectedIds}
                  onSelect={focusMember}
                  onHover={setHoveredId}
                />
              </div>
            </div>

            {/* LEVEL 3 CONNECTOR */}
            <div className="grid grid-cols-7 gap-1.5 lg:gap-2.5" aria-hidden="true">
              <div className="col-span-2 col-start-2 flex flex-col items-center">
                <svg viewBox="0 0 200 48" className="h-10 w-full overflow-visible lg:h-12">
                  <path
                    d="M 48 0 L 48 16 L 152 16 L 152 0 M 100 16 L 100 48"
                    fill="none"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="2"
                  />
                  {maizaLineLit && (
                    <path
                      d="M 48 0 L 48 16 L 152 16 L 152 0 M 100 16 L 100 48"
                      fill="none"
                      stroke="#34d399"
                      strokeWidth="3"
                      className="family-tree-line-active"
                    />
                  )}
                </svg>
              </div>
            </div>

            {/* LEVEL 3: MAIZA HASAN */}
            <div className="grid grid-cols-7 gap-1.5 lg:gap-2.5">
              <div className="col-span-2 col-start-2 flex justify-center">
                <MemberNodeCard
                  member={familyTreeMembers.maiza}
                  photoSrc={photos.maiza}
                  activeId={activeId}
                  selectedId={selectedId}
                  connectedIds={connectedIds}
                  onSelect={focusMember}
                  onHover={setHoveredId}
                  widthClass="w-[150px] lg:w-[190px]"
                />
              </div>
            </div>
          </div>
        </div>
        {introActive && isMobileViewport && (
          <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/15 bg-[#0b1020]/90 px-3 py-1.5 text-[11px] font-medium text-white shadow-lg">
            Swipe during the animation
          </div>
        )}
      </div>
    </section>
  );
}

function MemberNodeCard({
  member,
  photoSrc,
  activeId,
  selectedId,
  connectedIds,
  onSelect,
  onHover,
  widthClass = "w-full",
}: {
  member: TreeMember;
  photoSrc?: string;
  activeId: MemberId | null;
  selectedId: MemberId | null;
  connectedIds: Set<MemberId> | null;
  onSelect: (id: MemberId) => void;
  onHover: (id: MemberId | null) => void;
  widthClass?: string;
}) {
  const isSelected = selectedId === member.id || activeId === member.id;
  const isConnected = Boolean(connectedIds && connectedIds.has(member.id) && !isSelected);
  const isDimmed = Boolean(connectedIds && !connectedIds.has(member.id));

  return (
    <button
      type="button"
      onClick={() => onSelect(member.id)}
      onMouseEnter={() => onHover(member.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(member.id)}
      onBlur={() => onHover(null)}
      aria-pressed={selectedId === member.id}
      className={`group relative flex h-full flex-col items-center justify-between rounded-2xl border px-1.5 py-2.5 text-center transition duration-500 active:scale-[0.98] focus:outline-none lg:p-3 ${widthClass} ${accentStyles(
        member.accent,
        isSelected,
        isConnected,
      )} ${isDimmed ? "opacity-45" : "opacity-100"}`}
    >
      {member.orderBadge && (
        <span className="absolute right-1.5 top-1.5 rounded-full border border-white/10 bg-white/[0.06] px-1.5 py-0.5 text-[9px] font-semibold text-gray-300">
          {member.orderBadge}
        </span>
      )}

      <span
        className={`relative grid h-11 w-11 place-items-center overflow-hidden rounded-full border text-xs font-bold tracking-wide transition duration-300 group-hover:scale-105 lg:h-14 lg:w-14 ${avatarBadgeColors(
          member.accent,
        )}`}
      >
        {photoSrc ? (
          <Image
            src={photoSrc}
            alt={member.name}
            fill
            sizes="56px"
            className="object-cover object-top"
          />
        ) : (
          initialsOf(member.name)
        )}
      </span>

      <div className="mt-2 w-full">
        <p className="text-[12px] font-semibold leading-tight text-white lg:text-[13px]">
          {member.name}
        </p>
        <p className="mt-1 text-[10px] leading-tight text-gray-300/80">{member.role}</p>
      </div>
    </button>
  );
}
