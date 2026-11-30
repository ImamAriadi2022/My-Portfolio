'use client';

import { useEffect, useRef, useState } from 'react';

const Preloader = ({ onLoadingComplete }) => {
  const [isLoading, setIsLoading] = useState(true);
  const onCompleteRef = useRef(onLoadingComplete);

  useEffect(() => {
    onCompleteRef.current = onLoadingComplete;
  }, [onLoadingComplete]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      if (onCompleteRef.current) {
        onCompleteRef.current();
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`preloader ${!isLoading ? 'fade-out' : ''}`} style={{
      opacity: isLoading ? 1 : 0,
      visibility: isLoading ? 'visible' : 'hidden',
      transition: 'opacity 0.5s ease, visibility 0.5s ease'
    }}>
      <div className="loader">
        <div className="loader-outter"></div>
        <div className="loader-inner"></div>
        <span>i</span>
      </div>
    </div>
  );
};

export default Preloader;
