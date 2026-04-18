import { NextResponse } from 'next/server';
import { prisma } from '@/server/db/prisma';
import fs from 'fs';
import path from 'path';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = `${slug}-${Date.now()}${path.extname(file.name)}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'logos');

    // Ensure directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, fileName);
    fs.writeFileSync(filePath, buffer);

    const logoUrl = `/uploads/logos/${fileName}`;

    const updatedStore = await prisma.store.update({
      where: { slug: slug },
      data: { logo_url: logoUrl },
    });

    return NextResponse.json(updatedStore);
  } catch (error: any) {
    console.error('Logo upload error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
