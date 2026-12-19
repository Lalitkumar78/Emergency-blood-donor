const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit
};

const OTP_EXPIRY_MINUTES = 10;

const getOTPExpiry = () => new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

const isOTPValid = (storedOtp, storedExpiry, incomingOtp) => {
  if (!storedOtp || !storedExpiry) return false;
  if (new Date() > new Date(storedExpiry)) return false;
  return storedOtp === incomingOtp;
};

module.exports = { generateOTP, getOTPExpiry, isOTPValid };
