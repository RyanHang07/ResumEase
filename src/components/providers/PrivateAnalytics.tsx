'use client';

import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next';

/**
 * One-click links carry the whole resume (name, email, phone) in the URL fragment,
 * and ?download=pdf rides in the query. Analytics only ever sees origin + path.
 */
export const stripUrlPayload = (event: BeforeSendEvent): BeforeSendEvent => {
  try {
    const url = new URL(event.url);
    return { ...event, url: `${url.origin}${url.pathname}` };
  } catch {
    return event;
  }
};

export const PrivateAnalytics = () => <Analytics beforeSend={stripUrlPayload} />;
