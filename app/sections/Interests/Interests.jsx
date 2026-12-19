import Image from "next/image";
import { useState, useContext } from 'react'
import { DarkModeContext } from '../../context/DarkModeContext'
import Slider from '../../components/Slider'
import './Interests.css'

const Interests = ({ settings }) => {
  const categories = (settings?.categories || [])
    .filter((category) => category.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const [activeCategoryId, setActiveCategoryId] = useState(categories[0]?.id);
  const { darkMode } = useContext(DarkModeContext);
  const activeCategory = categories.find((category) => category.id === activeCategoryId) || categories[0];
  const gallery = (activeCategory?.gallery || [])
    .filter((item) => item.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div id='Interests' className={`w-full lg:h-[92vh] flex flex-col justify-around -translate-y-24 gap-6 lg:gap-0 mt-10 ${darkMode ? "bg-[#cbd4d4]" : "bg-[#16181d]"}`}>


      <div className='flex flex-col w-full lg:px-40 px-10'>
        <div className='flex flex-col items-start gap-8 py-10'>
          <h1 className={`text-6xl font-semibold ${darkMode ? "text-black" : "text-white"}`}>{settings?.title || "Interests"}</h1>
          <div className='flex flex-col items-start gap-2'>
            {(settings?.paragraphs || []).filter(Boolean).map((paragraph, index) => (
              <p key={index} className={`text-xl text-left ${darkMode ? "text-black" : "text-white"}`}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
      <div className="w-full h-[60%] lg:gap-24 gap-10 lg:px-40 flex lg:flex-row flex-col-reverse justify-around items-center">
        <div className='lg:w-[40%] lg:-translate-y-10 flex lg:flex-col gap-2 lg:justify-center justify-between items-center'>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={activeCategory?.id === category.id}
              className={`xl:w-[72%] lg:w-[100%] w-[110px] lg:text-left text-center lg:px-8 lg:gap-12 h-[110px] lg:h-28 rounded-[40px] shadow-md flex lg:flex-row flex-col justify-center lg:justify-around items-center text-white lg:text-xl text-sm lg:font-semibold duration-200 transition-colors ease-in-out ${activeCategory?.id === category.id ? "bg-blue-700" : "bg-gray-800"}`}
              onClick={() => setActiveCategoryId(category.id)}
            >
              {category.icon && <Image className='lg:w-16 w-12 h-auto' src={category.icon} alt="" width={64} height={64} loading="lazy" />}
              <span className='w-[80%]'>{category.title}</span>
            </button>
          ))}
        </div>
        {activeCategory && gallery.length > 0 && <Slider set={gallery} />}
      </div>
    </div>
  )
}

export default Interests