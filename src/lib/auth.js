import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_paula_2026';

export function verifyAuth(request) {
  try {
    const cookieHeader = request.cookies.get('admin_session');
    if (!cookieHeader || !cookieHeader.value) {
      return null;
    }
    const decoded = jwt.verify(cookieHeader.value, JWT_SECRET);
    return decoded;
  } catch (error) {
    return null;
  }
}
