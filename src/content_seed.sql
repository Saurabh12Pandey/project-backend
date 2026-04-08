-- ============================================================
-- TechniPlast Real Content Seed (FIXED IMAGE URLs)
-- Extracts all content from techniplast.in
-- Run: Get-Content src\content_seed.sql | mysql -u root techniplast_db
-- ============================================================
USE techniplast_db;

-- ─── Global Settings ──────────────────────────────────────────
INSERT INTO global_settings (setting_key, setting_value, setting_type, description)
VALUES
  ('company_phone',    '+91 - 7496900143',                                                                     'string', 'Company phone number'),
  ('company_email',    'sales1@techniplast.in',                                                                 'string', 'Company email address'),
  ('company_address',  'Plot No. 206, Phase - IV, Sec - 57, HSIIDC, Kundli Industrial Area, Sonipat, Haryana Pin 131028', 'string', 'Corporate office address'),
  ('company_brochure', 'https://techniplast.in/wp-content/uploads/2025/04/COMPANY-PROFILE_TECHNIPLAST-25.11.2024-compressed_compressed.pdf', 'string', 'Company profile brochure PDF URL'),
  ('company_whatsapp', 'https://wa.me/917496900143',                                                           'string', 'WhatsApp contact link'),
  ('footer_tagline',   'Techni Plast is into plastic packaging solutions since last 20 years. We are specialized in customization of cosmetic packaging. Pioneers in quality & on time delivery.', 'string', 'Footer brand description')
ON DUPLICATE KEY UPDATE
  setting_value = VALUES(setting_value);

-- ─── Product Categories (FIXED URLs) ──────────────────────────
INSERT INTO product_categories (name, slug, description, image_url, display_order, status)
VALUES
  ('Perfume Caps',           'perfume-caps',              'Premium perfume cap solutions crafted with precision and elegance for cosmetic brands.',          'https://techniplast.in/wp-content/uploads/2025/03/image-6-1-compressed.jpg',    1, 'active'),
  ('Aerosol Caps',           'deo-caps',                  'High-quality aerosol and deo caps designed for a secure and stylish fit.',                        'https://techniplast.in/wp-content/uploads/2025/03/image-10-compressed.jpg',    2, 'active'),
  ('Pocket Perfume',         'pocket-perfume-containers', 'Compact and elegant pocket perfume containers for on-the-go luxury.',                             'https://techniplast.in/wp-content/uploads/2025/03/imgpsh_fullsize_anim-19-1-compressed-1536x1023.jpg',  3, 'active'),
  ('Car Perfume',            'car-perfume-container',     'Stylish car perfume containers that elevate your driving experience.',                            'https://techniplast.in/wp-content/uploads/2025/03/0S2A2165-compressed-1536x1024.jpg',     4, 'active'),
  ('Pump & Collar',          'pump-collar',               'Precision-engineered pump and collar assemblies for dispensing applications.',                    'https://techniplast.in/wp-content/uploads/2025/03/image-9-compressed.jpg',     5, 'active'),
  ('Personal Care',          'personal-kitt',             'Complete personal care packaging kits combining functionality and aesthetics.',                   'https://techniplast.in/wp-content/uploads/2025/03/image-8-compressed.jpg',   6, 'active'),
  ('Pen Sprayer',            'pen-sprayer',               'Innovative pen-style sprayer packaging, perfect for travel-friendly perfume applications.',       'https://techniplast.in/wp-content/uploads/2025/03/imgpsh_fullsize_anim-18-1-compressed-1536x1023.jpg',     7, 'active')
ON DUPLICATE KEY UPDATE
  description   = VALUES(description),
  image_url     = VALUES(image_url),
  display_order = VALUES(display_order),
  status        = VALUES(status);

