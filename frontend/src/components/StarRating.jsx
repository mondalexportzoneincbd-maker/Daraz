import React, { useState, useContext, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { ShopContext } from "../context/ShopContext";

const StarRating = ({ productId, userRatingProp = 0, fetchProduct }) => {
    const [hover, setHover] = useState(0);
    const [rating, setRating] = useState(userRatingProp);
    const { backendUrl, token } = useContext(ShopContext);

    useEffect(() => {
        setRating(userRatingProp);
    }, [userRatingProp]);

    const handleStarClick = async (selectedRating) => {
        if (!productId) {
            toast.error("Product ID missing. Cannot submit rating.");
            return;
        }

        try {
            const res = await axios.post(
                `${backendUrl}/api/user/rate`,
                { productId, rating: selectedRating },
                {
                    withCredentials: true,
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                }
                
            
            );

            setRating(selectedRating);
            setHover(0);
            toast.success(res.data.message || "Thanks for your rating!");
            fetchProduct && fetchProduct();
        } catch (err) {
            const msg = err?.response?.data?.message || "Error submitting rating.";
            toast.error(msg);
        }
    };

    return (
        <div className="my-4 text-center w-fit">
            <p className="mb-1 text-sm text-gray-600">
                {rating > 0 ? "Your Rating:" : "Rate this product:"}
            </p>

            <div className="flex justify-center gap-1 text-2xl select-none">
                {[...Array(5)].map((_, i) => {
                    const index = i + 1;
                    const filled = hover ? index <= hover : index <= rating;

                    return (
                        <span
                            key={index}
                            onClick={() => handleStarClick(index)}
                            onMouseEnter={() => setHover(index)}
                            onMouseLeave={() => setHover(0)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                    handleStarClick(index);
                                }
                            }}
                            role="button"
                            aria-label={`Rate ${index} star`}
                            tabIndex={0}
                            className={`transition-all duration-200 ${filled ? "text-yellow-400" : "text-gray-300"
                                }`}
                            style={{ cursor: "pointer" }}
                            title={`${index} Star${index > 1 ? "s" : ""}`}
                        >
                            ★
                        </span>
                    );
                })}
            </div>
        </div>
    );
};

export default StarRating;
