import { useEffect, useMemo, useState } from "react";

const LOCATION_STORAGE_KEY = "selectedDeliveryLocation";

const LOCATION_DATA = [
    { country: "Bangladesh", cities: ["Dhaka", "Chattogram", "Khulna", "Rajshahi"] },
    { country: "India", cities: ["Delhi", "Mumbai", "Kolkata", "Bengaluru"] },
    { country: "Pakistan", cities: ["Karachi", "Lahore", "Islamabad"] },
    { country: "Nepal", cities: ["Kathmandu", "Pokhara", "Biratnagar"] }
];

const getDefaultLocation = () => ({ country: LOCATION_DATA[0].country, city: "" });

const readStoredLocation = () => {
    try {
        const saved = localStorage.getItem(LOCATION_STORAGE_KEY);
        return saved ? JSON.parse(saved) : getDefaultLocation();
    } catch {
        return getDefaultLocation();
    }
};

const DeliverToSelector = ({ onLocationChange }) => {
    const [location, setLocation] = useState(readStoredLocation);

    const cities = useMemo(() => {
        const selectedCountry = LOCATION_DATA.find((item) => item.country === location.country);
        return selectedCountry?.cities || [];
    }, [location.country]);

    useEffect(() => {
        localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
        onLocationChange?.(location);
    }, [location, onLocationChange]);

    const handleCountryChange = (event) => {
        const country = event.target.value;
        setLocation({ country, city: "" });
    };

    const handleCityChange = (event) => {
        setLocation((prev) => ({ ...prev, city: event.target.value }));
    };

    const locationLabel = location.city ? `${location.city}, ${location.country}` : location.country;

    return (
        <div className="flex items-center gap-1">
            <span>Deliver to</span>
            <div className="flex items-center gap-1">
                <select
                    value={location.country}
                    onChange={handleCountryChange}
                    className="text-[10px] md:text-xs text-red-600 bg-transparent border-none cursor-pointer focus:outline-none"
                    aria-label="Select delivery country"
                >
                    {LOCATION_DATA.map((item) => (
                        <option key={item.country} className="text-gray-800" value={item.country}>
                            {item.country}
                        </option>
                    ))}
                </select>

                <select
                    value={location.city}
                    onChange={handleCityChange}
                    className="text-[10px] md:text-xs text-red-600 bg-transparent border-none cursor-pointer focus:outline-none"
                    aria-label="Select delivery city"
                >
                    <option className="text-gray-800" value="">
                        All cities
                    </option>
                    {cities.map((city) => (
                        <option key={city} className="text-gray-800" value={city}>
                            {city}
                        </option>
                    ))}
                </select>
            </div>

            <span className="hidden lg:inline text-[10px] md:text-xs font-medium text-gray-800">({locationLabel})</span>
        </div>
    );
};

export { LOCATION_STORAGE_KEY, readStoredLocation };
export default DeliverToSelector;