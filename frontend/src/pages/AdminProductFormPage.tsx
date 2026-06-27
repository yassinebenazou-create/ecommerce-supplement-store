import React, { useEffect } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import Meta from '../components/Meta';
import { useToast } from '../components/ToastProvider';
import { useI18n } from '../i18n/I18nProvider';
import {
  useCreateProductMutation,
  useFetchProductDetailQuery,
  useUpdateProductMutation,
  useUploadProductImageMutation,
} from '../features/product/productApiSlice';

type ProductFormValues = {
  name: string;
  brand: string;
  category: string;
  price: number;
  countInStock: number;
  image: string;
  description: string;
};

const AdminProductFormPage = () => {
  const params = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t } = useI18n();
  const productId = params.id || '';
  const isEditMode = Boolean(productId);

  const { data, isLoading, isError, error } = useFetchProductDetailQuery(
    productId,
    { skip: !isEditMode }
  );
  const [createProduct, createState] = useCreateProductMutation();
  const [updateProduct, updateState] = useUpdateProductMutation();
  const [uploadProductImage, uploadState] = useUploadProductImageMutation();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ProductFormValues>({
    defaultValues: {
      name: '',
      brand: '',
      category: '',
      price: 0,
      countInStock: 0,
      image: '',
      description: '',
    },
  });

  useEffect(() => {
    if (data) {
      reset({
        name: data.name,
        brand: data.brand,
        category: data.category,
        price: data.price,
        countInStock: data.countInStock,
        image: data.image,
        description: data.description,
      });
    }
  }, [data, reset]);

  const submitHandler = async (values: ProductFormValues) => {
    const imagePath = values.image.trim();

    if (/^[a-zA-Z]:\\/.test(imagePath)) {
      showToast({
        title: 'Invalid image path',
        message:
          'Do not save a local Downloads path. Use the Upload image button and wait until the field becomes /uploads/...',
        variant: 'danger',
      });
      return;
    }

    try {
      if (isEditMode) {
        await updateProduct({
          id: productId,
          ...values,
          image: imagePath,
        }).unwrap();
        showToast({
          title: 'Product updated',
          message: `${values.name} was updated successfully.`,
        });
      } else {
        await createProduct({ ...values, image: imagePath }).unwrap();
        showToast({
          title: 'Product created',
          message: `${values.name} is now live in the catalog.`,
        });
      }

      navigate('/admin/products');
    } catch (requestError) {
      console.error(requestError);
      showToast({
        title: 'Save failed',
        message: 'The product could not be saved.',
        variant: 'danger',
      });
    }
  };

  const uploadFileHandler = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const formData = new FormData();
    formData.append('image', file);
    setValue('image', '', { shouldDirty: true });

    try {
      const imagePath = await uploadProductImage(formData).unwrap();
      setValue('image', imagePath, { shouldDirty: true });
      showToast({
        title: 'Image uploaded',
        message: `Uploaded successfully: ${imagePath}`,
      });
    } catch (uploadError) {
      console.error(uploadError);
      showToast({
        title: 'Upload failed',
        message: 'The image could not be uploaded.',
        variant: 'danger',
      });
    }
  };

  if (isEditMode && isLoading) {
    return <Loader />;
  }

  if (isEditMode && isError) {
    return <ErrorMessage error={error} />;
  }

  return (
    <>
      <Meta
        title={
          isEditMode
            ? 'aloev-yassine Admin Edit Product'
            : 'aloev-yassine Admin New Product'
        }
      />

      <section className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <p className="admin-eyebrow">{t('admin.catalogEditor')}</p>
            <h2>
              {isEditMode ? t('admin.editProduct') : t('admin.createProduct')}
            </h2>
          </div>
          <Link to="/admin/products" className="admin-secondary-link">
            {t('admin.backToProducts')}
          </Link>
        </div>

        <Form onSubmit={handleSubmit(submitHandler)}>
          <Row>
            <Col md={8}>
              <Form.Group className="mb-3">
                <Form.Label>{t('admin.productName')}</Form.Label>
                <Form.Control
                  {...register('name', { required: 'Name is required' })}
                />
                <small className="text-danger">{errors.name?.message}</small>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>{t('admin.description')}</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={6}
                  {...register('description', {
                    required: 'Description is required',
                  })}
                />
                <small className="text-danger">
                  {errors.description?.message}
                </small>
              </Form.Group>
            </Col>

            <Col md={4}>
              <div className="admin-form-card">
                <Form.Group className="mb-3">
                  <Form.Label>{t('admin.brand')}</Form.Label>
                  <Form.Control
                    {...register('brand', { required: 'Brand is required' })}
                  />
                  <small className="text-danger">{errors.brand?.message}</small>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t('admin.category')}</Form.Label>
                  <Form.Control
                    {...register('category', {
                      required: 'Category is required',
                    })}
                  />
                  <small className="text-danger">
                    {errors.category?.message}
                  </small>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t('admin.price')}</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    {...register('price', {
                      required: 'Price is required',
                      valueAsNumber: true,
                    })}
                  />
                  <small className="text-danger">{errors.price?.message}</small>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t('admin.stock')}</Form.Label>
                  <Form.Control
                    type="number"
                    {...register('countInStock', {
                      required: 'Stock is required',
                      valueAsNumber: true,
                    })}
                  />
                  <small className="text-danger">
                    {errors.countInStock?.message}
                  </small>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t('admin.imagePath')}</Form.Label>
                  <Form.Control
                    {...register('image', { required: 'Image is required' })}
                  />
                  <small className="text-danger">{errors.image?.message}</small>
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>{t('admin.uploadImage')}</Form.Label>
                  <Form.Control
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={uploadFileHandler}
                  />
                  {uploadState.isLoading && <Loader />}
                  {uploadState.error && <ErrorMessage error={uploadState.error} />}
                </Form.Group>

                {(createState.error || updateState.error) && (
                  <ErrorMessage error={createState.error || updateState.error} />
                )}

                <Button
                  type="submit"
                  className="w-100"
                  disabled={createState.isLoading || updateState.isLoading}
                >
                  {isEditMode
                    ? t('admin.saveChanges')
                    : t('admin.createProductButton')}
                </Button>
              </div>
            </Col>
          </Row>
        </Form>
      </section>
    </>
  );
};

export default AdminProductFormPage;
