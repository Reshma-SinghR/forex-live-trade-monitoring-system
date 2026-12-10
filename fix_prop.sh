#!/bin/bash
sed -i "s/setInitialBalance(data.initialBalance || 100000)/setInitialBalance(data.initialBalance || 5000)/g" components/PropFirmView.tsx
sed -i "s/setSelectedFirmId(data.selectedFirmId || 'ftmo')/setSelectedFirmId(data.selectedFirmId || 'goat')/g" components/PropFirmView.tsx
sed -i "s/useState<number>(100000)/useState<number>(5000)/g" components/PropFirmView.tsx
sed -i "s/useState('ftmo')/useState('goat')/g" components/PropFirmView.tsx
sed -i "s/initialBalance: 100000, selectedFirmId: 'ftmo'/initialBalance: 5000, selectedFirmId: 'goat'/g" components/PropFirmView.tsx
