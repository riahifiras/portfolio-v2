import { useContext } from "react";
import { DarkModeContext } from "../context/DarkModeContext";
import { MdOutlineDarkMode, MdOutlineLightMode } from "react-icons/md";

const Navbar = ({ items = [] }) => {
    const { darkMode, toggleDarkMode } = useContext(DarkModeContext);

    const handleClick = (e, href) => {
        if (!href.startsWith("#")) return;
        e.preventDefault();
        const targetElement = document.getElementById(href.slice(1));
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
                {items.map((item) => (
                    <a key={item.id} className={navLinkClassName} href={item.href} onClick={(e) => handleClick(e, item.href)}>{item.label}</a>
                ))}
                <button className="flex justify-center items-center text-xl shadow-2xl rounded-full bg-blue-700 h-12 w-12 text-white transition duration-300 ease-in-out relative" onClick={toggleDarkMode}>{darkMode ? <MdOutlineDarkMode/> : <MdOutlineLightMode/>}</button>
            </div>
        </div>
    );
};

export default Navbar;
