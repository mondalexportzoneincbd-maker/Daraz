import React, { useContext } from 'react'
import { ShopContext } from '../context/ShopContext'
import { Link } from 'react-router-dom'
import LazyImage from './LazyImage';

const ProductItem = ({ id, image, name, price }) => {

  const { formatCurrency } = useContext(ShopContext);
  const imageSrc = Array.isArray(image) ? image[0] : image;

  return (
    <Link className='text-gray-700 cursor-pointer' to={`/products/${id}`}>
      <div className='overflow-hidden'>
        <LazyImage
          className='transition ease-in-out hover:scale-110'
          src={imageSrc}
          alt={name}
          optimization={{ width: 600, quality: 'auto:good', format: 'auto' }}
        />
      </div>
      <p className='pt-3 pb-1 text-sm'>{name}</p>
      <p className='text-sm font-medium'>{formatCurrency(price)}</p>
    </Link>
  )
}

export default ProductItem