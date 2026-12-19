"use client";

import { Fragment, useState, useEffect, useContext } from 'react';
import { DarkModeContext } from './context/DarkModeContext';
import { MdOutlineDarkMode, MdOutlineLightMode } from "react-icons/md";
import ParticleBackground from './components/ParticleBackground';
import Header from './sections/Header/Header';
import Front from './sections/Front/Front';
import About from './sections/About/About';
import Interests from './sections/Interests/Interests';
import Projects from './sections/Projects/Projects';
import Footer from './sections/Footer/Footer';
import Blogs from './components/Blogs';
import Testimonials from './components/Testimonies';

function App({ siteSettings }) {
  const { darkMode, toggleDarkMode } = useContext(DarkModeContext);
  const [buttonAboveFooter, setButtonAboveFooter] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      const button = document.getElementById('darkModeButton');
      const footer = document.getElementById('Contact');

      if (button && footer) {
        const buttonRect = button.getBoundingClientRect();
        const footerRect = footer.getBoundingClientRect();
  
        if (buttonRect.top < footerRect.top) {
          setButtonAboveFooter(true);
        } else {
          setButtonAboveFooter(false);
        }
      }
    };
  
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);


  const theme = siteSettings?.theme;
  const content = siteSettings?.content;
  const visibility = siteSettings?.sectionVisibility || {};
  const siteStyle = theme ? {
    "--site-accent": theme.accent,
    "--site-accent-hover": theme.accentHover,
    "--site-background-light": theme.background.light,
    "--site-background-dark": theme.background.dark,
    "--site-foreground-light": theme.foreground.light,
    "--site-foreground-dark": theme.foreground.dark,
  } : {};
  const showHeader = visibility.header !== false && content?.header?.enabled !== false;
  const showHero = visibility.hero !== false && content?.hero?.enabled !== false;
  const showAbout = visibility.about !== false && content?.about?.enabled !== false;
  const remainingSections = [
    {
      id: "interests",
      enabled: visibility.interests !== false && content?.interests?.enabled !== false,
      sortOrder: content?.interests?.sortOrder ?? 4,
      component: <Interests settings={content?.interests} />,
    },
    {
      id: "testimonials",
      enabled: visibility.testimonials !== false && content?.testimonials?.enabled !== false,
      sortOrder: content?.testimonials?.sortOrder ?? 5,
      component: <Testimonials settings={content?.testimonials} />,
    },
    {
      id: "projects",
      enabled: visibility.projects !== false && content?.projects?.enabled !== false,
      sortOrder: content?.projects?.sortOrder ?? 6,
      component: <Projects settings={content?.projects} />,
    },
    {
      id: "blogs",
      enabled: visibility.blogs !== false && content?.blogs?.enabled !== false,
      sortOrder: content?.blogs?.sortOrder ?? 7,
      component: <Blogs settings={content?.blogs} />,
    },
    {
      id: "contact",
      enabled: visibility.footer !== false && content?.contact?.enabled !== false,
      sortOrder: content?.contact?.sortOrder ?? 8,
      component: <Footer settings={content?.contact} showContact={visibility.contact !== false} />,
    },
  ].sort((first, second) => first.sortOrder - second.sortOrder);

  return (
    <div id="portfolio-site" style={siteStyle}>
      <button
        id="darkModeButton"
        className={`fixed bottom-4 right-4 z-50 lg:hidden flex justify-center items-center text-2xl shadow-2xl rounded-full h-14 w-14 transition duration-300 ease-in-out ${
          buttonAboveFooter ? 'bg-blue-700 text-white' : 'bg-white text-blue-700'
        }`}
        onClick={toggleDarkMode}
      >
        {darkMode ? <MdOutlineDarkMode /> : <MdOutlineLightMode />}
      </button>
      {showHeader && <Header settings={content?.header} sectionVisibility={visibility} />}
      <ParticleBackground settings={siteSettings?.background} />
      {showHero && <Front settings={siteSettings?.hero} sectionSettings={content?.hero} />}
      {showAbout && <About settings={content?.about} />}
      <div className={darkMode ? "bg-[#cbd4d4]" : "bg-[#16181d]"}>
        {remainingSections.filter(({ enabled }) => enabled).map(({ id, component }) => (
          <Fragment key={id}>{component}</Fragment>
        ))}
      </div>
    </div>
  );
}

export default App;
