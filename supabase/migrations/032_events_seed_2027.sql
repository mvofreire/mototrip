-- 032: First events (2027, northern Portugal and Galicia)
--
-- Source: docs/eventos/ (spreadsheet with every candidate). Only events with a
-- published 2027 date are here, plus Portugal de Lés-a-Lés, whose start town
-- is known but not the day. None was confirmed with its organizer yet, so all
-- are 'announced' or 'tba'. Coordinates are the town centre.
-- Safe to run again: existing slugs are left as they are.

INSERT INTO public.events
  (slug, title, description, translations, type, starts_on, ends_on, date_status, location, province,
   country, region, latitude, longitude, organizer, official_url, source_name, source_url, status)
VALUES
  ('motococido-lalin', 'Motococido Lalín', NULL, '{}'::jsonb, 'rally', '2027-02-20'::date, '2027-02-21'::date, 'announced', 'Lalín', 'Pontevedra', 'ES', 'Galiza', 42.661, -8.113, NULL, NULL, 'Motoclub Motrix', 'https://www.motoclubmotrix.org/concentraciones/2856-motococido-lalin', 'published'),
  ('freestyle-world-tour-ourense', 'Freestyle World Tour Ourense', NULL, '{}'::jsonb, 'show', '2027-02-20'::date, '2027-02-20'::date, 'announced', 'Ourense', 'Ourense', 'ES', 'Galiza', 42.336, -7.864, NULL, NULL, 'Kando Riders', 'https://www.kandoriders.es/agenda/?e=freestyle-world-tour-ourense-espectaculo-de-freestyle-motocross-2027', 'published'),
  ('concentracao-ruta-n-634-mondonedo', 'Concentração Ruta N-634', NULL, '{}'::jsonb, 'rally', '2027-02-26'::date, '2027-02-28'::date, 'announced', 'Mondoñedo', 'Lugo', 'ES', 'Galiza', 43.428, -7.364, NULL, NULL, 'Motoclub Motrix', 'https://www.motoclubmotrix.org/concentraciones/46-xxxvi-concentracion-mototuristica-ruta-n-634', 'published'),
  ('adventure-galicia', 'Adventure Galicia', 'Raid de navegação fora de estrada em moto, com base em A Estrada.', '{"en": {"description": "Off-road motorcycle navigation raid based in A Estrada."}, "es": {"description": "Raid de navegación fuera de asfalto en moto, con base en A Estrada."}, "fr": {"description": "Raid moto de navigation tout-terrain, basé à A Estrada."}, "de": {"description": "Offroad-Navigationsraid für Motorräder mit Basis in A Estrada."}}'::jsonb, 'offroad', '2027-04-11'::date, '2027-04-17'::date, 'announced', 'A Estrada', 'Pontevedra', 'ES', 'Galiza', 42.689, -8.49, 'Road Book Galicia, SL', 'https://adventuregalicia.com/', 'EventoMotor', 'https://www.eventomotor.com/evento/adventure-galicia-2027-04-11', 'published'),
  ('concentracao-motos-valadouro', 'Concentração de Motos Valadouro', NULL, '{}'::jsonb, 'rally', '2027-04-30'::date, '2027-05-02'::date, 'announced', 'Ferreira do Valadouro', 'Lugo', 'ES', 'Galiza', 43.552, -7.44, NULL, NULL, 'Motoclub Motrix', 'https://www.motoclubmotrix.org/concentraciones/278-xxx-concentracion-de-motos-valadouro', 'published'),
  ('aniversario-moto-clube-os-bravos', 'Aniversário do Moto Clube Os Bravos', NULL, '{}'::jsonb, 'anniversary', '2027-05-02'::date, '2027-05-02'::date, 'announced', 'Lobão, Santa Maria da Feira', 'Aveiro', 'PT', 'Norte', 40.97, -8.49, 'Moto Clube Os Bravos', NULL, 'Motard FM', 'https://motardfm.org/concentracoes/2-de-maio-3o-aniversario-do-moto-clube-os-bravos-lobao-santa-maria-da-feira/', 'published'),
  ('concentracao-a-carroula', 'Concentração A Carroula', NULL, '{}'::jsonb, 'rally', '2027-05-08'::date, '2027-05-09'::date, 'announced', 'Castro Riberas de Lea', 'Lugo', 'ES', 'Galiza', 43.156, -7.49, NULL, NULL, 'Motoclub Motrix', 'https://www.motoclubmotrix.org/concentraciones/3572-concentracion-motera-a-carroula', 'published'),
  ('copa-de-espana-trial-clasicas-arteixo', 'Copa de España de Trial Clásicas', NULL, '{}'::jsonb, 'competition', '2027-05-08'::date, '2027-05-09'::date, 'announced', 'Arteixo', 'A Coruña', 'ES', 'Galiza', 43.304, -8.508, NULL, NULL, 'EventoMotor', 'https://www.eventomotor.com/evento/copa-de-espana-de-trial-clasicas-arteixo-2027-05-08', 'published'),
  ('grupo-motard-os-feras-moncao', 'Grupo Motard Os Feras', NULL, '{}'::jsonb, 'rally', '2027-05-14'::date, '2027-05-15'::date, 'announced', 'Monção', 'Viana do Castelo', 'PT', 'Norte', 42.078, -8.481, 'Grupo Motard Os Feras', NULL, 'Motard FM', 'https://motardfm.org/calendario/', 'published'),
  ('campeonato-de-espana-motocross-lugo', 'Campeonato de España de Motocross', NULL, '{}'::jsonb, 'competition', '2027-05-15'::date, '2027-05-16'::date, 'announced', 'Lugo', 'Lugo', 'ES', 'Galiza', 43.012, -7.556, NULL, NULL, 'EventoMotor', 'https://www.eventomotor.com/evento/ce-motocross-lugo-2027-05-15', 'published'),
  ('campeonato-de-espana-enduro-panton', 'Campeonato de España de Enduro', NULL, '{}'::jsonb, 'competition', '2027-06-05'::date, '2027-06-06'::date, 'announced', 'Pantón', 'Lugo', 'ES', 'Galiza', 42.511, -7.602, NULL, NULL, 'EventoMotor', 'https://www.eventomotor.com/evento/campeonato-de-espana-de-enduro-panton-2027-06-05', 'published'),
  ('atlantic-ride-galicia', 'Atlantic Ride Galicia', 'Primeira edição de um desafio de mototurismo com partida e chegada em Rois. Em dezembro de 2026, as inscrições estavam fechadas, com lista de espera.', '{"en": {"description": "First edition of a motorcycle touring challenge starting and finishing in Rois. In December 2026 registration was closed, with a waiting list."}, "es": {"description": "Primera edición de un reto de mototurismo con salida y llegada en Rois. En diciembre de 2026 las inscripciones estaban cerradas, con lista de espera."}, "fr": {"description": "Première édition d''un défi de moto-tourisme avec départ et arrivée à Rois. En décembre 2026, les inscriptions étaient closes, avec liste d''attente."}, "de": {"description": "Erste Ausgabe einer Motorrad-Touring-Challenge mit Start und Ziel in Rois. Im Dezember 2026 war die Anmeldung geschlossen, mit Warteliste."}}'::jsonb, 'touring', '2027-06-11'::date, '2027-06-12'::date, 'announced', 'Rois', 'A Coruña', 'ES', 'Galiza', 42.764, -8.688, 'Atlantic Ride Galicia', 'https://atlanticridegalicia.com/', 'EventoMotor', 'https://www.eventomotor.com/evento/atlantic-ride-galicia-2027-06-11', 'published'),
  ('concentracao-ribadeo', 'Concentração de Ribadeo', NULL, '{}'::jsonb, 'rally', '2027-06-25'::date, '2027-06-27'::date, 'announced', 'Ribadeo', 'Lugo', 'ES', 'Galiza', 43.537, -7.041, 'Motoclub Al Corte', NULL, 'Motoclub Motrix', 'https://www.motoclubmotrix.org/concentraciones/3485-xiv-concentracion-motera-ribadeo', 'published'),
  ('campeonato-da-europa-trial-manzaneda', 'Campeonato da Europa de Trial', NULL, '{}'::jsonb, 'competition', '2027-07-10'::date, '2027-07-11'::date, 'announced', 'Manzaneda', 'Ourense', 'ES', 'Galiza', 42.31, -7.234, NULL, NULL, 'Kando Riders', 'https://www.kandoriders.es/agenda/?e=campeonato-de-europa-de-trial-prueba-de-espana-manzaneda-2027', 'published'),
  ('concentracao-a-rosa-dos-ventos', 'Concentração A Rosa dos Ventos', NULL, '{}'::jsonb, 'rally', '2027-07-16'::date, '2027-07-18'::date, 'announced', 'Poio', 'Pontevedra', 'ES', 'Galiza', 42.448, -8.688, NULL, NULL, 'Motoclub Motrix', 'https://www.motoclubmotrix.org/concentraciones/924-xv-concentracion-motera-a-rosa-dos-ventos', 'published'),
  ('concentracao-moto-clube-de-lousada', 'Concentração do Moto Clube de Lousada', NULL, '{}'::jsonb, 'rally', '2027-07-16'::date, '2027-07-18'::date, 'announced', 'Lousada', 'Porto', 'PT', 'Norte', 41.278, -8.283, 'Moto Clube de Lousada', NULL, 'Motard FM', 'https://motardfm.org/calendario/', 'published'),
  ('concentracao-moto-clube-vila-flor', 'Moto Clube Vila Flor', NULL, '{}'::jsonb, 'rally', '2027-07-16'::date, '2027-07-18'::date, 'announced', 'Vila Flor', 'Bragança', 'PT', 'Norte', 41.307, -7.153, 'Moto Clube Vila Flor', NULL, 'Motard FM', 'https://motardfm.org/calendario/', 'published'),
  ('grupo-motard-os-amigos-binantes', 'Grupo Motard Os Amigos Binantes', NULL, '{}'::jsonb, 'rally', '2027-07-16'::date, '2027-07-18'::date, 'announced', 'Faia, Sernancelhe', 'Viseu', 'PT', 'Norte', 40.916, -7.523, 'Grupo Motard Os Amigos Binantes', NULL, 'Motard FM', 'https://motardfm.org/calendario/', 'published'),
  ('motoclub-abutres-do-douro-sendim', 'Motoclub Abutres do Douro', NULL, '{}'::jsonb, 'rally', '2027-07-23'::date, '2027-07-25'::date, 'announced', 'Sendim, Miranda do Douro', 'Bragança', 'PT', 'Norte', 41.387, -6.427, 'Motoclub Abutres do Douro', NULL, 'Motard FM', 'https://motardfm.org/calendario/', 'published'),
  ('moto-clube-nine-famalicao', 'Moto Clube Nine', NULL, '{}'::jsonb, 'rally', '2027-07-30'::date, '2027-07-31'::date, 'announced', 'Vila Nova de Famalicão', 'Braga', 'PT', 'Norte', 41.408, -8.519, 'Moto Clube Nine', NULL, 'Motard FM', 'https://motardfm.org/calendario/', 'published'),
  ('grupo-motard-vilar-de-mouros', 'Grupo Motard Vilar de Mouros', NULL, '{}'::jsonb, 'rally', '2027-08-20'::date, '2027-08-22'::date, 'announced', 'Vilar de Mouros, Caminha', 'Viana do Castelo', 'PT', 'Norte', 41.887, -8.79, 'Grupo Motard Vilar de Mouros', NULL, 'Motard FM', 'https://motardfm.org/calendario/', 'published'),
  ('convivio-moto-clube-paivense', 'Convívio do Moto Clube Paivense', NULL, '{}'::jsonb, 'meetup', '2027-10-02'::date, '2027-10-02'::date, 'announced', 'Castelo de Paiva', 'Aveiro', 'PT', 'Norte', 41.041, -8.271, 'Moto Clube Paivense', NULL, 'Motard FM', 'https://motardfm.org/calendario/', 'published'),
  ('portugal-de-les-a-les', '29.º Portugal de Lés-a-Lés: partida de Vizela', 'O maior passeio de mototurismo do país parte de Vizela em 2027. A Câmara Municipal já anunciou a partida da 29.ª edição; falta conhecer o dia.', '{"en": {"description": "The country''s biggest motorcycle touring event starts from Vizela in 2027. The town council has announced the start of the 29th edition; the day is still to be announced."}, "es": {"description": "El mayor evento de mototurismo del país sale de Vizela en 2027. El ayuntamiento ya anunció la salida de la 29.ª edición; falta conocer el día."}, "fr": {"description": "Le plus grand événement de moto-tourisme du pays partira de Vizela en 2027. La mairie a annoncé le départ de la 29e édition ; le jour reste à confirmer."}, "de": {"description": "Das größte Motorrad-Touring-Event des Landes startet 2027 in Vizela. Die Stadt hat den Start der 29. Ausgabe angekündigt; der Tag steht noch nicht fest."}}'::jsonb, 'touring', NULL::date, NULL::date, 'tba', 'Vizela', 'Braga', 'PT', 'Norte', 41.383, -8.308, 'Federação de Motociclismo de Portugal', NULL, 'Câmara Municipal de Vizela', 'https://www.cm-vizela.pt/vizela-sera-o-epicentro-do-mototurismo-nacional-concelho-acolhe-chegada-do-portugal-de-les-a-les-em-2026-e-partida-em-2027/', 'published')
