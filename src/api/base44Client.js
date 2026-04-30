import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

// בסביבת production מפנים ישירות לשרת base44; בפיתוח משתמשים ב-proxy של Vite
const serverUrl = import.meta.env.PROD ? (appBaseUrl || '') : '';

export const base44 = createClient({
  appId,
  token,
  functionsVersion,
  serverUrl,
  requiresAuth: false,
  appBaseUrl
});
