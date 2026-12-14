insert into public.foods_cl (name, serving_label, serving_grams, kcal_100g, cho_100g, pro_100g, fat_100g, fiber_100g, verified_decreto_977)
values
  ('Pan Marraqueta / Batido', '1 unidad', 100, 270, 56.0, 8.5, 1.2, 2.8, true),
  ('Pan Hallulla', '1 unidad', 100, 305, 58.0, 8.0, 4.5, 2.4, true),
  ('Avena tradicional en hojuelas', '1/2 taza seca', 45, 379, 66.3, 13.2, 6.5, 10.1, true),
  ('Arroz blanco cocido', '1 taza', 160, 130, 28.0, 2.7, 0.3, 0.4, true),
  ('Pechuga de pollo cocida / plancha', '1 filete', 150, 165, 0.0, 31.0, 3.6, 0.0, true),
  ('Palta Hass chilena', '1/2 unidad', 75, 160, 8.5, 2.0, 14.7, 6.7, true),
  ('Cazuela de vacuno casera', '1 plato hondo', 450, 91, 9.3, 6.2, 3.1, 1.4, true),
  ('Charquicán tradicional casero', '1 plato', 380, 116, 14.2, 5.8, 3.9, 2.6, true)
on conflict do nothing;
