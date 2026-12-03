import React from 'react';
import { HardwareRepository, stripListTelemetry } from '@/lib/repository';
import { BuilderClient } from '@/components/builder/BuilderClient';

export const metadata = {
  title: 'Custom PC Builder & Power Auditor | HOTWARE',
  description: 'Verify CPU/GPU compatibility, transient PSU headroom, and Indian component pricing.',
};

export default function BuilderPage() {
  const { items: initialCpus } = HardwareRepository.queryCatalog({
    category: 'desktop-cpus',
    sortBy: 'newest',
    limit: 30,
  });
  const { items: initialGpus } = HardwareRepository.queryCatalog({
    category: 'desktop-gpus',
    sortBy: 'newest',
    limit: 30,
  });
  const rams = HardwareRepository.getProductsByCategory('ram');
  const ssds = HardwareRepository.getProductsByCategory('ssds');

  return (
    <BuilderClient
      initialCpus={initialCpus.map(stripListTelemetry)}
      initialGpus={initialGpus.map(stripListTelemetry)}
      rams={rams.map(stripListTelemetry)}
      ssds={ssds.map(stripListTelemetry)}
    />
  );
}
