'use client';

import { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import { Moon, Sun } from 'react-bootstrap-icons';

/** Switches the site between light and dark mode and remembers the choice. */
const ThemeToggle = () => {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.getAttribute('data-bs-theme') === 'dark');
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.setAttribute('data-bs-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-bs-theme');
    }
    try {
      localStorage.setItem('mm-theme', next ? 'dark' : 'light');
    } catch {
      // Storage can be blocked; the choice then lasts only for this page.
    }
  };

  return (
    <Button
      id="theme-toggle"
      variant="outline-light"
      size="sm"
      className="mm-btn-lift d-flex align-items-center"
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </Button>
  );
};

export default ThemeToggle;
