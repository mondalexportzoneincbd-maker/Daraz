import cron from 'node-cron';
import userModel from '../models/userModel.js';
import couponModel from '../models/couponModel.js';
import transporter from '../config/nodemailer.js';
import emailWrapper from '../config/emailLayout.js';

const scheduleBirthdayCoupons = () => {
  cron.schedule('0 0 * * *', async () => {
    try {
      const today = new Date();
      const day = today.getDate();
      const month = today.getMonth() + 1;

      const users = await userModel.find({
        dateOfBirth: { $ne: null },
        $expr: {
          $and: [
            { $eq: [{ $dayOfMonth: '$dateOfBirth' }, day] },
            { $eq: [{ $month: '$dateOfBirth' }, month] }
          ]
        }
      });

      for (const user of users) {
        const coupon = new couponModel({
          code: `bday${Date.now()}`,
          discount: 10,
          discountType: 'percentage',
          oncePerUser: true
        });
        await coupon.save();

        await transporter.sendEmail({
          from: process.env.SENDER_EMAIL,
          to: user.email,
          subject: 'Happy Birthday!',
          html: emailWrapper(
            'Happy Birthday!',
            `<p>Dear ${user.name},</p><p>Enjoy a 10% discount on us with coupon code <strong>${coupon.code.toUpperCase()}</strong>.</p>`
          )
        });
      }
    } catch (err) {
      console.error('Birthday coupon error:', err);
    }
  });
};

export default scheduleBirthdayCoupons;