import React from 'react';
import { LOGO_HERO } from '../assets/brandLogos';
import './Hero.css';

const Hero = () => (
  <section id="inicio" className="hero">
    <div className="hero-content">
      <img
        src={LOGO_HERO}
        alt="Civa Bakery"
        className="hero-logo"
      />
      <p className="hero-badge">Pastelería artesanal</p>
      <h1>Descubre Nuestra Pastelería Premium</h1>
      <p className="hero-desc">
        Tortas artesanales para cumpleaños, bodas y ocasiones
        especiales. Filtra por categoría y encuentra tu pastel ideal.
      </p>
      <div className="hero-ctas">
        <a href="#catalogo" className="btn-hero primary">
          Ver catálogo
        </a>
        <a href="#suscribete" className="btn-hero secondary">
          Obtener 20% de descuento
        </a>
      </div>
    </div>
  </section>
);

export default Hero;
