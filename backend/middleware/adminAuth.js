import jwt from 'jsonwebtoken';

const getAllowedAdminEmails = () => {
  const emails = new Set();
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const hrEmail = process.env.HR_EMAIL?.toLowerCase().trim();
  if (adminEmail) emails.add(adminEmail);
  if (hrEmail) emails.add(hrEmail);
  const raw = process.env.ADMIN_USERS;
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const u of parsed) {
          if (u?.email) emails.add(String(u.email).toLowerCase().trim());
        }
      }
    } catch (_) { /* ignore */ }
  }
  return emails;
};

const adminAuth = async (req, res, next) => {
  try {
    const { authorization } = req.headers;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Admin authentication required.' });
    }

    const accessToken = authorization.split(' ')[1];
    const decodedToken = jwt.verify(accessToken, process.env.JWT_SECRET_KEY);

    const allowed = getAllowedAdminEmails();
    const email = decodedToken?.email?.toLowerCase().trim();
    const isAllowed = decodedToken?.role === 'admin' && email && (allowed.size === 0 ? false : allowed.has(email));

    if (!isAllowed) {
      return res.status(403).json({ success: false, message: 'Not authorized as admin.' });
    }

    req.admin = decodedToken;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Session expired. Please login again.' });
    }
    return res.status(500).json({ success: false, message: 'Authentication error.' });
  }
};

export default adminAuth;
