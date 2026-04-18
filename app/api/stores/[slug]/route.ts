import { NextResponse } from 'next/server';
import { prisma } from '@/server/db/prisma';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { name, address, phone, description } = await req.json();
    const { slug } = await params;

    console.log(`[API] Updating store ${slug}:`, { name, address, phone, description });

    const updatedStore = await prisma.store.update({
      where: { slug: slug },
      data: {
        name,
        address,
        phone,
        description,
      },
    });

    return NextResponse.json(updatedStore);
  } catch (error: any) {
    console.error('[API] Update store error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    
    // Check if slug is numeric (ID)
    const isId = /^\d+$/.test(slug);
    
    const store = await prisma.store.findUnique({
      where: isId ? { id: parseInt(slug) } : { slug: slug },
    });

    if (!store) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 });
    }

    return NextResponse.json(store);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
