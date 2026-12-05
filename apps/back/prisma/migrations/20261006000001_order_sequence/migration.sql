-- CreateSequence order_number_seq para numeración única, creciente y con soporte a saltos (T-011, DT-003, PA-009)
CREATE SEQUENCE IF NOT EXISTS "order_number_seq";

-- Inicializar la secuencia considerando los pedidos existentes
DO $$
DECLARE
  max_num INTEGER;
BEGIN
  SELECT COALESCE(MAX(NULLIF(regexp_replace("orderNumber", '[^0-9]', '', 'g'), '')::INTEGER), 0)
  INTO max_num
  FROM "orders";

  IF max_num > 0 THEN
    PERFORM setval('order_number_seq', max_num, true);
  END IF;
END $$;

-- Función generadora de número de pedido con formato #0001 (visible y único)
CREATE OR REPLACE FUNCTION generate_next_order_number() RETURNS TEXT AS $$
BEGIN
  RETURN '#' || LPAD(nextval('order_number_seq')::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;
