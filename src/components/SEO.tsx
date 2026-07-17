import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  type?: string;
  name?: string;
  image?: string;
  url?: string;
}

export default function SEO({
  title = 'Aura Garments - Premium Clothing',
  description = 'Premium quality modern apparel designed for everyday aesthetic and comfort.',
  type = 'website',
  name = 'Aura Garments',
  image = 'https://images.unsplash.com/photo-1594938298598-c11ad1fca48c?auto=format&fit=crop&w=1200&q=80',
  url = 'https://auragarments.com',
}: SEOProps) {
  return (
    <Helmet>
      {/* Standard metadata tags */}
      <title>{title}</title>
      <meta name='description' content={description} />
      
      {/* Open Graph / Facebook */}
      <meta property='og:type' content={type} />
      <meta property='og:title' content={title} />
      <meta property='og:description' content={description} />
      <meta property='og:site_name' content={name} />
      {image && <meta property='og:image' content={image} />}
      {url && <meta property='og:url' content={url} />}
      
      {/* Twitter */}
      <meta name='twitter:creator' content={name} />
      <meta name='twitter:card' content='summary_large_image' />
      <meta name='twitter:title' content={title} />
      <meta name='twitter:description' content={description} />
      {image && <meta name='twitter:image' content={image} />}
    </Helmet>
  );
}
