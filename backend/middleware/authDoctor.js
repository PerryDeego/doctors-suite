import jwt from 'jsonwebtoken';

const authDoctor = async (req, res, next) => {
  try {
    const { authorization } = req.headers;
    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Doctor authentication required.' });
    }
    const token = authorization.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    if (!decoded?.id || decoded.role !== 'doctor') {
      return res.status(403).json({ success: false, message: 'Not authorized as doctor.' });
    }
    req.doctor = { id: decoded.id };
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Session expired. Please login again.' });
    }
    return res.status(500).json({ success: false, message: 'Authentication error.' });
  }
};

export default authDoctor;
