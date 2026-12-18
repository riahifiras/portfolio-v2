import { useContext } from "react";
import { DarkModeContext } from "../context/DarkModeContext";
import { MdOutlineDarkMode, MdOutlineLightMode } from "react-icons/md";

const Navbar = () => {
    const { darkMode, toggleDarkMode } = useContext(DarkModeContext);

    const handleClick = (e, targetId) => {
        e.preventDefault();
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            const yOffset = -80; // Adjust this value to set the offset from the top
            const y = targetElement.getBoundingClientRect().top + window.pageYOffset + yOffset;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    const navLinkClassName = "relative text-lg transition duration-300 ease-in-out after:absolute after:-bottom-[6px] after:left-0 after:h-[4px] after:w-0 after:rounded-sm after:bg-blue-700 after:content-[''] after:transition-[width,left] after:duration-300 hover:text-blue-700 hover:after:left-0 hover:after:w-full";

    return (
        <div>
            <div className='flex items-center mr-40 gap-8 text-[1.4rem] font-semibold'>
                <a className={navLinkClassName} href="#Home" onClick={(e) => handleClick(e, "Home")}>Home</a>
                <a className={navLinkClassName} href="#About" onClick={(e) => handleClick(e, "About")}>About</a>
                <a className={navLinkClassName} href="#Interests" onClick={(e) => handleClick(e, "Interests")}>Interests</a>
                <a className={navLinkClassName} href="#Projects" onClick={(e) => handleClick(e, "Projects")}>Projects</a>
                <a className={navLinkClassName} href="#Blogs" onClick={(e) => handleClick(e, "Blogs")}>Blogs</a>
                <a className={navLinkClassName} href="#Contact" onClick={(e) => handleClick(e, "Contact")}>Contact</a>
                <button className="flex justify-center items-center text-xl shadow-2xl rounded-full bg-blue-700 h-12 w-12 text-white transition duration-300 ease-in-out relative" onClick={toggleDarkMode}>{darkMode ? <MdOutlineDarkMode/> : <MdOutlineLightMode/>}</button>
            </div>
        </div>
    );
};

export default Navbar;
