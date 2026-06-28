import React, { useContext } from 'react'
import Hero from '../components/Hero'
import LetestCollection from '../components/LetestCollection'
import ShopContext from '../context/ShopContext'
import BestSeller from '../components/BestSeller'
import OurPolicy from '../components/OurPolicy'
import NewsletterBox from '../components/NewsletterBox'

const Home = () => {
  return (
    <div>
      <Hero />
      <LetestCollection />
      <BestSeller />
      <OurPolicy />
      <NewsletterBox />
    </div>
  )
}

export default Home
