import { NextResponse } from 'next/server';
import { ShiftService } from '@/server/services/shift.service';

export async function GET() {
  try {
    const shifts = await ShiftService.getAll();
    return NextResponse.json(shifts);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch shifts' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const shift = await ShiftService.openShift(data);
    return NextResponse.json(shift, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to open shift' }, { status: 500 });
  }
}
