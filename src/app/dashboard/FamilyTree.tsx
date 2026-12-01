"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type MemberId =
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
  generation: "Parents" | "Children" | "Spouse" | "Granddaughter";
  orderBadge?: string;
  accent: "violet" | "rose" | "cyan" | "emerald" | "amber";
  parents?: MemberId[];
  spouse?: MemberId;
  children?: MemberId[];
};

const familyTreeMembers: Record<MemberId, TreeMember> = {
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

function getImmediateConnections(id: MemberId): Set<MemberId> {
  const member = familyTreeMembers[id];
  const connected = new Set<MemberId>([id]);
  member.parents?.forEach((p) => connected.add(p));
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
    return "border-violet-300/80 bg-gradient-to-br from-violet-500/25 via-indigo-500/15 to-cyan-500/15 shadow-[0_0_24px_rgba(167,139,250,0.28)] ring-2 ring-violet-400/35";
  }
  if (isConnected) {
    return "border-cyan-300/60 bg-gradient-to-br from-cyan-500/15 to-violet-500/12 shadow-[0_0_18px_rgba(103,232,249,0.18)]";
  }

  const base = {
    violet: "border-violet-400/20 hover:border-violet-300/45",
    rose: "border-rose-400/20 hover:border-rose-300/45",
    cyan: "border-cyan-400/20 hover:border-cyan-300/45",
    emerald: "border-emerald-400/25 hover:border-emerald-300/50",
    amber: "border-amber-400/25 hover:border-amber-300/50",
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
  const mobileCardRefs = useRef<Partial<Record<MemberId, HTMLButtonElement | null>>>({});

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

  function focusMember(id: MemberId, scrollIntoView = false) {
    setSelectedId((prev) => (prev === id && !scrollIntoView ? null : id));
    if (scrollIntoView) {
      window.setTimeout(() => {
        mobileCardRefs.current[id]?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }, 40);
    }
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

        {selectedId && (
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setHoveredId(null);
            }}
            className="portal-card-subtle self-start rounded-full px-3.5 py-1.5 text-xs font-medium text-violet-200 transition hover:bg-white/10 active:scale-95 sm:self-auto"
          >
            Clear selection
          </button>
        )}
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
              onClick={() => focusMember(id, true)}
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

      {/* Active Connection Summary Banner */}
      <div
        aria-live="polite"
        className="portal-card-subtle mt-3 flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-xs sm:px-4"
      >
        {activeMember ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="font-semibold text-white">{activeMember.name}</span>
            <span className="rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[11px] font-medium text-violet-200">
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
        ) : (
          <span className="text-gray-400">
            Tap any family member card to trace parents, spouse, and children.
          </span>
        )}
      </div>

      {/* =================================================================== */}
      {/* MOBILE & TABLET VIEW (< lg): Clean vertical hierarchical family tree */}
      {/* =================================================================== */}
      <div className="mt-5 lg:hidden">
        {/* Level 1: Parents */}
        <div className="flex flex-col items-center">
          <span className="mb-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
            Parents
          </span>
          <div className="grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-2">
            <MemberNodeCard
              member={familyTreeMembers.zahirul}
              photoSrc={photos.zahirul}
              activeId={activeId}
              selectedId={selectedId}
              connectedIds={connectedIds}
              onSelect={(id) => focusMember(id)}
              onHover={setHoveredId}
              cardRef={(el) => {
                mobileCardRefs.current.zahirul = el;
              }}
            />
            <div className="flex items-center justify-center" aria-hidden="true">
              <span
                className={`grid h-6 w-6 place-items-center rounded-full border text-[10px] transition duration-300 ${
                  parentsCoupleLit
                    ? "scale-110 border-rose-300/70 bg-rose-500/25 text-rose-100 shadow-[0_0_14px_rgba(244,114,182,0.45)]"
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
              onSelect={(id) => focusMember(id)}
              onHover={setHoveredId}
              cardRef={(el) => {
                mobileCardRefs.current.hasina = el;
              }}
            />
          </div>

          {/* Vertical connector from parents down to children spine */}
          <div className="flex flex-col items-center" aria-hidden="true">
            <div
              className={`h-5 w-0.5 transition-colors duration-300 ${
                parentTrunkLit ? "bg-gradient-to-b from-violet-400 to-cyan-400" : "bg-white/20"
              }`}
            />
            <span className="rounded-full border border-white/10 bg-[#0d1424] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-400">
              6 Children · Birth Order
            </span>
            <div
              className={`h-4 w-0.5 transition-colors duration-300 ${
                parentTrunkLit ? "bg-cyan-400" : "bg-white/20"
              }`}
            />
          </div>
        </div>

        {/* Level 2 + Level 3: Vertical Spine with All 6 Children & Jasmine's Family */}
        <div className="relative pl-5">
          <div className="space-y-3">
            {childOrder.map(({ id }, index) => {
              const child = familyTreeMembers[id];
              const linkLit = isParentChildLinkActive(activeId, id);
              const isLast = index === childOrder.length - 1;

              return (
                <div key={id} className="relative">
                  {/* Vertical spine segment for this node (and gap below unless last) */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-3 top-0 w-0.5 transition-colors duration-300 ${
                      isLast ? "h-7" : "-bottom-3"
                    } ${parentTrunkLit ? "bg-violet-400/60" : "bg-white/15"}`}
                  />
                  {/* Horizontal branch tick */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-3 top-7 h-0.5 w-3 transition-colors duration-300 ${
                      linkLit ? "bg-cyan-400" : "bg-white/20"
                    }`}
                  />

                  <MobileMemberRowCard
                    member={child}
                    photoSrc={photos[id]}
                    activeId={activeId}
                    selectedId={selectedId}
                    connectedIds={connectedIds}
                    onSelect={(memberId) => focusMember(memberId)}
                    cardRef={(el) => {
                      mobileCardRefs.current[id] = el;
                    }}
                  />

                  {/* Married Spouse & Daughter Branch right beneath Second Daughter (Jasmine Akter) */}
                  {id === "jasmine" && (
                    <div className="relative mt-2.5 pl-5">
                      <div className="space-y-2.5">
                        <div className="relative">
                          <span
                            aria-hidden="true"
                            className={`absolute -left-3 -bottom-2.5 top-0 w-0.5 transition-colors duration-300 ${
                              jasmineCoupleLit ? "bg-rose-400/80" : "bg-white/15"
                            }`}
                          />
                          <span
                            aria-hidden="true"
                            className={`absolute -left-3 top-7 h-0.5 w-3 transition-colors duration-300 ${
                              jasmineCoupleLit ? "bg-rose-400" : "bg-white/20"
                            }`}
                          />
                          <MobileMemberRowCard
                            member={familyTreeMembers.mehedi}
                            photoSrc={photos.mehedi}
                            badgeLabel="♥ Husband"
                            activeId={activeId}
                            selectedId={selectedId}
                            connectedIds={connectedIds}
                            onSelect={(memberId) => focusMember(memberId)}
                            cardRef={(el) => {
                              mobileCardRefs.current.mehedi = el;
                            }}
                          />
                        </div>

                        <div className="relative">
                          <span
                            aria-hidden="true"
                            className={`absolute -left-3 top-0 h-7 w-0.5 transition-colors duration-300 ${
                              maizaLineLit ? "bg-emerald-400/85" : "bg-white/15"
                            }`}
                          />
                          <span
                            aria-hidden="true"
                            className={`absolute -left-3 top-7 h-0.5 w-3 transition-colors duration-300 ${
                              maizaLineLit ? "bg-emerald-400" : "bg-white/20"
                            }`}
                          />
                          <MobileMemberRowCard
                            member={familyTreeMembers.maiza}
                            photoSrc={photos.maiza}
                            badgeLabel="Daughter"
                            activeId={activeId}
                            selectedId={selectedId}
                            connectedIds={connectedIds}
                            onSelect={(memberId) => focusMember(memberId)}
                            cardRef={(el) => {
                              mobileCardRefs.current.maiza = el;
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* DESKTOP / LAPTOP VIEW (lg+): Classic 7-column hierarchical tree      */}
      {/* =================================================================== */}
      <div className="family-tree-scroll mt-5 hidden overflow-x-auto pb-3 lg:block">
        <div className="mx-auto min-w-[960px] max-w-[1160px] px-2 pt-2">
          {/* LEVEL 1: PARENTS */}
          <div className="flex flex-col items-center">
            <span className="mb-2.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
              Parents
            </span>

            <div className="relative flex items-center justify-center gap-6">
              <MemberNodeCard
                member={familyTreeMembers.zahirul}
                photoSrc={photos.zahirul}
                activeId={activeId}
                selectedId={selectedId}
                connectedIds={connectedIds}
                onSelect={(id) => focusMember(id)}
                onHover={setHoveredId}
                widthClass="w-[170px]"
              />

              {/* Marriage connector between Father & Mother */}
              <div className="relative flex w-14 items-center justify-center" aria-hidden="true">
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
                onSelect={(id) => focusMember(id)}
                onHover={setHoveredId}
                widthClass="w-[170px]"
              />
            </div>
          </div>

          {/* SVG CONNECTORS: PARENTS -> 6 CHILDREN */}
          <div className="relative h-14 w-full" aria-hidden="true">
            <svg viewBox="0 0 1400 56" preserveAspectRatio="none" className="h-full w-full overflow-visible">
              <line x1="700" y1="0" x2="700" y2="26" stroke="rgba(255,255,255,0.16)" strokeWidth="1.75" />
              <line x1="100" y1="26" x2="1300" y2="26" stroke="rgba(255,255,255,0.16)" strokeWidth="1.75" />
              {childOrder.map(({ id, svgX }) => (
                <line
                  key={`base-${id}`}
                  x1={svgX}
                  y1="26"
                  x2={svgX}
                  y2="56"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="1.75"
                />
              ))}

              {parentTrunkLit && (
                <line
                  x1="700"
                  y1="0"
                  x2="700"
                  y2="26"
                  stroke="#a78bfa"
                  strokeWidth="2.5"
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
                  strokeWidth="2.5"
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
                    strokeWidth="2.5"
                    className="family-tree-line-active"
                  />
                ) : null,
              )}
            </svg>
          </div>

          {/* LEVEL 2: SIX CHILDREN IN BIRTH ORDER + MARRIED SPOUSE FOR JASMINE */}
          <div className="grid grid-cols-7 items-stretch gap-2.5">
            <div className="col-start-1 flex flex-col">
              <MemberNodeCard
                member={familyTreeMembers.fouzia}
                photoSrc={photos.fouzia}
                activeId={activeId}
                selectedId={selectedId}
                connectedIds={connectedIds}
                onSelect={(id) => focusMember(id)}
                onHover={setHoveredId}
              />
            </div>

            <div className="relative col-span-2 col-start-2 grid grid-cols-2 gap-2.5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
              >
                <span
                  className={`grid h-6 w-6 place-items-center rounded-full border text-[10px] transition duration-300 ${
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
                onSelect={(id) => focusMember(id)}
                onHover={setHoveredId}
              />

              <MemberNodeCard
                member={familyTreeMembers.mehedi}
                photoSrc={photos.mehedi}
                activeId={activeId}
                selectedId={selectedId}
                connectedIds={connectedIds}
                onSelect={(id) => focusMember(id)}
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
                onSelect={(id) => focusMember(id)}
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
                onSelect={(id) => focusMember(id)}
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
                onSelect={(id) => focusMember(id)}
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
                onSelect={(id) => focusMember(id)}
                onHover={setHoveredId}
              />
            </div>
          </div>

          {/* LEVEL 3 CONNECTOR */}
          <div className="grid grid-cols-7 gap-2.5" aria-hidden="true">
            <div className="col-span-2 col-start-2 flex flex-col items-center">
              <svg viewBox="0 0 200 48" className="h-12 w-full overflow-visible">
                <path
                  d="M 48 0 L 48 16 L 152 16 L 152 0 M 100 16 L 100 48"
                  fill="none"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1.75"
                />
                {maizaLineLit && (
                  <path
                    d="M 48 0 L 48 16 L 152 16 L 152 0 M 100 16 L 100 48"
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="2.5"
                    className="family-tree-line-active"
                  />
                )}
              </svg>
            </div>
          </div>

          {/* LEVEL 3: MAIZA HASAN */}
          <div className="grid grid-cols-7 gap-2.5">
            <div className="col-span-2 col-start-2 flex justify-center">
              <MemberNodeCard
                member={familyTreeMembers.maiza}
                photoSrc={photos.maiza}
                activeId={activeId}
                selectedId={selectedId}
                connectedIds={connectedIds}
                onSelect={(id) => focusMember(id)}
                onHover={setHoveredId}
                widthClass="w-[190px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MobileMemberRowCard({
  member,
  photoSrc,
  badgeLabel,
  activeId,
  selectedId,
  connectedIds,
  onSelect,
  cardRef,
}: {
  member: TreeMember;
  photoSrc?: string;
  badgeLabel?: string;
  activeId: MemberId | null;
  selectedId: MemberId | null;
  connectedIds: Set<MemberId> | null;
  onSelect: (id: MemberId) => void;
  cardRef?: (el: HTMLButtonElement | null) => void;
}) {
  const isSelected = selectedId === member.id || activeId === member.id;
  const isConnected = Boolean(connectedIds && connectedIds.has(member.id) && !isSelected);
  const isDimmed = Boolean(connectedIds && !connectedIds.has(member.id));
  const pillText = badgeLabel ?? member.orderBadge;

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={() => onSelect(member.id)}
      aria-pressed={selectedId === member.id}
      className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition duration-300 active:scale-[0.98] focus:outline-none ${accentStyles(
        member.accent,
        isSelected,
        isConnected,
      )} ${isDimmed ? "opacity-45" : "opacity-100"}`}
    >
      <span
        className={`relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full border text-xs font-bold tracking-wide ${avatarBadgeColors(
          member.accent,
        )}`}
      >
        {photoSrc ? (
          <Image src={photoSrc} alt={member.name} fill sizes="48px" className="object-cover object-top" />
        ) : (
          initialsOf(member.name)
        )}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold text-white">{member.name}</p>
          {pillText && (
            <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-gray-200">
              {pillText}
            </span>
          )}
        </div>
        <p className="mt-0.5 truncate text-xs text-gray-400">{member.role}</p>
      </div>
    </button>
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
  cardRef,
  widthClass = "w-full",
}: {
  member: TreeMember;
  photoSrc?: string;
  activeId: MemberId | null;
  selectedId: MemberId | null;
  connectedIds: Set<MemberId> | null;
  onSelect: (id: MemberId) => void;
  onHover: (id: MemberId | null) => void;
  cardRef?: (el: HTMLButtonElement | null) => void;
  widthClass?: string;
}) {
  const isSelected = selectedId === member.id || activeId === member.id;
  const isConnected = Boolean(connectedIds && connectedIds.has(member.id) && !isSelected);
  const isDimmed = Boolean(connectedIds && !connectedIds.has(member.id));

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={() => onSelect(member.id)}
      onMouseEnter={() => onHover(member.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(member.id)}
      onBlur={() => onHover(null)}
      aria-pressed={selectedId === member.id}
      className={`group relative flex h-full flex-col items-center justify-between rounded-2xl border p-2.5 text-center transition duration-300 hover:-translate-y-1 active:scale-[0.98] focus:outline-none sm:p-3 ${widthClass} ${accentStyles(
        member.accent,
        isSelected,
        isConnected,
      )} ${isDimmed ? "opacity-45" : "opacity-100"}`}
    >
      {member.orderBadge && (
        <span className="absolute right-2 top-2 rounded-full border border-white/10 bg-white/[0.06] px-1.5 py-0.5 text-[9px] font-semibold text-gray-300">
          {member.orderBadge}
        </span>
      )}

      <span
        className={`relative grid h-12 w-12 place-items-center overflow-hidden rounded-full border text-xs font-bold tracking-wide transition duration-300 group-hover:scale-105 sm:h-14 sm:w-14 ${avatarBadgeColors(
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
        <p className="text-xs font-semibold leading-snug text-white sm:text-[13px]">{member.name}</p>
        <p className="mt-1 text-[10px] leading-tight text-gray-400">{member.role}</p>
      </div>
    </button>
  );
}
