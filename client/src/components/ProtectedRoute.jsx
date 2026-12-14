import { Navigate, useLocation } from 'react-router-dom';

export default function ProtectedRoute({ user, children }) {
  const { pathname } = useLocation();
  if (user.isPremium !== true) {
    return <Navigate to="/upgrade" replace state={{ from: pathname }} />;
  }
  return children;
}
