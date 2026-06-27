import React from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useI18n } from '../i18n/I18nProvider';

const Authenticity = () => {
  const { t } = useI18n();

  return (
    <Row className="bg-light p-4 text-dark">
      <Col className="text-center">
        <h4>{t('home.authenticityTitle')}</h4>
        <LinkContainer to="/authenticity">
          <Button variant="outline-warning" className="fw-bold">
            {t('home.buyAuthentic')} &nbsp;
            <i
              className="fas fa-caret-right"
              style={{
                position: 'relative',
                top: '2px',
                fontSize: '20px',
              }}
            ></i>
          </Button>
        </LinkContainer>
      </Col>
    </Row>
  );
};

export default Authenticity;
