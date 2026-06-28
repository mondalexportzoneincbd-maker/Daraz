import { useContext, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { detectAndHandleBan } from "../utils/banHandler";

const PrivateRoute = ({ element }) => {
  const { user, userLoading } = useContext(ShopContext);
  const navigate = useNavigate();


  useEffect(() => {
    const handleBanRedirect = async () => {
      if (!userLoading && user?.isBanned === true) {
        
        const token = localStorage.getItem('token');
        const banDetected = await detectAndHandleBan(user, token);
        
        if (banDetected) {
          navigate('/banned', { 
            replace: true,
            state: { fromPrivateRoute: true, user: user }
          });
        }
      }
    };

    handleBanRedirect();
  }, [user, userLoading, navigate]);

  if (userLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/auth/sign-in" replace />;
  }

  // If user is banned, show redirecting message
  if (user?.isBanned === true) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="w-16 h-16 mb-4 border-4 border-t-4 border-gray-200 rounded-full border-t-red-600 animate-spin"></div>
        <p className="text-gray-700">Account verification required...</p>
        <p className="mt-2 text-sm text-gray-500">Redirecting to account status page</p>
      </div>
    );
  }

  return element;
};

export default PrivateRoute;