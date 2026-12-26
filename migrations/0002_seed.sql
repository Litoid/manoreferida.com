-- ManoReferida® Milestone 2 Idempotent Seed Migration (migrations/0002_seed.sql)
PRAGMA foreign_keys = ON;

INSERT OR IGNORE INTO users (id, email, full_name, initials, avatar_accent, account_mode, plan_tier, city, neighborhood, email_confirmed)
VALUES
  ('u-demo-family', 'demo@manoreferida.com', 'Familia Maldonado', 'FM', '#4F46E5', 'hiring', 'free', 'Quito · Cumbayá', 'Cumbayá', 1),
  ('u-mario', 'mario@manoreferida.com', 'Mario Andrade', 'MA', '#2A4365', 'working', 'worker_pro', 'Quito · Cumbayá', 'Cumbayá', 1),
  ('u-ana', 'ana@manoreferida.com', 'Ana Lucía Paredes', 'AP', '#5B2147', 'working', 'worker_pro', 'Quito · Cumbayá', 'La Primavera', 1),
  ('u-carmen', 'carmen@manoreferida.com', 'Carmen Rosa Vélez', 'CV', '#134E4A', 'working', 'free', 'Guayaquil · Samborondón', 'Samborondón', 1),
  ('u-jorge', 'jorge@manoreferida.com', 'Jorge Luis Cevallos', 'JC', '#3F4B18', 'working', 'worker_pro', 'Miami · Doral', 'Doral', 1),
  ('u-roberto', 'roberto@manoreferida.com', 'Roberto Méndez', 'RM', '#7C2D12', 'working', 'worker_pro', 'CDMX · Roma Norte', 'Roma Norte', 1),
  ('u-diego', 'diego@manoreferida.com', 'Diego Salazar', 'DS', '#1E3A8A', 'working', 'free', 'Bogotá · Chapinero', 'Chapinero', 1);

