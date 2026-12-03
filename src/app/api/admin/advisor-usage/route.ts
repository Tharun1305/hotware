import { NextRequest, NextResponse } from 'next/server';
import { apiManager } from '@/lib/geminiApiManager';

export const runtime = 'nodejs';

function verifyAdminAuth(req: NextRequest): boolean {
  const token = req.headers.get('x-admin-token') || 
                req.headers.get('authorization')?.replace('Bearer ', '');
  if (token === 'hw-admin-2026') return true;
  if (process.env.NODE_ENV !== 'production' && !token) {
    const host = req.headers.get('host') || '';
    if (host.includes('localhost') || host.includes('127.0.0.1')) {
      return true;
    }
  }
  return false;
}

export async function GET(req: NextRequest) {
  try {
    const report = apiManager.getUsageReport();
    return NextResponse.json(report, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to retrieve usage report', details: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json({ error: 'Unauthorized: Valid admin operator token required.' }, { status: 401 });
    }

    const body = await req.json();
    const { action } = body;

    if (action === 'clear_cache') {
      apiManager.clearCache();
      return NextResponse.json({ success: true, message: 'Response cache flushed successfully.' });
    }

    if (action === 'reset_stats') {
      apiManager.resetStats();
      return NextResponse.json({ success: true, message: 'Analytics and audit logs reset successfully.' });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to execute admin action', details: err.message }, { status: 500 });
  }
}
