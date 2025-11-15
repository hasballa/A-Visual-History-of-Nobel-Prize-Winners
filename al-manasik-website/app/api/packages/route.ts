import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Package from '@/models/Package';

// GET all packages with optional filters
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type'); // hajj or umrah
    const category = searchParams.get('category'); // economy, standard, vip
    const featured = searchParams.get('featured'); // true or false

    const query: any = { isActive: true };

    if (type) query.type = type;
    if (category) query.category = category;
    if (featured === 'true') query.featured = true;

    const packages = await Package.find(query).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: packages,
      count: packages.length,
    });
  } catch (error: any) {
    console.error('Error fetching packages:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// POST create new package (admin only)
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const newPackage = await Package.create(body);

    return NextResponse.json(
      {
        success: true,
        data: newPackage,
        message: 'Package created successfully',
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating package:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