INSERT OR IGNORE INTO worker_profiles (
  id, user_id, username, full_name, initials, avatar_accent, headline, bio,
  primary_category, city, neighborhood, member_since_year, years_experience,
  id_verified, selfie_video_verified, intro_video_duration_sec, intro_video_summary,
  available_today, is_pro, referrals_count, completed_jobs, response_time_text,
  skill_tags_json, whatsapp_number, base_rate_usd, base_rate_basis,
  search_keywords_json, promoted_pitch
) VALUES
  (
    'w-mario', 'u-mario', 'mario-andrade', 'Mario Andrade', 'MA', '#2A4365',
    'Maestro albañil · Cocinas, humedad y cerámica',
    '14 años remodelando cocinas, corrigiendo filtraciones de humedad y colocando porcelanato sin polvo excesivo.',
    'Albañilería', 'Quito · Cumbayá', 'Cumbayá', 2024, 14, 1, 1, 26,
    '«Hola, soy Mario. En este video te muestro mi equipo para picar sin polvo y cómo entrego tu cocina o baño sellado y limpio cada tarde.»',
    1, 1, 14, 48, 'Responde en ~25 min',
    '["Remodelación cocina","Control de humedad","Porcelanato","Deja limpio","Puntual"]',
    '593991234501', 45, 'day',
    '["cocina","albanil","albañil","humedad","bano","baño","ceramica","filtracion","remodelacion"]',
    'Mario Andrade puede arreglar tu cocina esta semana'
  ),
  (
    'w-ana', 'u-ana', 'ana-paredes', 'Ana Lucía Paredes', 'AP', '#5B2147',
    'Niñera con formación en pedagogía infantil y primeros auxilios',
    'Licenciada en educación inicial. Actividades sensoriales, apoyo con tareas, juego sin pantallas y rutinas de sueño.',
    'Niñera y Pedagogía', 'Quito · Cumbayá', 'La Primavera', 2024, 7, 1, 1, 29,
    '«Hola papás, soy Ana Lucía. Les cuento en 29 segundos cómo organizo una tarde sin pantallas con niños de 1 a 8 años.»',
    1, 1, 11, 36, 'Responde en ~15 min',
    '["Pedagogía infantil","Primeros auxilios","Sin pantallas","Ayuda tareas","Bilingüe básico"]',
    '593991234502', 9, 'hour',
    '["ninera","niñera","pedagogia","pedagogía","bebe","bebé","cuidado","tareas","ninos","niños"]',
    'Ana Lucía (Pedagogía infantil) tiene tardes libres cerca de ti'
  ),
  (
    'w-carmen', 'u-carmen', 'carmen-velez', 'Carmen Rosa Vélez', 'CV', '#134E4A',
    'Limpieza profunda del hogar + cocina casera saludable',
    'Limpieza detallada del hogar y comida casera saludable lista para 3 días con productos seguros para mascotas y niños.',
    'Empleada Doméstica y Cocina', 'Guayaquil · Samborondón', 'Samborondón', 2025, 9, 1, 1, 22,
    '«Hola, soy Carmen. Te muestro cómo organizo mi jornada de 6 horas para dejar la casa limpia y almuerzos listos.»',
    1, 0, 9, 42, 'Responde en ~30 min',
    '["Cocina saludable","Limpieza profunda","Loncheras","Planchado","Apto mascotas"]',
    '593991234503', 35, 'day',
    '["empleada","limpieza","cocina","aseo","planchado","comida","domestica","doméstica"]',
    'Carmen Rosa deja tu casa impecable y con comida casera lista'
  ),
  (
    'w-jorge', 'u-jorge', 'jorge-cevallos', 'Jorge Luis Cevallos', 'JC', '#3F4B18',
    'Carpintero ebanista · Closets, puertas y repisas a medida',
    'Reparación de bisagras, puertas hinchadas por humedad, closets empotrados y escritorios de madera sólida.',
    'Carpintería', 'Miami · Doral', 'Doral', 2024, 12, 1, 1, 24,
    '«Soy Jorge, carpintero en Doral. Trabajo madera sólida y melamina hidrófuga.»',
    0, 1, 16, 61, 'Responde en ~40 min',
    '["Closets a medida","Reparación puertas","Madera sólida","Cocinas","Garantía escrita"]',
    '13055550194', 55, 'hour',
    '["carpintero","madera","closet","puerta","mueble","repisa","cocina","bisagra"]',
    'Jorge Luis repara closets y puertas a medida en Doral'
  ),
  (
    'w-roberto', 'u-roberto', 'roberto-mendez', 'Roberto Méndez', 'RM', '#7C2D12',
    'Pintor residencial limpio · Interiores, fachadas y sellado',
    'Protección total de pisos y muebles antes de pintar. Pintura antihongos, empaste liso y entrega rápida.',
    'Pintura', 'CDMX · Roma Norte', 'Roma Norte', 2025, 10, 1, 1, 20,
    '«Hola, soy Roberto. Mira cómo encintamos cada habitación antes de pintar sin manchas.»',
    1, 1, 12, 39, 'Responde en ~20 min',
    '["Cero manchas","Antihongos","Empaste liso","Fachadas","Trae escaleras"]',
    '525512345609', 40, 'day',
    '["pintor","pintura","pared","techo","humedad","empaste","fachada","cuarto"]',
    'Roberto Méndez pinta tu apartamento sin manchas ni olor fuerte'
  ),
  (
    'w-diego', 'u-diego', 'diego-salazar', 'Diego Salazar', 'DS', '#1E3A8A',
    'Plomero y electricista certificado · Urgencias y fugas',
    'Detección de fugas sin romper toda la pared, tableros eléctricos, duchas y griferías.',
    'Plomería y Electricidad', 'Bogotá · Chapinero', 'Chapinero', 2024, 11, 1, 1, 25,
    '«Hola, soy Diego. Atiendo fugas, cortos eléctricos e instalaciones seguras.»',
    1, 0, 19, 74, 'Responde en ~10 min',
    '["Urgencias 24h","Fugas","Tableros eléctricos","Grifería","Certificado"]',
    '573001234567', 28, 'hour',
    '["plomero","electricista","fuga","tuberia","agua","corto","luz","lampara","grifo"]',
    'Diego Salazar resuelve fugas e instalaciones eléctricas hoy'
  );

