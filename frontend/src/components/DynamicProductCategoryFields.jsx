const FieldLabel = ({ label, value }) => (
    <div className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50">
        <p className="text-xs font-semibold tracking-wide text-gray-500 uppercase">{label}</p>
        <p className="mt-1 text-sm text-gray-900">{Array.isArray(value) ? value.join(', ') : value || 'N/A'}</p>
    </div>
);

const DynamicProductCategoryFields = ({ attributes = {} }) => {
    const entries = Object.entries(attributes || {});
    if (!entries.length) return null;

    return (
        <div className="p-4 bg-white border border-gray-200 rounded-xl">
            <h3 className="text-sm font-semibold text-gray-800">Specifications</h3>
            <div className="grid gap-3 mt-3 sm:grid-cols-2">
                {entries.map(([key, value]) => <FieldLabel key={key} label={key.replaceAll('-', ' ')} value={value} />)}
            </div>
        </div>
    );
};

export default DynamicProductCategoryFields;