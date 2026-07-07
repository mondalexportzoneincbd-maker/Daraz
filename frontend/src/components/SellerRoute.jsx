import { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";
import Loading from "./Loading";
import { SellerContext } from "../context/SellerContext";
import { ShopContext } from "../context/ShopContext";

const SELLER_ACCESS_STATUSES = ["approved", "active"];

const SellerRouteContent = ({ element }) => {
    const location = useLocation();
    const { userLoading } = useContext(ShopContext);
    const {
        sellerStatus,
        sellerStatusLoaded,
        loading: sellerLoading,
    } = useContext(SellerContext) || {};

    if (userLoading || !sellerStatusLoaded || sellerLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-white">
                <div className="flex flex-col items-center gap-3">
                    <Loading fullScreen={false} />
                    <span className="text-sm font-light text-gray-600">Checking seller access</span>
                </div>
            </div>
        );
    }

    if (!SELLER_ACCESS_STATUSES.includes(sellerStatus)) {
        return (
            <Navigate
                to="/"
                replace
                state={{
                    from: location,
                    sellerAccessDenied: true,
                }}
            />
        );
    }

    return element;
};

const SellerRoute = ({ element }) => (
    <PrivateRoute element={<SellerRouteContent element={element} />} />
);

export default SellerRoute;