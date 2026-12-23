'use client';

import { useCallback, useEffect, useRef } from 'react';
import type { Resume } from '@/types/resume';

/**
 * ResumEase keeps the resume only in memory (no localStorage, by design), so an edit
 * is lost on refresh, close, or when a one-click link replaces it.
 *
 * Tracks whether the resume changed since the last whole-resume load (`loadEpoch`
 * bump) or the last time the user kept it (PDF/JSON/DOCX/LaTeX download, cloud save),
 * and asks before the tab closes only in that case. A link opened in a fresh tab,
 * or a resume that was downloaded after editing, never prompts.
 */
export const useEditedSinceLoad = (resume: Resume, loadEpoch: number) => {
  const state = useRef({
    epoch: Number.NaN,
    baseline: '',
    latest: '',
    edited: false,
    // A save can still change the resume (the cloud save writes its name), so the
    // next change after a keep becomes the new baseline instead of an edit
    pendingKeep: false,
  });

  useEffect(() => {
    const json = JSON.stringify(resume);
    const current = state.current;
    current.latest = json;
    if (current.epoch !== loadEpoch || current.pendingKeep) {
      current.epoch = loadEpoch;
      current.baseline = json;
      current.edited = false;
      current.pendingKeep = false;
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
    const current = state.current;
    current.baseline = current.latest;
    current.edited = false;
    current.pendingKeep = true;
  }, []);

  return { isEdited, markKept };
};
