import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0); // Scroll to the top immediately
  }, [pathname]);

  return null; // This component doesn't render anything
}

export default ScrollToTop;
