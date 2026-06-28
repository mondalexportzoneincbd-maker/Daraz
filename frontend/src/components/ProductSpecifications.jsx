const ProductSpecifications = ({ product }) => {
    const entries = Object.entries(product?.attributes || {});
    if (!entries.length) return null;
    return <section className="p-4 bg-white border rounded-xl"><h2 className="mb-3 text-lg font-semibold">Specifications</h2><dl className="grid gap-2 sm:grid-cols-2">{entries.map(([key, value]) => <div key={key} className="flex justify-between gap-4 py-2 border-b"><dt className="font-medium text-gray-600 capitalize">{key.replaceAll('-', ' ')}</dt><dd className="text-right text-gray-900">{Array.isArray(value) ? value.join(', ') : String(value)}</dd></div>)}</dl></section>;
};
export default ProductSpecifications;