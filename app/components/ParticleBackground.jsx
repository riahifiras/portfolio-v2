import { useContext, useEffect, useMemo, useState } from "react";
import {DarkModeContext} from '../context/DarkModeContext'
import Particles, { initParticlesEngine } from "@tsparticles/react";
// import { loadAll } from "@/tsparticles/all"; // if you are going to use `loadAll`, install the "@tsparticles/all" package too.
// import { loadFull } from "tsparticles"; // if you are going to use `loadFull`, install the "tsparticles" package too.
import { loadSlim } from "@tsparticles/slim"; // if you are going to use `loadSlim`, install the "@tsparticles/slim" package too.
// import { loadBasic } from "@tsparticles/basic"; // if you are going to use `loadBasic`, install the "@tsparticles/basic" package too.

const ParticleBackground = ({ settings }) => {
  const {darkMode} = useContext(DarkModeContext);
  const [init, setInit] = useState(false);
  const mode = settings?.mode || "particles";
  const particleColor = settings?.particleColor || "#2563eb";

  useEffect(() => {
    if (mode !== "particles") return;
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, [darkMode, mode]);

  const particlesLoaded = (container) => {
    // console.log(container);
  };

  const options = useMemo(
    () => ({
      background: {
        color: {
          value: darkMode ? "#cbd4d4" : "#16181d",
        },
      },
      fpsLimit: 120,
      interactivity: {
        events: {
        },
        modes: {
          push: {
            quantity: 4,
          },
          repulse: {
            distance: 200,
            duration: 0.4,
          },
        },
      },
      particles: {
        color: {
          value: particleColor,
        },
        links: {
          color: particleColor,
          distance: 150,
          enable: true,
          opacity: 0.5,
          width: 3,
        },
        move: {
          direction: "none",
          enable: true,
          outModes: {
            default: "bounce",
          },
          random: false,
          speed: 2,
          straight: false,
        },
        number: {
          density: {
            enable: true,
          },
          value: 80,
        },
        opacity: {
          value: 0.5,
        },
        shape: {
          type: "circle",
        },
        size: {
          value: { min: 4, max: 8 },
        },
      },
      detectRetina: true,
    }),
    [darkMode, particleColor],
  );

  if (mode === "image" && settings?.image) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-30 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url("${settings.image.replaceAll('"', "%22")}")` }}
      />
    );
  }

  if (mode !== "particles") return null;

  if (init) {
    return (
      <Particles
        id="tsparticles"
        particlesLoaded={particlesLoaded}
        options={options}
        className='-z-30 w-full h-screen -mt-20 fixed'
      />
    );
  }

  return <></>;
};

export default ParticleBackground
