import React from 'react'
import { FaFacebook, FaGithub, FaLinkedin, FaEnvelope, FaGlobe } from 'react-icons/fa'

const iconByName = {
  facebook: FaFacebook,
  github: FaGithub,
  linkedin: FaLinkedin,
  email: FaEnvelope,
};

const ContactLinks = ({ items = [] }) => {
  const visibleItems = items
    .filter((item) => item.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <nav aria-label="Social and contact links" className='flex flex-row flex-wrap justify-around items-center mx-auto w-72 lg:w-96 mb-6 gap-3'>
      {visibleItems.map((item) => {
        const Icon = iconByName[item.icon] || FaGlobe;
        const external = /^https:\/\//i.test(item.href);
        return (
          <a
            key={item.id}
            href={item.href}
            aria-label={item.label}
            title={item.label}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className='rounded-full border border-white bg-blue-700 text-white w-12 h-12 flex justify-center items-center hover:bg-white hover:text-blue-700 transition duration-200'
          >
            <Icon className='w-5 h-5' aria-hidden="true" />
          </a>
        );
      })}
    </nav>
  )
}

export default ContactLinks
