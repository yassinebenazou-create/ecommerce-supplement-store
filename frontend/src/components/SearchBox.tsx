import React, { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider';

const SearchBox = () => {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const { t } = useI18n();

  const submitHandler = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/search/${keyword}`);
    } else {
      navigate('/');
    }
  };

  return (
    <Form onSubmit={submitHandler} className="d-flex ">
      <Form.Control
        type="text"
        name="q"
        onChange={(e) => setKeyword(e.target.value)}
        placeholder={t('search.placeholder')}
        className="mr-sm-2 ml-sm-5 me-2"
      />
      <Button type="submit" variant="outline-success">
        {t('search.button')}
      </Button>
    </Form>
  );
};

export default SearchBox;
