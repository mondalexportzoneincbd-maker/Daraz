import { useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ShopContext } from '../context/ShopContext';
import LazyImage from '../components/LazyImage';

const getTimeLeft = (endDate) => {
    const diff = new Date(endDate).getTime() - Date.now();
    if (!Number.isFinite(diff) || diff <= 0) return 'Expired';

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return days > 0
        ? `${days}d ${hours}h ${minutes}m`
        : `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

const FlashSale = () => {
    const { backendUrl, formatCurrency } = useContext(ShopContext);
    const [flashSales, setFlashSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tick, setTick] = useState(0);

    useEffect(() => {
        const fetchFlashSales = async () => {
            try {
                setLoading(true);
                const { data } = await axios.get(`${backendUrl}/api/product/flash-sales`);
                if (data.success && Array.isArray(data.products)) {
                    setFlashSales(data.products);
                } else {
                    setFlashSales([]);
                }
            } catch (error) {
                console.error('Failed to fetch flash sales:', error);
                toast.error('Failed to load flash sales. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchFlashSales();
    }, [backendUrl]);

    useEffect(() => {
        const interval = setInterval(() => setTick((value) => value + 1), 1000);
        return () => clearInterval(interval);
    }, []);

    const activeSales = useMemo(() => {
        const now = Date.now() + tick * 0;
        return flashSales.filter((product) => {
            if (!product.flashEnd) return true;
            return new Date(product.flashEnd).getTime() > now;
        });
    }, [flashSales, tick]);

    const getSalePrice = (product) => {
        const basePrice = Number(product?.price) || 0;
        const finalPrice = Number(product?.finalPrice);
        const discountPrice = Number(product?.discountPrice);
        const discountPercentage = Number(product?.discountPercentage);

        if (Number.isFinite(finalPrice) && finalPrice > 0 && finalPrice < basePrice) return finalPrice;
        if (Number.isFinite(discountPrice) && discountPrice > 0 && discountPrice < basePrice) return discountPrice;
        if (Number.isFinite(discountPercentage) && discountPercentage > 0 && discountPercentage < 100) {
            return Number((basePrice - (basePrice * discountPercentage) / 100).toFixed(2));
        }
        return basePrice;
    };

    if (loading) {
        return <div className="px-4 py-16 text-center text-gray-600">Loading flash sales...</div>;
    }

    return (
        <section className="w-full px-4 py-10 mx-auto max-w-7xl">
            <div className="flex flex-col gap-2 mb-8 md:flex-row md:items-end md:justify-between">
                <div>
                    <p className="text-sm font-semibold tracking-[0.3em] text-orange-500 uppercase">Limited time</p>
                    <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">Flash Sale</h1>
                    <p className="mt-2 text-gray-600">Grab these deals before the timer or limited stock runs out.</p>
                </div>
            </div>

            {activeSales.length === 0 ? (
                <div className="p-10 text-center border border-orange-200 border-dashed rounded-2xl bg-orange-50">
                    <h2 className="text-xl font-semibold text-gray-900">No active flash sales right now</h2>
                    <p className="mt-2 text-gray-600">Please check back soon for new limited-time offers.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {activeSales.map((product) => {
                        const sold = Number(product.soldFlash || 0);
                        const total = Math.max(Number(product.flashStock || 0), 1);
                        const progress = Math.min(100, Math.round((sold / total) * 100));
                        const image = Array.isArray(product.image) ? product.image[0] : Array.isArray(product.images) ? product.images[0] : product.image || product.images;
                        const salePrice = getSalePrice(product);

                        return (
                            <Link key={product._id} to={`/products/${product._id}`} className="overflow-hidden transition bg-white border shadow-sm rounded-2xl hover:-translate-y-1 hover:shadow-lg">
                                <div className="relative bg-gray-100 aspect-square">
                                    <LazyImage src={image} alt={product.name} className="object-cover w-full h-full" optimization={{ width: 700, quality: 'auto:good', format: 'auto' }} />
                                    <span className="absolute px-3 py-1 text-xs font-bold text-white bg-red-600 rounded-full top-3 left-3">FLASH</span>
                                </div>
                                <div className="p-4">
                                    <h2 className="font-semibold text-gray-900 line-clamp-2">{product.name}</h2>
                                    <div className="flex items-center gap-2 mt-3">
                                        <span className="text-lg font-bold text-red-600">{formatCurrency(salePrice)}</span>
                                        <span className="text-sm text-gray-400 line-through">{formatCurrency(product.price)}</span>
                                    </div>
                                    {product.flashEnd ? (
                                        <div className="mt-3 text-sm font-medium text-gray-700">Ends in {getTimeLeft(product.flashEnd)}</div>
                                    ) : (
                                        <div className="mt-3 text-sm font-medium text-gray-700">Seller discount</div>
                                    )}
                                    <div className="mt-3">
                                        <div className="flex justify-between mb-1 text-xs text-gray-500">
                                            <span>Sold {sold}</span>
                                            <span>{total - sold} left</span>
                                        </div>
                                        <div className="w-full h-2 overflow-hidden bg-gray-200 rounded-full">
                                            <div className="h-full bg-gradient-to-r from-orange-400 to-red-500" style={{ width: `${progress}%` }} />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </section>
    );
};

export default FlashSale;