
import { useEffect, useState } from "react";

const tabs = [
  { label: "Dashboard", target: "dashboard-section" },
  { label: "Matches", target: "matches-section" },
  { label: "Predictions", target: "predictions-section" },
  { label: "Leaderboard", target: "leaderboard-section" },
];

function Navigation() {
  const [activeIndex, setActiveIndex] = useState(0);

  const handleNavigation = (index: number, target: string) => {
    setActiveIndex(index);

    document.getElementById(target)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  useEffect(() => {
    const handleScroll = () => {
      let currentIndex = 0;

      tabs.forEach((tab, index) => {
        const section = document.getElementById(tab.target);

        if (section && section.getBoundingClientRect().top <= 160) {
          currentIndex = index;
        }
      });

      setActiveIndex(currentIndex);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <nav
      aria-label="Dashboard navigation"
      className="overflow-x-auto rounded-2xl border border-white/5 bg-card p-2"
    >
      <div className="relative flex min-w-[520px]">
        <div
          className="absolute inset-y-0 left-0 w-1/4 rounded-xl bg-accent motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-in-out motion-reduce:transition-none"
          style={{
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        />

        {tabs.map((tab, index) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => handleNavigation(index, tab.target)}
            aria-current={activeIndex === index ? "location" : undefined}
            className={`relative z-10 flex-1 rounded-xl px-5 py-3 text-sm font-semibold transition-colors duration-200 ${
              activeIndex === index
                ? "text-[#0b0d17]"
                : "text-muted hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

export default Navigation;