-- ─── Events (FIXED URLs) ─────────────────────
INSERT INTO events (title, slug, description, featured_image, event_date, location, status)
VALUES
  (
    'BEAUTY WORLD MIDDLE EAST 2022',
    'beauty-world-middle-east-2022',
    '<p>Techni Plast participated in Beauty World Middle East 2022 in Dubai, showcasing our premium cosmetic and perfume packaging solutions to an international audience.</p>',
    'https://techniplast.in/wp-content/uploads/2025/02/BEAUTY-WORLD-2022DUBAI-1536x864.jpeg',
    '2022-05-30',
    'Dubai, UAE',
    'completed'
  ),
  (
    'INDIAN AEROSOLS EXPO DELHI 2023',
    'indian-aerosols-expo-delhi-2023',
    '<p>Techni Plast was proud to participate in the Indian Aerosols Expo held in Delhi, 2023.</p>',
    'https://techniplast.in/wp-content/uploads/2025/02/INDIAN-AROSOL-EXP.2023DELHI-1536x1152.jpeg',
    '2023-09-15',
    'Delhi, India',
    'completed'
  ),
  (
    'CMPL EXPO MUMBAI 2023',
    'cmpl-expo-mumbai-2023',
    '<p>Techni Plast participated in the CMPL Expo 2023 in Mumbai, one of India''s premier events for the cosmetic industry.</p>',
    'https://techniplast.in/wp-content/uploads/2025/05/CMPL-2023-MUMBAI-1536x1041.jpeg',
    '2023-11-20',
    'Mumbai, India',
    'completed'
  )
ON DUPLICATE KEY UPDATE
  description    = VALUES(description),
  featured_image = VALUES(featured_image),
  event_date     = VALUES(event_date),
  location       = VALUES(location),
  status         = VALUES(status);

