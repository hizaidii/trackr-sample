import { NavLink, Outlet } from 'react-router-dom';
import { useBrand } from '@/context/BrandContext';
import './Layout.css';

export function Layout() {
  const { displayName, logoSrc, brand, setBrand } = useBrand();
  const logoSize = brand === 'ample' ? 24 : 30;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__brand">
          <img
            src={logoSrc}
            alt={`${displayName} logo`}
            className="app-header__logo"
            width={logoSize}
            height={logoSize}
          />
          <span className="app-header__title">{displayName}</span>
        </div>

        <nav className="app-nav" aria-label="Main">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `app-nav__link${isActive ? ' app-nav__link--active' : ''}`
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/assets"
            className={({ isActive }) =>
              `app-nav__link${isActive ? ' app-nav__link--active' : ''}`
            }
          >
            Assets
          </NavLink>
        </nav>

        <div className="app-header__switch" role="group" aria-label="Brand preview">
          <div className="segmented">
            <button
              type="button"
              className={`segmented__btn${brand === 'commas' ? ' segmented__btn--on' : ''}`}
              onClick={() => setBrand('commas')}
            >
              commas
            </button>
            <button
              type="button"
              className={`segmented__btn${brand === 'ample' ? ' segmented__btn--on' : ''}`}
              onClick={() => setBrand('ample')}
            >
              ample
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
