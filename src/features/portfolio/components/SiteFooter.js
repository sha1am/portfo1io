import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import SpaceshipTrigger from '../../spaceship/SpaceshipTrigger';

const SiteFooter = ({ socialLinks, navigationItems, brandName = 'Shadab Alam' }) => (
  <footer className="site-footer">
    <div className="site-footer__inner">
      <div className="site-footer__brand">
        <span className="brand-mark" aria-hidden="true">
          SA
        </span>
        <p>
          Backend engineer building reliable, well-architected systems in Go and
          Python.
        </p>
      </div>

      <nav className="site-footer__nav" aria-label="Footer navigation">
        {navigationItems.map((item) => {
          const isRouteLink = item.href.startsWith('/');
          if (isRouteLink) {
            return (
              <Link key={item.href} to={item.href}>
                {item.label}
              </Link>
            );
          }
          return (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          );
        })}
        <Link to="/admin">Owner login</Link>
      </nav>

      <div className="site-footer__social">
        {socialLinks.map((link) => (
          <a
            key={link.label}
            href={link.href}
            aria-label={link.label}
            {...(link.external ? { target: '_blank', rel: 'noreferrer' } : {})}
          >
            <Icon name={link.icon} />
          </a>
        ))}
      </div>
    </div>

    <div className="site-footer__base">
      <p>&copy; {new Date().getFullYear()} {brandName}. All rights reserved.</p>
      <span className="site-footer__meta">
        <span>Built with React and Webpack.</span>
        <SpaceshipTrigger />
      </span>
    </div>
  </footer>
);

export default SiteFooter;
