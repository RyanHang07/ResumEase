'use client';

import { useCallback, useEffect, useRef } from 'react';
import type { Resume } from '@/types/resume';

/**
 * ResumEase keeps the resume only in memory (no localStorage, by design), so an edit
 * is lost on refresh, close, or when a one-click link replaces it.
 * Tracks whether the resume changed since the last load (`loadEpoch` bump) or
 * the last `markKept()` (an export), and warns before the tab closes.
 */
export const useEditedSinceLoad = (resume: Resume, loadEpoch: number) => {
  const state = useRef({ epoch: Number.NaN, baseline: '', edited: false });

  useEffect(() => {
    const json = JSON.stringify(resume);
    const current = state.current;
    if (current.epoch !== loadEpoch) {
      current.epoch = loadEpoch;
      current.baseline = json;
      current.edited = false;
      return;
    }
    current.edited = json !== current.baseline;
  }, [resume, loadEpoch]);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!state.current.edited) return;
      event.preventDefault();
      // Older browsers need returnValue set to show the prompt
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);

  const isEdited = useCallback(() => state.current.edited, []);
  const markKept = useCallback(() => {
    state.current.baseline = JSON.stringify(resume);
    state.current.edited = false;
  }, [resume]);

  return { isEdited, markKept };
};