INSERT OR IGNORE INTO before_after_pairs (
  id, worker_id, title, description, before_label, after_label,
  before_gradient, after_gradient, before_tags_json, after_tags_json, duration_text
) VALUES
  ('ba-mario-1', 'w-mario', 'Cocina con humedad y mesón fisurado', 'Impermeabilización completa de pared, cerámica rectificada y mesón de cuarzo.', 'Antes · Pared con moho y baldosa suelta', 'Después · Impermeabilizado y porcelanato mate', 'linear-gradient(135deg, #2B2420 0%, #44372E 100%)', 'linear-gradient(135deg, #16302B 0%, #24574A 100%)', '["Humedad","Mesón dañado"]', '["Sellado 100%","4 días"]', '4 días'),
  ('ba-mario-2', 'w-mario', 'Remodelación ducha principal', 'Cambio de tubería oculta, nivelación de piso y nicho empotrado.', 'Antes · Filtración hacia el primer piso', 'Después · Ducha estanca y nicho LED', 'linear-gradient(135deg, #252830 0%, #3A3F4B 100%)', 'linear-gradient(135deg, #142A3E 0%, #215173 100%)', '["Gotera","Juntas negras"]', '["Estanco","Porcelanato"]', '3 días'),
  ('ba-ana-1', 'w-ana', 'Rincón de lectura y rutina sin pantallas', 'Organización de materiales Montessori y calendario visual semanal.', 'Antes · Tardes de TV y tareas incompletas', 'Después · Rutina lúdica + lectura diaria', 'linear-gradient(135deg, #2E2330 0%, #4A334B 100%)', 'linear-gradient(135deg, #1F3530 0%, #2D6154 100%)', '["Desorden","Pantallas"]', '["Montessori","Tareas listas"]', '2 semanas'),
  ('ba-carmen-1', 'w-carmen', 'Despensa y cocina familiar en 1 jornada', 'Desengrase de campana, organización y meal prep de 4 almuerzos caseros.', 'Antes · Grasa acumulada y despensa sin orden', 'Después · Cocina brillante + meal prep', 'linear-gradient(135deg, #2D2620 0%, #4A3A2B 100%)', 'linear-gradient(135deg, #12332F 0%, #1F5B53 100%)', '["Desorden","Campana"]', '["Impecable","4 almuerzos"]', '6 horas');

INSERT OR IGNORE INTO referrals (id, worker_id, family_name, neighborhood, comment, verified_hire, tags_json)
VALUES
  ('r-m1', 'w-mario', 'Familia Salazar Gómez', 'Cumbayá', 'Quitó la humedad de la cocina que dos contratistas no pudieron resolver. Llegó puntual y dejó todo barrido cada día.', 1, '["Puntual","Deja limpio","Cocina"]'),
  ('r-a1', 'w-ana', 'Eduardo y Mónica M.', 'Cumbayá', 'Nuestros hijos la adoran. Hace manualidades reales, cocina snacks saludables y nos manda resumen breve de la tarde.', 1, '["Pedagogía infantil","Sin pantallas","Confiable"]'),
  ('r-c1', 'w-carmen', 'Sofía Benítez', 'Samborondón', 'Va cada martes y viernes. La casa queda oliendo limpio y además cocina delicioso sin exceso de aceite.', 1, '["Cocina saludable","Puntual"]');