ON CONFLICT (slug) DO NOTHING;

-- Routes that pass within about 70 km of each event, nearest first
INSERT INTO public.event_routes (event_id, route_id, sort_order)
SELECT e.id, r.id, v.sort_order
FROM (VALUES
  ('freestyle-world-tour-ourense', 'alto-minho-ponte-de-lima-soajo-lindoso', 0),
  ('freestyle-world-tour-ourense', 'cascatas-do-geres-portela-do-homem-leonte-geres-fecha-de-barjas', 1),
  ('freestyle-world-tour-ourense', 'peneda-geres-braga-canicada-geres', 2),
  ('concentracao-ruta-n-634-mondonedo', 'serra-da-capelada-cedeira-santo-andre-de-teixido-cabo-ortegal', 0),
  ('concentracao-motos-valadouro', 'serra-da-capelada-cedeira-santo-andre-de-teixido-cabo-ortegal', 0),
  ('aniversario-moto-clube-os-bravos', 'douro-pela-n222-gaia-castelo-de-paiva-resende-regua', 0),
  ('aniversario-moto-clube-os-bravos', 'serra-da-freita-arouca-frecha-da-mizarela-cascata-da-cabreia-sever-do-vouga', 1),
  ('aniversario-moto-clube-os-bravos', 'serra-do-marao-amarante-vila-real-pela-estrada-antiga', 2),
  ('copa-de-espana-trial-clasicas-arteixo', 'serra-da-capelada-cedeira-santo-andre-de-teixido-cabo-ortegal', 0),
  ('grupo-motard-os-feras-moncao', 'alto-minho-ponte-de-lima-soajo-lindoso', 0),
  ('grupo-motard-os-feras-moncao', 'n305-n13-serreleis-caminha', 1),
  ('grupo-motard-os-feras-moncao', 'caminha-caminha-parada-para-o-fino-e-cigarro-viana-do-castelo', 2),
  ('concentracao-ribadeo', 'serra-da-capelada-cedeira-santo-andre-de-teixido-cabo-ortegal', 0),
  ('campeonato-da-europa-trial-manzaneda', 'montesinho-braganca-franca-rio-de-onor', 0),
  ('campeonato-da-europa-trial-manzaneda', 'nacional-2-chaves-faro', 1),
  ('concentracao-a-rosa-dos-ventos', 'n305-n13-serreleis-caminha', 0),
  ('concentracao-a-rosa-dos-ventos', 'caminha-caminha-parada-para-o-fino-e-cigarro-viana-do-castelo', 1),
  ('concentracao-a-rosa-dos-ventos', 'alto-minho-ponte-de-lima-soajo-lindoso', 2),
  ('concentracao-moto-clube-de-lousada', 'serra-do-marao-amarante-vila-real-pela-estrada-antiga', 0),
  ('concentracao-moto-clube-de-lousada', 'douro-pela-n222-gaia-castelo-de-paiva-resende-regua', 1),
  ('concentracao-moto-clube-de-lousada', 'fisgas-de-ermelo-mondim-de-basto-ermelo-lamas-de-olo-vila-real', 2),
  ('concentracao-moto-clube-vila-flor', 'n222-peso-da-regua-pinhao-sao-joao-da-pesqueira', 0),
  ('concentracao-moto-clube-vila-flor', 'douro-internacional-miranda-do-douro-barca-dalva', 1),
  ('concentracao-moto-clube-vila-flor', 'nacional-2-chaves-faro', 2),
  ('grupo-motard-os-amigos-binantes', 'n222-peso-da-regua-pinhao-sao-joao-da-pesqueira', 0),
  ('grupo-motard-os-amigos-binantes', 'nacional-2-chaves-faro', 1),
  ('grupo-motard-os-amigos-binantes', 'douro-pela-n222-gaia-castelo-de-paiva-resende-regua', 2),
  ('motoclub-abutres-do-douro-sendim', 'douro-internacional-miranda-do-douro-barca-dalva', 0),
  ('motoclub-abutres-do-douro-sendim', 'montesinho-braganca-franca-rio-de-onor', 1),
  ('moto-clube-nine-famalicao', 'peneda-geres-braga-canicada-geres', 0),
  ('moto-clube-nine-famalicao', 'alto-minho-ponte-de-lima-soajo-lindoso', 1),
  ('moto-clube-nine-famalicao', 'n305-n13-serreleis-caminha', 2),
  ('grupo-motard-vilar-de-mouros', 'n305-n13-serreleis-caminha', 0),
  ('grupo-motard-vilar-de-mouros', 'caminha-caminha-parada-para-o-fino-e-cigarro-viana-do-castelo', 1),
  ('grupo-motard-vilar-de-mouros', 'alto-minho-ponte-de-lima-soajo-lindoso', 2),
  ('convivio-moto-clube-paivense', 'douro-pela-n222-gaia-castelo-de-paiva-resende-regua', 0),
  ('convivio-moto-clube-paivense', 'serra-da-freita-arouca-frecha-da-mizarela-cascata-da-cabreia-sever-do-vouga', 1),
  ('convivio-moto-clube-paivense', 'serra-do-marao-amarante-vila-real-pela-estrada-antiga', 2),
  ('portugal-de-les-a-les', 'peneda-geres-braga-canicada-geres', 0),
  ('portugal-de-les-a-les', 'serra-do-marao-amarante-vila-real-pela-estrada-antiga', 1),
  ('portugal-de-les-a-les', 'fisgas-de-ermelo-mondim-de-basto-ermelo-lamas-de-olo-vila-real', 2)
) AS v(event_slug, route_slug, sort_order)
JOIN public.events e ON e.slug = v.event_slug
JOIN public.routes r ON r.slug = v.route_slug
ON CONFLICT (event_id, route_id) DO NOTHING;
