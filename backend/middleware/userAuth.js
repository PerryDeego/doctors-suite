import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';

const userAuth = async (req, res, next) => {
  try {
    const { authorization } = req.headers;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Please login to continue.' });
    }

    const accessToken = authorization.split(' ')[1];
    const decodedToken = jwt.verify(accessToken, process.env.JWT_SECRET_KEY);

    if (!decodedToken?.id) {
      return res.status(401).json({ success: false, message: 'Invalid session. Please login again.' });
    }

    const user = await userModel.findById(decodedToken.id).select('isActive');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Account not found. Please login again.' });
    }
    if (user.isActive === false) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Please contact support.' });
    }

    req.user = { id: decodedToken.id };
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Session expired. Please login again.' });
    }
    return res.status(500).json({ success: false, message: 'Authentication error.' });
  }
};

export default userAuth;
