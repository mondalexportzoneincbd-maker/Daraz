import React, { useEffect, useRef, useState } from 'react';
import { getOptimizedImageUrl } from '../utils/imageHelper';

const LazyImage = ({
    src,
    alt,
    className = '',
    width,
    height,
    optimization,
    ...rest
}) => {
    const imageRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const node = imageRef.current;
        if (!node) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsVisible(true);
                        observer.disconnect();
                    }
                });
            },
            { rootMargin: '150px' }
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    const finalSrc = isVisible ? getOptimizedImageUrl(src, optimization) : undefined;

    return (
        <img
            ref={imageRef}
            src={finalSrc}
            alt={alt}
            className={className}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            {...rest}
        />
    );
};

export default LazyImage;