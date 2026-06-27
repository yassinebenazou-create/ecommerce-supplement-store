import React from 'react';
import { Col, Container, Row } from 'react-bootstrap';

const Footer = () => {
  return (
    <footer className="site-footer">
      <Container className="py-5">
        <Row className="g-4">
          <Col lg={6}>
            <div className="site-footer-brand">aloev-yassine</div>
            <div className="site-footer-socials">
              <a
                href="https://www.facebook.com/profile.php?id=100075906982295"
                target="_blank"
                rel="noreferrer"
                className="site-footer-social site-footer-facebook"
                aria-label="Facebook"
              >
                <i className="fab fa-facebook-f"></i>
              </a>
              <a
                href="https://wa.me/212702736293"
                target="_blank"
                rel="noreferrer"
                className="site-footer-social site-footer-whatsapp"
                aria-label="WhatsApp"
              >
                <i className="fab fa-whatsapp"></i>
              </a>
              <a
                href="https://www.instagram.com/yxinn_e?igsh=bjkzd2IyeG9seGM="
                target="_blank"
                rel="noreferrer"
                className="site-footer-social site-footer-instagram"
                aria-label="Instagram"
              >
                <i className="fab fa-instagram"></i>
              </a>
            </div>
            <p className="site-footer-copy mb-2">
              Copyright &copy; aloev-yassine 2026. All rights reserved.
            </p>
            <p className="site-footer-text mb-0">
              Contact us on WhatsApp: <strong>0702736293</strong>
            </p>
          </Col>

          <Col lg={6}>
            <h5 className="site-footer-title">Follow Us</h5>
            <div className="site-footer-links">
              <a
                href="https://www.facebook.com/profile.php?id=100075906982295"
                target="_blank"
                rel="noreferrer"
              >
                Facebook
              </a>
              <a
                href="https://wa.me/212702736293"
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>
              <a
                href="https://www.instagram.com/yxinn_e?igsh=bjkzd2IyeG9seGM="
                target="_blank"
                rel="noreferrer"
              >
                Instagram
              </a>
            </div>
            <p className="site-footer-text mt-4 mb-0">
              Simple supplements shopping with direct contact on social media.
            </p>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
