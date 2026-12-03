import React from 'react';
import { HardwareRepository } from '@/lib/repository';
import { ProductComplete } from '@/types/hardware';
import { WatchlistClient } from '@/components/watchlist/WatchlistClient';

const DEFAULT_IDS = [
  'cpu-ryzen-7-7800x3d',
  'gpu-rtx-4070-super',
  'laptop-legion-pro-5-16irx9',
];

export const metadata = {
  title: 'Hardware Watchlist & Price Alerts | HOTWARE',
  description: 'Monitor shortlisted components and track Indian retail price movements.',
};

export default function WatchlistPage() {
  const defaultProducts = DEFAULT_IDS
    .map((id) => HardwareRepository.getProductById(id))
    .filter((p): p is ProductComplete => Boolean(p));

  return <WatchlistClient initialProducts={defaultProducts} />;
}
