import { NextResponse } from 'next/server';
import { AuditLogService } from '@/services/audit-log.service';

export async function GET() {
  try {
    const logs = await AuditLogService.getAll();
    return NextResponse.json(logs);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch audit logs' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const log = await AuditLogService.create(data);
    return NextResponse.json(log, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create audit log' }, { status: 500 });
  }
}
