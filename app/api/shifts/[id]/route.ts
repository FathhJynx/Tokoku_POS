import { NextResponse } from 'next/server';
import { ShiftService } from '@/server/services/shift.service';

export async function GET(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const shift = await ShiftService.getById(parseInt(params.id));
    if (!shift) return NextResponse.json({ error: 'Shift not found' }, { status: 404 });
    return NextResponse.json(shift);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch shift' }, { status: 500 });
  }
}

export async function PUT(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const data = await req.json();
    const shift = await ShiftService.closeShift(parseInt(params.id), data);
    return NextResponse.json(shift);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to close shift' }, { status: 500 });
  }
}