-- ─── HOME PAGE ────────────────────────────────────────────────
SET @home_content = JSON_OBJECT(
  'sections', JSON_ARRAY(
    JSON_OBJECT(
      'id', 'sec-hero',
      'type', 'HeroSection',
      'visible', true,
      'data', JSON_OBJECT(
        'title', 'Packaging with\nExcellence',
        'subtitle', 'Techni Plast stands at the forefront of premium packaging solutions for cosmetics and perfumes, delivering unmatched craftsmanship and technical expertise.',
        'button1Text', 'Learn More',
        'button1Link', '/products',
        'button2Text', 'Download Brochure',
        'button2Link', 'https://techniplast.in/wp-content/uploads/2025/04/COMPANY-PROFILE_TECHNIPLAST-25.11.2024-compressed_compressed.pdf',
        'bgImage', 'https://techniplast.in/wp-content/uploads/2025/02/aboutimage.jpg'
      )
    ),
    JSON_OBJECT(
      'id', 'sec-about',
      'type', 'AboutSection',
      'visible', true,
      'data', JSON_OBJECT(
        'subtitle', 'About Us',
        'title', 'Innovative Packaging Solutions for Cosmetic and Perfume Brands',
        'description1', 'At Techni Plast, we specialize in crafting high-quality cosmetic and perfume packaging that elevates your brand.',
        'description2', 'Partner with Techni Plast to transform your packaging into a symbol of elegance.',
        'image', 'https://techniplast.in/wp-content/uploads/2025/02/aboutimage.jpg',
        'buttonText', 'Learn More',
        'buttonLink', '/about-us'
      )
    ),
    JSON_OBJECT(
      'id', 'sec-products',
      'type', 'ProductsSection',
      'visible', true,
      'data', JSON_OBJECT()
    ),
    JSON_OBJECT(
      'id', 'sec-usp',
      'type', 'USPSection',
      'visible', true,
      'data', JSON_OBJECT(
        'subtitle', 'Key USP''s',
        'title', 'We Give Standard Product A\nNew Direction',
        'usps', JSON_ARRAY(
          JSON_OBJECT('number','1','title','Wide Product Range','description','We bring to you the Widest range of premium cosmetic and perfume packages.'),
          JSON_OBJECT('number','2','title','Quality Assurance','description','We offer the best craftsmanship and packaging solutions.'),
          JSON_OBJECT('number','3','title','On time Delivery','description','Satisfaction through prompt deliveries.')
        )
      )
    ),
    JSON_OBJECT(
      'id', 'sec-events',
      'type', 'EventsSection',
      'visible', true,
      'data', JSON_OBJECT(
        'subtitle', 'Events',
        'title', 'Techni Plast News Center',
        'viewAllLink', '/events'
      )
    ),
    JSON_OBJECT(
      'id', 'sec-blog',
      'type', 'BlogSection',
      'visible', true,
      'data', JSON_OBJECT()
    ),
    JSON_OBJECT(
      'id', 'sec-partners',
      'type', 'PartnersSection',
      'visible', true,
      'data', JSON_OBJECT(
        'subtitle', 'Our Partners',
        'title', 'Working Together To Grow',
        'description', 'Brands that had their branding reinforced by our cosmetic and perfume packaging solutions.',
        'logos', JSON_ARRAY(
          'https://techniplast.in/wp-content/uploads/2025/02/image-98.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-97.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-96.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-95.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-94.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-93.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-92.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-91.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-90.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-89.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-88.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-87.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-86.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-85.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-84.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-83.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-82.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-81.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-80.png',
          'https://techniplast.in/wp-content/uploads/2025/02/image-79.png'
        )
      )
    ),
    JSON_OBJECT(
      'id', 'sec-faq',
      'type', 'FAQSection',
      'visible', true,
      'data', JSON_OBJECT()
    ),
    JSON_OBJECT(
      'id', 'sec-cta',
      'type', 'CTASection',
      'visible', true,
      'data', JSON_OBJECT(
        'title', 'Let''s Talk About your perfume cap need & challenges',
        'phone', '+91 – 7496900143',
        'email', 'sales1@techniplast.in',
        'button1Text', 'Contact Us',
        'button1Link', 'https://wa.me/917496900143',
        'button2Text', 'Download Brochure',
        'button2Link', 'https://techniplast.in/wp-content/uploads/2025/04/COMPANY-PROFILE_TECHNIPLAST-25.11.2024-compressed_compressed.pdf'
      )
    )
  )
);

-- Update Home Page
UPDATE pages SET content = @home_content WHERE slug = 'home';

-- ─── ABOUT PAGE ───────────────────────────────────────────────
SET @about_content = JSON_OBJECT(
  'sections', JSON_ARRAY(
    JSON_OBJECT(
      'id', 'sec-about-hero',
      'type', 'AboutHeroSection',
      'visible', true,
      'data', JSON_OBJECT('title', 'About Us')
    ),
    JSON_OBJECT(
      'id', 'sec-about-main',
      'type', 'AboutMainSection',
      'visible', true,
      'data', JSON_OBJECT(
        'description1', 'At Techni Plast, we craft high-quality packaging solutions tailored for the cosmetic industry.',
        'description2', 'By combining advanced manufacturing techniques with a commitment to excellence.',
        'image', 'https://techniplast.in/wp-content/uploads/2025/02/aboutimage.jpg',
        'name', 'Mr Pankaj Jain',
        'role', 'Managing Director'
      )
    ),
    JSON_OBJECT(
      'id', 'sec-about-mission',
      'type', 'AboutMissionVision',
      'visible', true,
      'data', JSON_OBJECT(
        'image', 'https://techniplast.in/wp-content/uploads/2025/02/aboutimage.jpg',
        'missionTitle', 'Mission',
        'missionDesc', 'Techni Plast is committed to redefining packaging excellence.',
        'visionTitle', 'Vision',
        'visionDesc', 'Our vision is to be the preferred global partner for premium cosmetic packaging.'
      )
    ),
    JSON_OBJECT(
      'id', 'sec-about-timeline',
      'type', 'AboutTimeline',
      'visible', true,
      'data', JSON_OBJECT(
        'subtitle', 'A Legacy of Growth and Perfection',
        'title', 'Shaping the Future of Packaging',
        'timelineItems', JSON_ARRAY(
          JSON_OBJECT('year','2003','title','A Vision Takes Shape','description','Began operations with a single injection molding machine.','active',false),
          JSON_OBJECT('year','2006','title','Engineering Excellence','description','Established a modern tool room.','active',false),
          JSON_OBJECT('year','2010','title','Innovation in Motion','description','Added blow molding technology.','active',true),
          JSON_OBJECT('year','2013','title','Scaling for Success','description','Set up a new manufacturing facility in Kundli.','active',false),
          JSON_OBJECT('year','2020','title','A Stronger Foundation','description','Grew to 35 molding machines.','active',false),
          JSON_OBJECT('year','2023','title','Pioneering the Next Era','description','Established an advanced UV metallizing plant.','active',false)
        )
      )
    ),
    JSON_OBJECT(
      'id', 'sec-about-qa',
      'type', 'AboutQualityAssurance',
      'visible', true,
      'data', JSON_OBJECT(
        'subtitle', 'Our Quality Assurance',
        'title', 'Commitment to Excellence in Every Step',
        'point1Title', 'Commitment to Zero Defects',
        'point1Desc', 'We aim at a zero defect process in every step.',
        'point2Title', 'Advanced Quality Management System',
        'point2Desc', 'We are managing all operations with an overall management system.'
      )
    )
  )
);

