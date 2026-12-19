import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Blog from "../Blog";

const BlogSlider = ({ onOpenPopup, blogs }) => {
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
        <div className="slider-container w-full lg:w-[50%]">
            <Slider {...settings}>
                {blogs.map((blog) => {
                    return (
                        <Blog key={blog.id} post={blog} onOpenPopup={onOpenPopup} />
                    )
                })}
            </Slider>
        </div>
    )
}

export default BlogSlider