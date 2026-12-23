'use client';

import { useState, useEffect, useCallback } from 'react';
import { Save, Trash2, Download, Loader2, Pin, PinOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SavedResume, Resume } from '@/types/resume';
import { useResumeStore } from '@/store/resumeStore';
import { getTemplateName } from '@/components/layout/TemplatesPanel';
import { resumeBaseName } from '@/lib/resumeFilename';
import {
  MAX_SAVED_RESUMES,
  SAVED_RESUME_EXPIRY_DAYS,
  savedResumeId,
} from '@/lib/savedResumes';

interface SavedResumesPanelProps {
  onLoadResume: (resume: Resume, templateId: string) => void;
  /** Called after a successful cloud save, so the tab stops warning about unsaved edits. */
  onSaved?: () => void;
}

export const SavedResumesPanel = ({ onLoadResume, onSaved }: SavedResumesPanelProps) => {
  const { resume, currentTemplate, updateName } = useResumeStore();
  const [savedResumes, setSavedResumes] = useState<SavedResume[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [deleteResumeId, setDeleteResumeId] = useState<string | null>(null);
  const [baseId, setBaseId] = useState<string | null>(null);

  const fetchResumes = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/resumes');
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await response.json();
          setSavedResumes(data.resumes || []);
          setBaseId(typeof data.baseId === 'string' ? data.baseId : null);
        } else {
          // Clerk not configured - API returned HTML (redirect page)
          console.warn('Clerk not configured. Skipping resume fetch.');
          setSavedResumes([]);
        }
      } else {
        // Handle non-OK responses gracefully
        setSavedResumes([]);
      }
    } catch (error) {
      // Handle JSON parsing errors (e.g., when Clerk redirects to HTML page)
      if (error instanceof SyntaxError) {
        console.warn('Clerk not configured. Skipping resume fetch.');
        setSavedResumes([]);
      } else {
        console.error('Error fetching resumes:', error);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const handleSaveDialogOpenChange = (open: boolean) => {
    if (open) setSaveName(resume.name?.trim() || resumeBaseName(resume));
    setIsSaveDialogOpen(open);
  };

  const overwriteTarget = savedResumes.find(
    (saved) => saved.id === savedResumeId(saveName)
  );

  const handleSaveResume = useCallback(async () => {
    if (!saveName.trim()) {
      alert('Please enter a name for your resume');
      return;
    }

    const name = saveName.trim();
    try {
      setIsSaving(true);
      // Keep the save name and the export file name in sync
      if (name !== resume.name) updateName(name);
      const response = await fetch('/api/resumes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          templateId: currentTemplate,
          data: { ...resume, name },
        }),
      });

      if (response.ok) {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          setSaveName('');
          setIsSaveDialogOpen(false);
          onSaved?.();
          await fetchResumes();
        } else {
          alert('Clerk authentication not configured. Please configure Clerk to save resumes.');
        }
      } else {
        try {
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const error = await response.json();
            alert(error.error || 'Failed to save resume');
          } else {
            alert('Clerk authentication not configured. Please configure Clerk to save resumes.');
          }
        } catch (err) {
          alert('Failed to save resume. Please check your Clerk configuration.');
        }
      }
    } catch (error) {
      console.error('Error saving resume:', error);
      alert('Failed to save resume');
    } finally {
      setIsSaving(false);
    }
  }, [saveName, currentTemplate, resume, fetchResumes, updateName, onSaved]);

  const handleLoadResume = useCallback(
    (savedResume: SavedResume) => {
      onLoadResume(savedResume.data, savedResume.templateId);
    },
    [onLoadResume]
  );

  const handleToggleBase = useCallback(async (resumeId: string) => {
    const nextBaseId = baseId === resumeId ? null : resumeId;
    const response = await fetch('/api/resumes', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ baseId: nextBaseId }),
    }).catch(() => null);
    if (!response?.ok) {
      alert('Could not update the base resume.');
      return;
    }
    setBaseId(nextBaseId);
  }, [baseId]);

  const handleDeleteResume = useCallback(
    async (resumeId: string) => {
      try {
        const response = await fetch(`/api/resumes?id=${resumeId}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            setDeleteResumeId(null);
            await fetchResumes();
          } else {
            alert('Clerk authentication not configured. Please configure Clerk to delete resumes.');
          }
        } else {
          try {
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
              const error = await response.json();
              alert(error.error || 'Failed to delete resume');
            } else {
              alert('Clerk authentication not configured. Please configure Clerk to delete resumes.');
            }
          } catch (err) {
            alert('Failed to delete resume. Please check your Clerk configuration.');
          }
        }
      } catch (error) {
        console.error('Error deleting resume:', error);
        alert('Failed to delete resume');
      }
    },
    [fetchResumes]
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="p-4 border-b bg-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Saved Resumes</h2>
          <span className="text-sm text-muted-foreground">
            {savedResumes.length}/{MAX_SAVED_RESUMES} saved
          </span>
        </div>

        <p className="mb-3 text-xs text-muted-foreground">
          Saving with an existing name overwrites it. Saves untouched for{' '}
          {SAVED_RESUME_EXPIRY_DAYS} days are removed, except the pinned base.
        </p>

        <Dialog open={isSaveDialogOpen} onOpenChange={handleSaveDialogOpenChange}>
          <DialogTrigger asChild>
            <Button
              variant="default"
              size="sm"
              className="w-full"
              aria-label="Save current resume"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Current Resume
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save Resume</DialogTitle>
              <DialogDescription>
                Prefilled from the file name. Reusing a name overwrites that save.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="resume-name">Resume Name</Label>
                <Input
                  id="resume-name"
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  placeholder="e.g., Software Engineer Resume"
                  aria-label="Resume name"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSaveResume();
                    }
                  }}
                />
                {overwriteTarget && (
                  <p className="text-xs text-amber-700 dark:text-amber-400" role="status">
                    {`Will overwrite "${overwriteTarget.name}".`}
                  </p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsSaveDialogOpen(false)}
                type="button"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveResume}
                disabled={isSaving || !saveName.trim()}
                type="button"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : savedResumes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Save className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No saved resumes yet. Save your current resume to get started.
            </p>
          </div>
        ) : (
          savedResumes.map((savedResume) => (
            <Card key={savedResume.id}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  {savedResume.name}
                  {baseId === savedResume.id && (
                    <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-primary">
                      Base
                    </span>
                  )}
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Saved {formatDate(savedResume.savedAt)} • Template:{' '}
                  {getTemplateName(savedResume.templateId)}
                </p>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex gap-2">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handleLoadResume(savedResume)}
                    className="flex-1"
                    aria-label={`Load ${savedResume.name}`}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Load
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleBase(savedResume.id)}
                    aria-label={
                      baseId === savedResume.id
                        ? `Unpin ${savedResume.name} as base`
                        : `Set ${savedResume.name} as base`
                    }
                    title={
                      baseId === savedResume.id
                        ? 'Unpin base'
                        : 'Set as base: never expires, used by the Claude tab and tailor guard'
                    }
                  >
                    {baseId === savedResume.id ? (
                      <PinOff className="h-4 w-4" />
                    ) : (
                      <Pin className="h-4 w-4" />
                    )}
                  </Button>
                  <Dialog
                    open={deleteResumeId === savedResume.id}
                    onOpenChange={(open) => setDeleteResumeId(open ? savedResume.id : null)}
                  >
                    <DialogTrigger asChild>
                      <Button
                        variant="destructive"
                        size="sm"
                        aria-label={`Delete ${savedResume.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Delete Resume?</DialogTitle>
                        <DialogDescription>
                          {`Are you sure you want to delete "${savedResume.name}"? This action cannot be undone.`}
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setDeleteResumeId(null)}
                          type="button"
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => handleDeleteResume(savedResume.id)}
                          type="button"
                        >
                          Delete
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
