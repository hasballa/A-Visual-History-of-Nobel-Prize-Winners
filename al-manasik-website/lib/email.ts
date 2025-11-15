import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export interface BookingEmailData {
  fullName: string;
  email: string;
  phone: string;
  packageTitle: string;
  travelDate: string;
  numberOfTravelers: number;
  totalPrice: number;
}

export async function sendBookingConfirmation(data: BookingEmailData) {
  const { fullName, email, packageTitle, travelDate, numberOfTravelers, totalPrice } = data;

  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@almanasik.com',
    to: email,
    subject: 'تأكيد طلب الحجز - شركة المناسك / Booking Confirmation - Al-Manasik',
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: 'Cairo', Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #D4AF37 0%, #F4E4B7 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #fff; padding: 30px; border: 1px solid #ddd; }
          .footer { background: #f8f8f8; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; }
          .details { background: #f9f9f9; padding: 15px; margin: 20px 0; border-right: 4px solid #D4AF37; }
          .button { display: inline-block; padding: 12px 30px; background: #006B3F; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>شركة المناسك للحج والعمرة</h1>
            <p>Al-Manasik Hajj & Umrah Company</p>
          </div>
          <div class="content">
            <h2>عزيزي/عزيزتي ${fullName}</h2>
            <p>شكراً لك على اختيار شركة المناسك. تم استلام طلب الحجز الخاص بك بنجاح.</p>
            
            <div class="details">
              <h3>تفاصيل الحجز:</h3>
              <p><strong>الباقة:</strong> ${packageTitle}</p>
              <p><strong>تاريخ السفر:</strong> ${travelDate}</p>
              <p><strong>عدد المسافرين:</strong> ${numberOfTravelers}</p>
              <p><strong>السعر الإجمالي:</strong> ${totalPrice} ريال</p>
            </div>
            
            <p>سيتواصل معك فريقنا قريباً لتأكيد الحجز وإكمال الإجراءات.</p>
            
            <hr style="margin: 30px 0;">
            
            <h2>Dear ${fullName}</h2>
            <p>Thank you for choosing Al-Manasik. Your booking request has been received successfully.</p>
            
            <div class="details">
              <h3>Booking Details:</h3>
              <p><strong>Package:</strong> ${packageTitle}</p>
              <p><strong>Travel Date:</strong> ${travelDate}</p>
              <p><strong>Number of Travelers:</strong> ${numberOfTravelers}</p>
              <p><strong>Total Price:</strong> ${totalPrice} SAR</p>
            </div>
            
            <p>Our team will contact you soon to confirm your booking and complete the procedures.</p>
          </div>
          <div class="footer">
            <p>للاستفسارات: ${process.env.EMAIL_FROM}</p>
            <p>واتساب: ${process.env.WHATSAPP_NUMBER}</p>
            <p>© 2024 شركة المناسك للحج والعمرة. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('✅ Booking confirmation email sent to:', email);
    return { success: true };
  } catch (error) {
    console.error('❌ Error sending email:', error);
    return { success: false, error };
  }
}

export async function sendAdminNotification(data: BookingEmailData) {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@almanasik.com';

  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@almanasik.com',
    to: adminEmail,
    subject: `طلب حجز جديد من ${data.fullName}`,
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: 'Cairo', Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #006B3F; color: white; padding: 20px; text-align: center; }
          .content { background: #fff; padding: 20px; border: 1px solid #ddd; }
          .details { background: #f9f9f9; padding: 15px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>طلب حجز جديد</h2>
          </div>
          <div class="content">
            <div class="details">
              <p><strong>الاسم:</strong> ${data.fullName}</p>
              <p><strong>البريد الإلكتروني:</strong> ${data.email}</p>
              <p><strong>الهاتف:</strong> ${data.phone}</p>
              <p><strong>الباقة:</strong> ${data.packageTitle}</p>
              <p><strong>تاريخ السفر:</strong> ${data.travelDate}</p>
              <p><strong>عدد المسافرين:</strong> ${data.numberOfTravelers}</p>
              <p><strong>السعر الإجمالي:</strong> ${data.totalPrice} ريال</p>
            </div>
            <p>يرجى متابعة الطلب من لوحة التحكم.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('✅ Admin notification email sent');
    return { success: true };
  } catch (error) {
    console.error('❌ Error sending admin notification:', error);
    return { success: false, error };
  }
}

export async function sendContactEmail(data: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}) {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@almanasik.com';

  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@almanasik.com',
    to: adminEmail,
    replyTo: data.email,
    subject: `رسالة جديدة من ${data.name}: ${data.subject}`,
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: 'Cairo', Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #006B3F; color: white; padding: 20px; text-align: center; }
          .content { background: #fff; padding: 20px; border: 1px solid #ddd; }
          .details { background: #f9f9f9; padding: 15px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>رسالة جديدة من نموذج الاتصال</h2>
          </div>
          <div class="content">
            <div class="details">
              <p><strong>الاسم:</strong> ${data.name}</p>
              <p><strong>البريد الإلكتروني:</strong> ${data.email}</p>
              <p><strong>الهاتف:</strong> ${data.phone}</p>
              <p><strong>الموضوع:</strong> ${data.subject}</p>
            </div>
            <div class="details">
              <p><strong>الرسالة:</strong></p>
              <p>${data.message}</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('✅ Contact email sent');
    return { success: true };
  } catch (error) {
    console.error('❌ Error sending contact email:', error);
    return { success: false, error };
  }
}
