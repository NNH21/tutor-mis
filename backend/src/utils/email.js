const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  if (process.env.NODE_ENV === 'production') {
    // Production email configuration
    return nodemailer.createTransporter({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  } else {
    // Development - use fake SMTP
    return nodemailer.createTransporter({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: 'ethereal.user@ethereal.email',
        pass: 'ethereal.pass'
      }
    });
  }
};

// Email templates
const emailTemplates = {
  emailVerification: (data) => ({
    subject: 'Verify Your Email - TutorMis',
    html: `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2563eb;">TutorMis</h1>
          <p style="color: #666;">Trung tâm kết nối gia sư</p>
        </div>
        
        <h2 style="color: #333;">Xin chào ${data.name}!</h2>
        
        <p style="color: #666; line-height: 1.6;">
          Cảm ơn bạn đã đăng ký tài khoản tại TutorMis. Để hoàn tất quá trình đăng ký, 
          vui lòng click vào nút bên dưới để xác thực email của bạn.
        </p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.verificationUrl}" 
             style="background-color: #2563eb; color: white; padding: 12px 30px; 
                    text-decoration: none; border-radius: 5px; display: inline-block;">
            Xác thực Email
          </a>
        </div>
        
        <p style="color: #666; font-size: 14px;">
          Nếu bạn không thể click vào nút trên, hãy copy và paste link sau vào trình duyệt:
          <br>
          <a href="${data.verificationUrl}" style="color: #2563eb;">${data.verificationUrl}</a>
        </p>
        
        <p style="color: #666; font-size: 14px;">
          Link này sẽ hết hạn sau 24 giờ.
        </p>
        
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        
        <p style="color: #999; font-size: 12px; text-align: center;">
          Nếu bạn không đăng ký tài khoản này, vui lòng bỏ qua email này.
          <br>
          © 2025 TutorMis. All rights reserved.
        </p>
      </div>
    `
  }),

  passwordReset: (data) => ({
    subject: 'Password Reset Request - TutorMis',
    html: `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2563eb;">TutorMis</h1>
          <p style="color: #666;">Trung tâm kết nối gia sư</p>
        </div>
        
        <h2 style="color: #333;">Xin chào ${data.name}!</h2>
        
        <p style="color: #666; line-height: 1.6;">
          Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. 
          Click vào nút bên dưới để đặt lại mật khẩu.
        </p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.resetUrl}" 
             style="background-color: #dc2626; color: white; padding: 12px 30px; 
                    text-decoration: none; border-radius: 5px; display: inline-block;">
            Đặt lại mật khẩu
          </a>
        </div>
        
        <p style="color: #666; font-size: 14px;">
          Nếu bạn không thể click vào nút trên, hãy copy và paste link sau vào trình duyệt:
          <br>
          <a href="${data.resetUrl}" style="color: #dc2626;">${data.resetUrl}</a>
        </p>
        
        <p style="color: #666; font-size: 14px;">
          Link này sẽ hết hạn sau 10 phút vì lý do bảo mật.
        </p>
        
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        
        <p style="color: #999; font-size: 12px; text-align: center;">
          Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.
          <br>
          © 2025 TutorMis. All rights reserved.
        </p>
      </div>
    `
  }),

  bookingConfirmation: (data) => ({
    subject: 'Booking Confirmation - TutorMis',
    html: `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2563eb;">TutorMis</h1>
          <p style="color: #666;">Trung tâm kết nối gia sư</p>
        </div>
        
        <h2 style="color: #333;">Xác nhận đặt lịch học</h2>
        
        <p style="color: #666;">Xin chào ${data.studentName},</p>
        
        <p style="color: #666; line-height: 1.6;">
          Lịch học của bạn đã được xác nhận thành công!
        </p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #333; margin-top: 0;">Chi tiết lịch học:</h3>
          <p><strong>Gia sư:</strong> ${data.tutorName}</p>
          <p><strong>Môn học:</strong> ${data.subject}</p>
          <p><strong>Ngày:</strong> ${data.date}</p>
          <p><strong>Thời gian:</strong> ${data.time}</p>
          <p><strong>Phương thức:</strong> ${data.method}</p>
          <p><strong>Tổng tiền:</strong> ${data.amount}</p>
        </div>
        
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        
        <p style="color: #999; font-size: 12px; text-align: center;">
          © 2025 TutorMis. All rights reserved.
        </p>
      </div>
    `
  })
};

// Send email function
const sendEmail = async (options) => {
  try {
    const transporter = createTransporter();
    
    let emailContent;
    
    if (options.template && emailTemplates[options.template]) {
      emailContent = emailTemplates[options.template](options.data);
    } else {
      emailContent = {
        subject: options.subject,
        html: options.html || options.text
      };
    }
    
    const mailOptions = {
      from: `"TutorMis" <${process.env.EMAIL_USER || 'noreply@tutormis.com'}>`,
      to: options.email,
      subject: emailContent.subject,
      html: emailContent.html
    };
    
    const info = await transporter.sendMail(mailOptions);
    
    if (process.env.NODE_ENV !== 'production') {
      console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    }
    
    return info;
  } catch (error) {
    console.error('Email sending failed:', error);
    throw error;
  }
};

module.exports = {
  sendEmail
};