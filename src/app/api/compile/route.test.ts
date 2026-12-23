import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createSampleResume } from '@/lib/sampleData';

vi.mock('@clerk/nextjs/server', () => ({ auth: async () => ({ userId: null }) }));

const { POST } = await import('@/app/api/compile/route');

const fakePdf = (pages: number | null) =>
  new TextEncoder().encode(
    `%PDF-1.5\n1 0 obj\n<< /Producer (pdfTeX)${pages === null ? '' : ` /ResumEasePages (${pages})`} >>\nendobj\n%%EOF`
  );

const compile = (resume: unknown, templateId = 'dense') =>
  POST(
    new NextRequest('http://localhost/api/compile', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-vercel-forwarded-for': `ip-${Math.random()}` },
      body: JSON.stringify({ resume, templateId }),
    })
  );

afterEach(() => vi.unstubAllGlobals());

describe('POST /api/compile', () => {
  it('names the file from the resume and reports the page count', async () => {
    const latexApi = vi.fn(async () => new Response(fakePdf(1), { status: 200 }));
    vi.stubGlobal('fetch', latexApi);

    const response = await compile({ ...createSampleResume(), name: 'Ryan-Hang_Acme_SWE' });

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('application/pdf');
    expect(response.headers.get('content-disposition')).toBe('inline; filename="Ryan-Hang-Acme-SWE.pdf"');
    expect(response.headers.get('x-resume-pages')).toBe('1');
    // The generated LaTeX carries the page-count stamp
    const sent = JSON.parse((latexApi.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(sent.resources[0].content).toContain('/ResumEasePages');
  });

  it('omits the page header when the PDF has no stamp', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(fakePdf(null), { status: 200 })));
    const response = await compile(createSampleResume(), 'compact');
    expect(response.status).toBe(200);
    expect(response.headers.has('x-resume-pages')).toBe(false);
  });
});

describe('POST /api/compile template ids and errors', () => {
  it('reads templateId case-insensitively instead of falling back to classic', async () => {
    const latexApi = vi.fn(async () => new Response(fakePdf(1), { status: 200 }));
    vi.stubGlobal('fetch', latexApi);
    await compile(createSampleResume(), ' Compact ');
    const sent = JSON.parse((latexApi.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    const compactLatex = (await import('@/lib/latex-generator')).generateLatex(createSampleResume(), 'compact');
    expect(sent.resources[0].content).toBe(compactLatex);
  });

  it('does not echo the upstream error text to the client', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('secret upstream detail', { status: 502 })));
    const response = await compile(createSampleResume(), 'compact');
    expect(response.status).toBe(500);
    const body = await response.json();
    expect(body).not.toHaveProperty('details');
    expect(JSON.stringify(body)).not.toContain('502');
  });
});
