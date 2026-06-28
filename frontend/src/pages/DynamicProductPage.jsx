import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { ShopContext } from '../context/ShopContext';
import DynamicProductCategoryFields from '../components/DynamicProductCategoryFields';

const DynamicProductPage = () => {
    const { id } = useParams();
    const { backendUrl } = useContext(ShopContext);
    const [product, setProduct] = useState(null);
    const [otherProducts, setOtherProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError('');

            try {
                const [singleRes, allRes] = await Promise.all([
                    axios.get(`${backendUrl}/api/dynamic-products/${id}`),
                    axios.get(`${backendUrl}/api/dynamic-products`),
                ]);

                setProduct(singleRes.data.product || null);
                const all = allRes.data.products || [];
                setOtherProducts(all.filter((item) => item._id !== id).slice(0, 6));
            } catch (err) {
                setError(err?.response?.data?.message || 'Failed to load product details.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [backendUrl, id]);

    if (loading) {
        return <div className="max-w-6xl p-6 mx-auto text-sm text-gray-500">Loading product...</div>;
    }

    if (error || !product) {
        return (
            <div className="max-w-6xl p-6 mx-auto">
                <p className="p-4 text-sm text-red-700 border border-red-100 rounded-lg bg-red-50">
                    {error || 'Product not found.'}
                </p>
            </div>
        );
    }

    const images = Array.isArray(product.images) && product.images.length ? product.images : ['https://placehold.co/1000x700?text=No+Image'];

    return (
        <section className="mx-auto grid max-w-6xl gap-8 p-6 lg:grid-cols-[1.2fr_1fr]">
            <div className="space-y-4">
                <img src={images[0]} alt={product.name} className="h-[400px] w-full rounded-2xl object-cover shadow-sm" />

                {images.length > 1 && (
                    <div className="grid grid-cols-4 gap-3">
                        {images.slice(1).map((image) => (
                            <img key={image} src={image} alt={product.name} className="object-cover w-full h-24 rounded-lg" />
                        ))}
                    </div>
                )}
            </div>

            <div className="space-y-6">
                <div>
                    <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">{product.category}</p>
                    <h1 className="mt-1 text-3xl font-bold text-gray-900">{product.name}</h1>
                    <p className="mt-3 text-2xl font-semibold text-gray-800">${Number(product.price).toFixed(2)}</p>
                </div>

                <DynamicProductCategoryFields category={product.category} attributes={product.attributes} />

                {otherProducts.length > 0 && (
                    <div>
                        <h2 className="mb-3 text-sm font-semibold text-gray-800">More products</h2>
                        <div className="grid gap-3 sm:grid-cols-2">
                            {otherProducts.map((item) => (
                                <Link
                                    key={item._id}
                                    to={`/product/${item._id}`}
                                    className="p-3 transition bg-white border border-gray-200 rounded-xl hover:border-indigo-300 hover:shadow-sm"
                                >
                                    <p className="text-sm font-semibold text-gray-900 truncate">{item.name}</p>
                                    <p className="text-xs text-gray-500">{item.category}</p>
                                    <p className="mt-1 text-sm font-medium text-gray-700">${Number(item.price).toFixed(2)}</p>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
};

export default DynamicProductPage;