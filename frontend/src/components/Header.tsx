import React from 'react';
import { Container, Nav, Navbar, NavDropdown } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';

import { useAppSelector, useAppDispatch } from '../app/hooks';
import { setUser } from '../features/auth/authSlice';
import { useI18n } from '../i18n/I18nProvider';
import { Language, languageLabels } from '../i18n/translations';
import SearchBox from './SearchBox';

const Header = () => {
  const dispatch = useAppDispatch();
  const { language, setLanguage, t } = useI18n();
  const user = useAppSelector((state) => state.auth.user);
  const cartItems = useAppSelector((state) => state.cart.cartItems);

  const logoutHandler = () => {
    dispatch(setUser(null));
  };

  return (
    <header>
      <Navbar
        bg="primary"
        variant="dark"
        expand="lg"
        collapseOnSelect
        className="fixed-top"
      >
        <Container>
          <LinkContainer to="/">
            <Navbar.Brand className="fw-bold">aloev-yassine</Navbar.Brand>
          </LinkContainer>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="mr-auto">
              <LinkContainer
                to="/collections/protein"
                data-cy="nav-btn-protein"
              >
                <Nav.Link className="fw-bold">{t('nav.protein')}</Nav.Link>
              </LinkContainer>
              <NavDropdown
                title={t('nav.essentials')}
                id="basic-nav-dropdown"
                className="fw-bold"
                data-cy="nav-btn-essentials"
              >
                <LinkContainer to="/collections/bcaa" data-cy="nav-btn-bcaa">
                  <NavDropdown.Item>BCAA</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer
                  to="/collections/glutamine"
                  data-cy="nav-btn-glutamine"
                >
                  <NavDropdown.Item>Glutamine</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer
                  to="/collections/creatine"
                  data-cy="nav-btn-creatine"
                >
                  <NavDropdown.Item>Creatine</NavDropdown.Item>
                </LinkContainer>
              </NavDropdown>
              <NavDropdown
                title={t('nav.more')}
                id="basic-nav-dropdown"
                className="fw-bold"
                data-cy="nav-btn-more"
              >
                <LinkContainer
                  to="/collections/multivitamin"
                  data-cy="nav-btn-multivitamin"
                >
                  <NavDropdown.Item>Multivitamin</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/collections/omega" data-cy="nav-btn-omega">
                  <NavDropdown.Item>Omega/Fish-Oil</NavDropdown.Item>
                </LinkContainer>
              </NavDropdown>
            </Nav>

            <Nav className="ml-auto nav-right-items">
              <SearchBox />
              &nbsp; &nbsp; &nbsp;
              <NavDropdown
                title={t('language.label')}
                id="language-menu"
                data-cy="nav-btn-language"
              >
                {(Object.keys(languageLabels) as Language[]).map((code) => (
                  <NavDropdown.Item
                    key={code}
                    active={language === code}
                    onClick={() => setLanguage(code)}
                  >
                    {languageLabels[code]}
                  </NavDropdown.Item>
                ))}
              </NavDropdown>
              {user && user.isAdmin && (
                <NavDropdown
                  title={t('nav.admin')}
                  id="adminmenu"
                  data-cy="nav-btn-admin"
                >
                  <LinkContainer
                    to="/admin/dashboard"
                    data-cy="nav-btn-dashboard"
                  >
                    <NavDropdown.Item>{t('nav.dashboard')}</NavDropdown.Item>
                  </LinkContainer>

                  <LinkContainer to="/admin/users" data-cy="nav-btn-users">
                    <NavDropdown.Item>{t('nav.users')}</NavDropdown.Item>
                  </LinkContainer>

                  <LinkContainer
                    to="/admin/products"
                    data-cy="nav-btn-products"
                  >
                    <NavDropdown.Item>{t('nav.products')}</NavDropdown.Item>
                  </LinkContainer>

                  <LinkContainer to="/admin/orders" data-cy="nav-btn-orders">
                    <NavDropdown.Item>{t('nav.orders')}</NavDropdown.Item>
                  </LinkContainer>
                  <LinkContainer to="/admin/live-map">
                    <NavDropdown.Item>{t('nav.liveMap')}</NavDropdown.Item>
                  </LinkContainer>
                </NavDropdown>
              )}
              {user ? (
                <NavDropdown
                  title={
                    <i className="fas fa-user" style={{ fontSize: '22px' }}></i>
                  }
                  id="username"
                  data-cy="username"
                >
                  <LinkContainer to="/profile" data-cy="nav-profile">
                    <NavDropdown.Item data-cy="profile">
                      {t('nav.profile')}
                    </NavDropdown.Item>
                  </LinkContainer>
                  <LinkContainer to="/tracker">
                    <NavDropdown.Item>{t('nav.tracker')}</NavDropdown.Item>
                  </LinkContainer>
                  <NavDropdown.Item onClick={logoutHandler}>
                    {t('nav.logout')}
                  </NavDropdown.Item>
                </NavDropdown>
              ) : (
                <LinkContainer to="/login">
                  <Nav.Link>
                    <i className="fas fa-user"></i> {t('nav.signIn')}
                  </Nav.Link>
                </LinkContainer>
              )}
              <LinkContainer to="/cart" data-cy="nav-btn-cart">
                <Nav.Link>
                  <i className="fas fa-shopping-cart"></i>
                  {cartItems && cartItems.length > 0 && (
                    <div
                      className="bg-danger text-center"
                      style={{
                        borderRadius: '50%',
                        height: '18px',
                        width: '18px',
                        display: 'inline-block',
                      }}
                    >
                      <span
                        className="text-center fw-bold"
                        style={{
                          position: 'relative',
                          top: '-5px',
                          fontSize: '12px',
                        }}
                      >
                        {cartItems.length}
                      </span>
                    </div>
                  )}
                  {cartItems && cartItems.length > 0 && (
                    <>
                      <span className="fw-bold">
                        / $
                        {cartItems
                          .reduce((acc, item) => acc + item.qty * item.price, 0)
                          .toFixed(2)}
                      </span>
                      &nbsp;{' '}
                    </>
                  )}
                </Nav.Link>
              </LinkContainer>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </header>
  );
};

export default Header;
