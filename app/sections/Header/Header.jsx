import Navbar from '../../components/Navbar';
import { useState, useEffect, useContext } from 'react';
import { FaBars, FaTimes } from 'react-icons/fa';
import { DarkModeContext } from "../../context/DarkModeContext"
import DropDownMenu from '../../components/DropDownMenu';

function Header({ settings, sectionVisibility = {} }) {
  const [isSmall, setIsSmall] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0);
  const { darkMode } = useContext(DarkModeContext);

  const toggleMenu = () => {
    setShowMenu(!showMenu);
  };

  const handleScroll = () => {
    const currentPosition = window.scrollY;
    setScrollPosition(currentPosition);

    const vh = Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0);
    const scrollThreshold = 100 * vh / 100;

    if (currentPosition > scrollThreshold) {
      setScrolling(true);
    } else {
      setScrolling(false);
    }
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSmall(true);
      } else {
        setIsSmall(false);
        setShowMenu(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);
  
  const headerStyle = {
    transition: 'background-color 0.1s ease',
    backgroundColor: showMenu ? "#1f2937" : scrolling
      ? darkMode
        ? "var(--site-background-light, #cbd4d4)"
        : "var(--site-background-dark, #16181d)"
      : "transparent",
  };
  const sectionForHref = {
    "#Home": "hero",
    "#About": "about",
    "#Interests": "interests",
    "#Projects": "projects",
    "#Blogs": "blogs",
    "#Contact": "footer",
  };
  const navItems = (settings?.navigation || [])
    .filter((item) => item.enabled && item.href !== "#Skills" && sectionVisibility[sectionForHref[item.href] || "header"] !== false)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const brandLabel = settings?.brandLabel || "Firas.";

  if (isSmall) {

    return (
      <div
        className={`h-20 sticky top-0 right-0 w-full flex justify-between items-center z-10 text-${darkMode ? "black" : "white"}`}
        style={headerStyle}
      >
        <h3
          className='lg:text-3xl text-3xl font-bold ml-4 text-blue-700 cursor-pointer'
          onClick={() => (window.location.pathname = '/')}
        >
          {brandLabel}
        </h3>
        <button
          onClick={toggleMenu}
          className={`flex items-center justify-center mr-4 text-xl font-semibold ${
            showMenu
              ? "text-white"
              : darkMode
                ? "text-black"
                : "text-white"
          }`}
        >{showMenu ? <FaTimes /> : <FaBars />}

        </button>
        <DropDownMenu showMenu={showMenu} toggle={toggleMenu} items={navItems} />
      </div>
    );
  }

  return (
    <div
      className={`h-20 sticky top-0 right-0 w-full flex justify-between items-center z-10 text-${darkMode ? "black" : "white"}`}
      style={headerStyle}
    >
      <h3
        className='lg:text-4xl text-3xl font-bold ml-40 text-blue-700 cursor-pointer'
        onClick={() => (window.location.pathname = '/')}
      >
        {brandLabel}
      </h3>
      <Navbar items={navItems} />
    </div>
  );
}

export default Header;