-- Update About Page
UPDATE pages SET content = @about_content WHERE slug = 'about';

-- ─── INFRASTRUCTURE PAGE ──────────────────────────────────────
SET @infra_content = JSON_OBJECT(
  'sections', JSON_ARRAY(
    JSON_OBJECT(
      'id', 'sec-infra-hero',
      'type', 'InfrastructureHeroSection',
      'visible', true,
      'data', JSON_OBJECT('title', 'Infrastructure')
    ),
    JSON_OBJECT(
      'id', 'sec-infra-intro',
      'type', 'InfrastructureIntroSection',
      'visible', true,
      'data', JSON_OBJECT(
        'title', 'World-Class Manufacturing Facility',
        'description', 'Techni Plast''s state-of-the-art manufacturing facility is designed to deliver high-performance packaging solutions.'
      )
    ),
    JSON_OBJECT(
      'id', 'sec-infra-views',
      'type', 'InfrastructureViewsSection',
      'visible', true,
      'data', JSON_OBJECT(
        'factoryViews', JSON_ARRAY(
          JSON_OBJECT(
            'title', 'Factory View',
            'description', 'Step inside Techni Plast''s advanced manufacturing space, spread across 95,000 sq. ft.',
            'image', 'https://techniplast.in/wp-content/uploads/2025/02/d.jpg',
            'reverse', false
          ),
          JSON_OBJECT(
            'title', 'Injection Molding Machine Area',
            'description', 'Equipped with a high-capacity in-house tool room.',
            'image', 'https://techniplast.in/wp-content/uploads/2025/02/image-3.jpg',
            'reverse', true
          ),
          JSON_OBJECT(
            'title', 'In-house Tool Room',
            'description', 'We proudly house India''s first UV metallizing plant.',
            'image', 'https://techniplast.in/wp-content/uploads/2025/02/image-4.jpg',
            'reverse', false
          ),
          JSON_OBJECT(
            'title', 'UV Metallizing Plant',
            'description', 'Cleanliness and control define our quality promise.',
            'image', 'https://techniplast.in/wp-content/uploads/2025/02/image-5.jpg',
            'reverse', true
          )
        )
      )
    )
  )
);

-- Update Infrastructure Page
UPDATE pages SET content = @infra_content WHERE slug = 'infrastructure';

SELECT 'Content seed updated with CORRECT image URLs!' AS result;
