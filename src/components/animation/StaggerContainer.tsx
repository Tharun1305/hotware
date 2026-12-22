'use client';

import React from 'react';

export interface StaggerContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  staggerDelay?: number;
  initialDelay?: number;
  className?: string;
  options?: { amount?: number | 'some' | 'all'; margin?: string; once?: boolean };
}

export function StaggerContainer({
  children,
  className = '',
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  staggerDelay: _staggerDelay,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  initialDelay: _initialDelay,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  options: _options,
  ...rest
}: StaggerContainerProps) {
  return (
    <div className={className} {...rest}>
      {children}
    </div>
  );
}

export interface StaggerItemProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  distance?: number;
  scale?: number;
}

export function StaggerItem({
  children,
  className = '',
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  distance: _distance,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  scale: _scale,
  ...rest
}: StaggerItemProps) {
  return (
    <div className={className} {...rest}>
      {children}
    </div>
  );
}
