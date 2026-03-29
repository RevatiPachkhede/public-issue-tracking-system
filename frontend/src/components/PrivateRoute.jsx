import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function PrivateRoute({ children }) {
  const { user } = useAuth();
  
  if (!user) {
    toast.error('Secure route. Authentication required.');
    return <Navigate to="/login" replace />;
  }

  return children;
}
