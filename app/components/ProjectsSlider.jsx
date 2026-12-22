import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

import Project from './Project'
import { useContext } from "react";
import { DarkModeContext } from "../context/DarkModeContext";

const ProjectsSlider = ({showPopup, openPopup, projects}) => {
    const { darkMode } = useContext(DarkModeContext);
    var settings = {
        dots: true,
        infinite: true,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 4000,
        pauseOnHover: true,
        arrows: false
    };
    return (
        <div className={`slider-container project-slider w-[90%] lg:w-[50%] ${darkMode ? "project-slider-light" : "project-slider-dark"}`}>
            <Slider key={projects.map((project) => project.id).join("|")} {...settings}>
                {projects.map((project, index) => {
                    return(
                        <Project
                            key={index}
                            showPopup={showPopup}
                            openPopup={() => openPopup(project)}
                            image={project.image}
                            name={project.name}
                            url={project.url}
                            description={project.description}
                        />
                    )
                })}
            </Slider>
        </div>
    )
}

export default ProjectsSlider