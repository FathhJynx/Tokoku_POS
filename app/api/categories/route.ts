import { NextResponse } from 'next/server';
import { CategoryService } from '@/server/services/category.service';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const storeIdStr = searchParams.get('storeId');
    const storeId = storeIdStr ? parseInt(storeIdStr) : undefined;
    
    const categories = await CategoryService.getAll(storeId);
    return NextResponse.json(categories);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name, storeId } = await req.json();
    
    // Konversi ke angka dan pastikan valid
    const sId = typeof storeId === 'string' ? parseInt(storeId) : storeId;
    
    if (!name) {
      return NextResponse.json({ error: 'Nama kategori wajib diisi' }, { status: 400 });
    }
    
    if (!sId || isNaN(sId)) {
      return NextResponse.json({ error: 'Sesi toko tidak valid. Silakan logout dan login kembali.' }, { status: 400 });
    }
    
    const category = await CategoryService.create(name, sId);
    return NextResponse.json(category, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create category' }, { status: 500 });
  }
}

