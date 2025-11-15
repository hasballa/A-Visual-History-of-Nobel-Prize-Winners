import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Booking from '@/models/Booking';
import Package from '@/models/Package';
import { sendBookingConfirmation, sendAdminNotification } from '@/lib/email';

// GET all bookings (admin only)
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');

    const query: any = {};
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('packageId')
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: bookings,
      count: bookings.length,
    });
  } catch (error: any) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// POST create new booking
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { packageId, numberOfTravelers, ...otherData } = body;

    // Get package details
    const packageData = await Package.findById(packageId);

    if (!packageData) {
      return NextResponse.json(
        { success: false, error: 'Package not found' },
        { status: 404 }
      );
    }

    // Check availability
    if (packageData.currentBookings + numberOfTravelers > packageData.maxCapacity) {
      return NextResponse.json(
        { success: false, error: 'Package is fully booked' },
        { status: 400 }
      );
    }

    // Calculate total price
    const totalPrice = packageData.price * numberOfTravelers;

    // Create booking
    const newBooking = await Booking.create({
      ...otherData,
      packageId,
      packageTitle: packageData.title.ar,
      numberOfTravelers,
      totalPrice,
    });

    // Update package booking count
    packageData.currentBookings += numberOfTravelers;
    await packageData.save();

    // Send confirmation emails
    try {
      await sendBookingConfirmation({
        fullName: newBooking.fullName,
        email: newBooking.email,
        phone: newBooking.phone,
        packageTitle: newBooking.packageTitle,
        travelDate: newBooking.travelDate.toLocaleDateString('ar-SA'),
        numberOfTravelers: newBooking.numberOfTravelers,
        totalPrice: newBooking.totalPrice,
      });

      await sendAdminNotification({
        fullName: newBooking.fullName,
        email: newBooking.email,
        phone: newBooking.phone,
        packageTitle: newBooking.packageTitle,
        travelDate: newBooking.travelDate.toLocaleDateString('ar-SA'),
        numberOfTravelers: newBooking.numberOfTravelers,
        totalPrice: newBooking.totalPrice,
      });
    } catch (emailError) {
      console.error('Error sending emails:', emailError);
      // Continue even if email fails
    }

    return NextResponse.json(
      {
        success: true,
        data: newBooking,
        message: 'Booking created successfully',
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating booking:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
