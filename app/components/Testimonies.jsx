'use client'

import React, { useContext, useEffect, useState, useSyncExternalStore } from 'react'
import Image from 'next/image'
import Slider from 'react-slick'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'
import { DarkModeContext } from '../context/DarkModeContext'
import { scheduleViewportNudges } from '../utils/nudgeViewport'

function subscribeToViewport(callback) {
    window.addEventListener('resize', callback);
    return () => window.removeEventListener('resize', callback);
}

function getViewportSlides() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
}

function getServerViewportSlides() {
    return 1;
}

export default function Testimonials({ settings }) {
    const { darkMode } = useContext(DarkModeContext);
    const slidesToShow = useSyncExternalStore(subscribeToViewport, getViewportSlides, getServerViewportSlides);
    const testimonies = (settings?.items || [])
        .filter((item) => item.enabled)
        .sort((a, b) => a.sortOrder - b.sortOrder);

    useEffect(() => {
        scheduleViewportNudges();
    }, []);

    const sliderSettings = {
        dots: false,
        infinite: true,
        slidesToShow,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 10000,
        pauseOnHover: true,
        arrows: false,
        responsive: [
            { breakpoint: 1024, settings: { slidesToShow: 2 } },
            { breakpoint: 768, settings: { slidesToShow: 1 } },
        ],
    }

    return (
        <section className=" border-gray-400  bg-transparent lg:px-40 px-10" >
                  <hr className='border-gray-400 rounded-full w-[100%]' />

            <div className="mx-auto pt-12">
                <h1 className={`lg:text-6xl text-5xl text-center font-semibold ${darkMode ? "text-black" : "text-white"}`}>{settings?.title || "Colleague Testimonies"}</h1>
                <div
                    className="h-fit mb-32 mt-20"
                >
                    <Slider key={slidesToShow} {...sliderSettings}>
                        {testimonies.map((item) => (
                            <TestimonyCard key={item.id} item={item} labels={settings?.labels} />
                        ))}
                    </Slider>
                </div>
            </div>
        </section>
    )
}

function TestimonyCard({ item, labels = {} }) {
    const { darkMode } = useContext(DarkModeContext);
    const [expanded, setExpanded] = useState(false)
    const maxLength = 272

    const toggleExpanded = () => {
        setExpanded(!expanded)
    }

    return (
        <div className={`mx-10`}>
            <div className="flex lg:flex-row flex-col items-center lg:items-start gap-8 min-h-[172px] ">
                <div className="lg:w-1/3">
                    <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-full">
                        <Image
                            src={item.person.picture}
                            alt={item.person.name}
                            fill
                            sizes="128px"
                            className="object-cover"
                        />
                    </div>
                </div>
                <div className="flex flex-col h-full items-start gap-2 text-left w-full justify-between">
                    <p className={`${!darkMode ? "text-gray-200" : "text-gray-800"} text-sm`}>
                        {expanded ? item.testimony : `${item.testimony.slice(0, maxLength)}${item.testimony.length > maxLength ? '...' : ''}`}
                        {item.testimony.length > maxLength && (
                            <button
                                onClick={toggleExpanded}
                                className="text-blue-500 hover:underline text-sm font-semibold"
                            >
                                {expanded ? (labels.expandLess || 'See Less') : (labels.expandMore || 'See More')}
                            </button>
                        )}
                    </p>

                    <div>
                        <h3 className={`${!darkMode ? "text-gray-200" : "text-gray-800"} font-semibold text-md`}>{item.person.name}</h3>
                        <p className={`${!darkMode ? "text-gray-200" : "text-gray-800"} text-sm`}>{item.person.description}</p>
                        <a
                            href={item.person.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:underline text-sm"
                        >
                            {labels.profileLink || 'LinkedIn Profile'}
                        </a>
                    </div>
                </div>
            </div>
        </div>
    )
}