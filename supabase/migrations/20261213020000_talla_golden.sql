-- La talla más grande pasa a llamarse GOLDEN (referencia: un golden retriever), según la guía de tallas de la marca.
-- Los pedidos antiguos (order_items.size) conservan el texto con que se compraron.
alter table public.product_variants drop constraint if exists product_variants_size_check;
update public.product_variants set size = 'GOLDEN' where size = 'XXXL';
alter table public.product_variants add constraint product_variants_size_check
  check (size in ('XS', 'S', 'M', 'L', 'XL', 'XXL', 'GOLDEN'));
