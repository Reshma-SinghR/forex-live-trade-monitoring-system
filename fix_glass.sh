#!/bin/bash
sed -i 's/bg-transparent/bg-black\/20 backdrop-blur-md/g' components/PropFirmView.tsx
sed -i 's/bg-\[#050505\]\/40 backdrop-blur-xl border border-white\/10/bg-black\/40 backdrop-blur-xl border border-white\/10/g' components/PropFirmView.tsx