INSERT OR IGNORE INTO listings (
  id, slug, listing_type, owner_user_id, worker_id, title, summary, body_text,
  category, city, neighborhood, posted_by_name, posted_by_initials,
  price_from_usd, budget_min_usd, budget_max_usd, pay_basis,
  schedule_text, urgency_text, delivery_text, deadline_text,
  source, email_confirmed, available_today, is_pro, applicants_count, tags_json, created_at
) VALUES
  ('t-1', 'reparacion-humedad-y-pintura-cocina-cumbaya', 'task', 'u-demo-family', NULL,
   'Corregir humedad en pared de cocina y pintar con antihongos',
   'Mancha de humedad cerca del fregadero (aprox. 2m²): raspar, impermeabilizar, resanar y pintar toda la cocina.',
   'Buscamos un maestro albañil o pintor con experiencia real en control de humedad interior en Cumbayá.',
   'Albañilería', 'Quito · Cumbayá', 'Cumbayá', 'Familia Maldonado', 'FM',
   NULL, 160, 240, 'project', '2 días hábiles', 'Esta semana', NULL, 'Cierra en 3 días',
   'manoreferida', 1, 1, 0, 4, '["Humedad","Antihongos","Cocina"]', datetime('now', '-18 hours')),
  ('t-2', 'ninera-pedagogia-tardes-lunes-a-jueves-cumbaya', 'task', 'u-demo-family', NULL,
   'Niñera con nociones de pedagogía para 2 niños (4 y 7 años)',
   'Apoyo lunes a jueves 2:30pm–6:30pm para acompañar tareas, lectura y juego creativo sin pantallas.',
   'Buscamos una persona cálida, proactiva y con formación o experiencia real en pedagogía infantil.',
   'Niñera y Pedagogía', 'Quito · Cumbayá', 'La Primavera', 'Andrea y Carlos V.', 'AC',
   NULL, 420, 520, 'month', '16 hrs/semana', 'Próximos 7 días', NULL, 'Inicio inmediato',
   'manoreferida', 1, 1, 0, 7, '["Sin pantallas","Tareas","Primeros auxilios"]', datetime('now', '-6 hours')),
  ('s-1', 'remodelacion-cocinas-y-control-humedad-mario', 'service', 'u-mario', 'w-mario',
   'Remodelación de cocinas, control de humedad y porcelanato',
   'Elimino filtraciones desde la raíz, nivelo paredes e instalo cerámica o porcelanato con limpieza diaria.',
   'Ideal para familias que quieren arreglar una pared dañada o renovar su cocina sin costos de constructora.',
   'Albañilería', 'Quito · Cumbayá', 'Cumbayá', NULL, NULL,
   45, NULL, NULL, 'day', NULL, NULL, 'Disponible esta semana', NULL,
   'manoreferida', 1, 1, 1, 0, '["Humedad","Cocinas","Porcelanato","Sin intermediarios"]', datetime('now', '-6 hours')),
  ('s-2', 'cuidado-infantil-pedagogia-y-tareas-ana', 'service', 'u-ana', 'w-ana',
   'Niñera con pedagogía infantil · Tardes sin pantallas',
   'Acompañamiento educativo, lectura, actividades Montessori y apoyo con tareas escolares.',
   'Brindo tranquilidad real a padres ocupados con rutinas claras y cero pantallas.',
   'Niñera y Pedagogía', 'Quito · Cumbayá', 'La Primavera', NULL, NULL,
   9, NULL, NULL, 'hour', NULL, NULL, 'Prueba de 2h disponible', NULL,
   'manoreferida', 1, 1, 1, 0, '["Pedagogía","Primeros auxilios","Sin pantallas"]', datetime('now', '-48 hours')),
  ('s-3', 'limpieza-profunda-y-cocina-casera-carmen', 'service', 'u-carmen', 'w-carmen',
   'Limpieza profunda + cocina casera saludable para tu familia',
   'Jornada de 6 horas: casa impecable y almuerzos saludables listos para calentar en la semana.',
   'Delega en una sola visita el aseo detallado y el meal prep casero.',
   'Empleada Doméstica y Cocina', 'Guayaquil · Samborondón', 'Samborondón', NULL, NULL,
   35, NULL, NULL, 'day', NULL, NULL, 'Martes y viernes libres', NULL,
   'manoreferida', 1, 1, 0, 0, '["Cocina saludable","Limpieza profunda","Planchado"]', datetime('now', '-72 hours'));

INSERT OR IGNORE INTO deals (
  id, user_id, listing_id, worker_id, title, counterparty_name, category, city, rate_text, status, kind, target_path
) VALUES
  ('deal-1', 'u-demo-family', 't-1', 'w-mario', 'Corregir humedad en pared de cocina y pintar con antihongos', 'Mario Andrade', 'Albañilería', 'Quito · Cumbayá', '$180 /trabajo', 'interviews', 'service_inquiry', '/u/mario-andrade'),
  ('deal-2', 'u-demo-family', 't-2', 'w-ana', 'Niñera con nociones de pedagogía para 2 niños (4 y 7 años)', 'Ana Lucía Paredes', 'Niñera y Pedagogía', 'Quito · Cumbayá', '$9 /hora', 'applied', 'task_application', '/u/ana-paredes');
