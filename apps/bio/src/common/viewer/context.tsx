'use client';

import { createContext, useContext } from 'react';
import type { Design, Settings } from '@/common/doc/schema';

export interface GuestbookEntry {
  id: string;
  blockId: string;
  name: string;
  message: string;
  reply: string;
  createdAt: number;
}

export interface ViewerValue {
  pageId: string;
  preview: boolean;
  design: Design;
  settings: Settings;
  guestbook: GuestbookEntry[];
  track: (blockId: string, item?: string) => void;
}

export const ViewerContext = createContext<ViewerValue | null>(null);

export function useViewer(): ViewerValue {
  const value = useContext(ViewerContext);
  if (!value) throw new Error('ViewerContext 가 없습니다');
  return value;
}
