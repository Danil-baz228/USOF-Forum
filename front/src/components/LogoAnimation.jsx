import { useEffect, useState } from "react";
import "./logoAnimation.css";

export default function LogoAnimation() {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    // запускати анімацію одразу при першому рендері
    setAnimate(true);

    // далі повторювати кожні 30 хвилин
    const interval = setInterval(() => {
      setAnimate(true);
      setTimeout(() => setAnimate(false), 7000); // тривалість анімації ~7 сек
    }, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="logo-container">
      <h1 className={`logo-title ${animate ? "fly-in" : ""}`}>
        <span>U</span>
        <span>S</span>
        <span>O</span>
        <span>F</span>
        <span>&nbsp;</span>
        <span>F</span>
        <span>o</span>
        <span>r</span>
        <span>u</span>
        <span>m</span>
      </h1>
    </div>
  );
}
