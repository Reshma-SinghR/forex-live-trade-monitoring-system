#!/bin/bash
sed -i 's/bg-\[#020617\]/bg-transparent/g' components/PropFirmView.tsx
sed -i 's/text-slate-200/text-zinc-100/g' components/PropFirmView.tsx
sed -i 's/text-slate-300/text-zinc-300/g' components/PropFirmView.tsx
sed -i 's/text-slate-400/text-zinc-400/g' components/PropFirmView.tsx
sed -i 's/text-slate-500/text-zinc-500/g' components/PropFirmView.tsx
sed -i 's/text-slate-600/text-zinc-600/g' components/PropFirmView.tsx
sed -i 's/bg-slate-900\/40 border border-slate-700\/50/bg-white\/[0.02] border border-white\/10/g' components/PropFirmView.tsx
sed -i 's/bg-slate-800\/50/bg-white\/10/g' components/PropFirmView.tsx
sed -i 's/bg-slate-800\/40/bg-white\/5/g' components/PropFirmView.tsx
sed -i 's/bg-slate-800\/20/bg-white\/[0.02]/g' components/PropFirmView.tsx
sed -i 's/bg-slate-950\/50/bg-black\/40/g' components/PropFirmView.tsx
sed -i 's/bg-slate-900\/60/bg-black\/40/g' components/PropFirmView.tsx
sed -i 's/bg-slate-900/bg-[#050505]/g' components/PropFirmView.tsx
sed -i 's/border-slate-700\/50/border-white\/10/g' components/PropFirmView.tsx
sed -i 's/divide-slate-700\/50/divide-white\/10/g' components/PropFirmView.tsx

# Colors - Indigo -> Cyan to match ACM
sed -i 's/text-indigo-400/text-cyan-400/g' components/PropFirmView.tsx
sed -i 's/bg-indigo-500\/20/bg-cyan-500\/10/g' components/PropFirmView.tsx
sed -i 's/border-indigo-500\/20/border-cyan-500\/20/g' components/PropFirmView.tsx
sed -i 's/bg-indigo-500/bg-cyan-500/g' components/PropFirmView.tsx
sed -i 's/hover:bg-indigo-600/hover:bg-cyan-600/g' components/PropFirmView.tsx
sed -i 's/ring-indigo-500\/50/ring-cyan-500\/50/g' components/PropFirmView.tsx
sed -i 's/rgba(99,102,241,0.4)/rgba(6,182,212,0.4)/g' components/PropFirmView.tsx

# Also update the background ambient glows to not use indigo and emerald since ACM uses subtle colors or fluid mesh
sed -i 's/bg-indigo-500\/10/bg-cyan-500\/10/g' components/PropFirmView.tsx
sed -i 's/bg-emerald-500\/5/bg-emerald-500\/5/g' components/PropFirmView.tsx

