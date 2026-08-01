'use client';

import React, { useMemo } from 'react';
import Particles, { ParticlesProvider } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

const initParticles = async (engine) => {
  await loadSlim(engine);
};

export default function GlobalBackground() {
  // Global subtle starfield particles option
  const particlesOptions = useMemo(() => ({
    fullScreen: { enable: false },
    fpsLimit: 60,
    detectRetina: true,
    background: { color: 'transparent' },
    particles: {
      number: { value: 75, density: { enable: true, area: 800 } },
      color: { value: '#ffffff' },
      shape: { type: 'circle' },
      size: { value: { min: 0.5, max: 1.4 } },
      opacity: {
        value: { min: 0.20, max: 0.65 },
        animation: { enable: true, speed: 0.6, sync: false },
      },
      move: {
        enable: true,
        speed: 0.3,
        direction: 'none',
        random: true,
        straight: false,
        outModes: { default: 'out' },
      },
      links: { enable: false },
    },
    interactivity: {
      events: { onHover: { enable: true, mode: 'parallax' } },
      modes: { parallax: { enable: true, force: 12, smooth: 20 } },
    },
  }), []);

  return (
    <div className="global-bg-container" aria-hidden="true">
      <div className="global-bg-base" />
      <div className="global-bg-grid" />
      <div className="global-bg-orb global-bg-orb--1" />
      <div className="global-bg-orb global-bg-orb--2" />
      <div className="global-bg-orb global-bg-orb--3" />
      <ParticlesProvider init={initParticles}>
        <Particles id="global-site-particles" className="global-bg-particles" options={particlesOptions} />
      </ParticlesProvider>
      <div className="global-bg-noise" />
    </div>
  );
}
