import React, { ReactElement, useState } from "react";
import { Link } from "react-router-dom";
import { useDarkMode } from "../../../hooks/useDarkMode";

export const Navbar2 = (): ReactElement => {
  const [theme, setTheme] = useDarkMode();
  const darkMode = theme === "dark";

  const toggleDarkMode = () => {
    setTheme(darkMode ? "light" : "dark");
  };

  return (
    <header className="bg-white dark:bg-slate-900 border-b-2 border-slate-300 dark:border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex items-center gap-8">
          {/* Logo */}
          <img src="/src/client/assets/img/threetwo.png" alt="ThreeTwo!" />

          {/* Main Navigation */}
          <div className="flex flex-1 items-center justify-end md:justify-between">
          <nav
            aria-label="ThreeTwo Main Navigation"
            className="hidden md:block"
          >
            <ul className="flex items-center gap-6">
              <li>
                <Link
                  to="/dashboard"
                  className="text-slate-500 transition hover:text-slate-500/75 dark:text-white dark:hover:text-white/75"
                >
                  Dashboard
                </Link>
              </li>

              <li>
                <Link
                  to="/import"
                  className="text-slate-500 transition hover:text-slate-500/75 dark:text-white dark:hover:text-white/75"
                >
                  Import
                </Link>
              </li>

              <li>
                <Link
                  to="/library"
                  className="text-slate-500 transition hover:text-slate-500/75 dark:text-white dark:hover:text-white/75"
                >
                  Library
                </Link>
              </li>

              <li>
                <Link
                  to="/volumes"
                  className="text-slate-500 transition hover:text-slate-500/75 dark:text-white dark:hover:text-white/75"
                >
                  Volumes
                </Link>
              </li>

              <li>
                <a
                  className="text-slate-500 transition hover:text-slate-500/75 dark:text-white dark:hover:text-white/75"
                  href="/"
                >
                  Downloads
                </a>
              </li>
              <li>
                <Link
                  className="text-slate-500 transition hover:text-slate-500/75 dark:text-white dark:hover:text-white/75"
                  to="/search"
                >
                  Comicvine Search
                </Link>
              </li>
            </ul>
          </nav>

            {/* Right-most Nav */}
            <div className="flex items-center gap-4">
              <ul className="flex items-center gap-6">
                {/* Settings Icon and text */}
                <li>
                  <Link
                    to="/settings"
                    className="flex items-center space-x-1 text-slate-500 transition hover:text-slate-500/75 dark:text-white dark:hover:text-white/75"
                  >
                    <span className="w-5 h-5">
                      <i className="icon-[solar--settings-outline] h-5 w-5"></i>
                    </span>
                    <span>Settings</span>
                  </Link>
                </li>

                <li>
                  {/* Light/Dark Mode toggle */}
                  <div className="flex items-center space-x-2">
                    <span className="text-slate-600 dark:text-white">Light</span>
                    <label
                      htmlFor="toggle"
                      className="relative inline-flex items-center"
                    >
                      <input
                        type="checkbox"
                        id="toggle"
                        className="sr-only"
                        checked={darkMode}
                        onChange={toggleDarkMode}
                      />
                      <span className="bg-slate-300 w-10 h-6 rounded-full"></span>
                      <span
                        className={`bg-white w-4 h-4 rounded-full absolute left-1 top-1 transition-transform duration-300 ease-in-out ${
                          darkMode ? "translate-x-4" : ""
                        }`}
                      ></span>
                    </label>
                    <span className="text-slate-600 dark:text-white">Dark</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
