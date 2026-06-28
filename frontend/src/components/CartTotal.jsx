import React, { useContext } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from './Title'

const CartTotal = () => {
  const { delivery_fee, getCartAmount, formatCurrency, t } = useContext(ShopContext);

  const subtotal = getCartAmount();
  const shippingFee = subtotal === 0 ? 0 : delivery_fee; // no shipping fee if cart empty␊
  const total = subtotal + shippingFee;

  return (
    <div className='w-full'>
      <div className='text-2xl'>
        <Title text1={t('cart').toUpperCase()} text2={t('totals').toUpperCase()} />
      </div>

      <div className='flex flex-col gap-2 mt-2 text-sm'>
        <div className='flex justify-between'>
          <p>{t('subtotal')}</p>
          <p>{formatCurrency(subtotal)}</p>
        </div>
        <hr />
        <div className='flex justify-between'>
          <p>{t('shippingFee')}</p>
          <p>{formatCurrency(shippingFee)}</p>
        </div>
        <hr />
        <div className='flex justify-between'>
          <b>{t('total')}</b>
          <b>{formatCurrency(total)}</b>
        </div>
      </div>
    </div>
  )
}

export default CartTotal