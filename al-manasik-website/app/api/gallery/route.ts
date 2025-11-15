import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Gallery from '@/models/Gallery';

// GET all gallery images
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category');

    const query: any = { isActive: true };
    if (category && category !== 'all') {
      query.category = category;
    }

    const images = await Gallery.find(query).sort({ order: 1, createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: images,
      count: images.length,
    });
  } catch (error: any) {
    console.error('Error fetching gallery images:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// POST create new gallery image (admin only)
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const newImage = await Gallery.create(body);

    return NextResponse.json(
      {
        success: true,
        data: newImage,
        message: 'Image added successfully',
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error adding gallery image:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
