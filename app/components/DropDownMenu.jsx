import { useContext } from "react";
import { DarkModeContext } from "../context/DarkModeContext"

const DropDownMenu = ({ toggle, showMenu, items = [] }) => {
  const { darkMode } = useContext(DarkModeContext);

  return (
    <ul className={`fixed w-screen mx-0 inset-0 top-20 flex-col bg-[#1f2937] justify-center items-center text-black z-50 transition-all duration-300 ease-in-out overflow-hidden ${showMenu ? "max-h-[448px]" : "max-h-0 invisible"}`}>
      {items.map((item) => (
        <li key={item.id} onClick={toggle} className="flex h-16 w-full items-center justify-center bg-[#1f2937] text-md font-semibold text-white">
          <a className="flex h-full w-full items-center justify-center" href={item.href}>{item.label}</a>
        </li>
      ))}
    </ul>
  );
};

export default DropDownMenu;
