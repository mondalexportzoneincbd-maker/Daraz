import { useContext, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';

const SocialAuthCallback = ({ provider }) => {
    const location = useLocation();
    const { backendUrl } = useContext(ShopContext);

    useEffect(() => {
        const normalizedProvider = String(provider || '').toLowerCase();

        if (!['google', 'facebook'].includes(normalizedProvider)) return;

        const callbackUrl = `${backendUrl}/api/user/auth/${normalizedProvider}/callback${location.search || ''}`;
        window.location.replace(callbackUrl);
    }, [backendUrl, location.search, provider]);

    return (
        <div className="flex items-center justify-center min-h-screen text-gray-700 bg-white">
            <p className="text-sm">Completing {provider} sign-in...</p>
        </div>
    );
};

export default SocialAuthCallback;