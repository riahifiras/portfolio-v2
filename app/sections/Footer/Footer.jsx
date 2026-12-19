import React from 'react'
import Offer from '../../components/Offer'
import ContactLinks from '../../components/ContactLinks'
import './Footer.css'

const Footer = ({ settings, showContact = true }) => {
  return (
    <div id='Contact' className='bg-blue-700 text-white lg:h-44 w-full'>
        {showContact && settings?.offer?.enabled !== false && (
          <Offer settings={settings?.offer} formSettings={settings?.form} />
        )}
        <div className='flex flex-col mx-auto gap-10 bg-blue-700'>
          <p className='ml-auto mr-auto'>{settings?.footerText || 'Made with love and passion, :D'}</p>
          <ContactLinks items={settings?.links || []} />
        </div>
        
    </div>
  )
}

export default Footer