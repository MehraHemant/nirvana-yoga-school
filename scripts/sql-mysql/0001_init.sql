-- MySQL / MariaDB schema generated from the Neon Postgres schema.
-- Apply with: npm run db:mysql:migrate
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password_hash` LONGTEXT NOT NULL,
  `role` ENUM('admin', 'editor') NOT NULL DEFAULT 'editor',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `blog_posts` (
  `id` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `title` LONGTEXT NOT NULL,
  `category` LONGTEXT NOT NULL DEFAULT '',
  `excerpt` LONGTEXT NOT NULL,
  `image` LONGTEXT NOT NULL DEFAULT '',
  `published_at` DATETIME(3) NULL,
  `content` LONGTEXT NOT NULL DEFAULT '[]',
  `body_html` LONGTEXT NULL,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `bookings` (
  `id` VARCHAR(191) NOT NULL,
  `type` ENUM('course', 'retreat', 'online') NOT NULL,
  `status` ENUM('pending_payment', 'confirmed', 'failed', 'cancelled') NOT NULL DEFAULT 'pending_payment',
  `program_slug` VARCHAR(191) NOT NULL,
  `program_title` LONGTEXT NOT NULL,
  `room_type` LONGTEXT NOT NULL,
  `batch_date` LONGTEXT NOT NULL,
  `duration` LONGTEXT NULL,
  `name` LONGTEXT NOT NULL,
  `gender` LONGTEXT NOT NULL,
  `email` LONGTEXT NOT NULL,
  `phone` LONGTEXT NOT NULL,
  `country` LONGTEXT NULL,
  `reference_code` LONGTEXT NULL,
  `hear_about` LONGTEXT NULL,
  `payment_mode` ENUM('full', 'deposit_20') NOT NULL,
  `base_price_cents` INT NOT NULL,
  `full_amount_cents` INT NOT NULL,
  `pay_now_cents` INT NOT NULL,
  `paypal_fee_cents` INT NOT NULL,
  `total_pay_now_cents` INT NOT NULL,
  `remaining_cents` INT NOT NULL,
  `promo_code` LONGTEXT NULL,
  `discount_cents` INT NOT NULL DEFAULT 0,
  `paypal_order_id` LONGTEXT NULL,
  `paypal_capture_id` LONGTEXT NULL,
  `deleted_at` DATETIME(3) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  `confirmed_at` DATETIME(3) NULL,
  `addons` LONGTEXT NOT NULL DEFAULT '[]',
  `additional_guests` LONGTEXT NOT NULL DEFAULT '[]',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `chat_conversations` (
  `id` VARCHAR(191) NOT NULL,
  `session_id` VARCHAR(191) NOT NULL,
  `admin_user_id` LONGTEXT NULL,
  `title` LONGTEXT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `chat_knowledge_pdfs` (
  `id` VARCHAR(191) NOT NULL,
  `title` LONGTEXT NOT NULL DEFAULT '',
  `filename` LONGTEXT NOT NULL,
  `storage_url` LONGTEXT NOT NULL,
  `cdn_key` LONGTEXT NULL,
  `mime` LONGTEXT NOT NULL DEFAULT 'application/pdf',
  `size_bytes` INT NOT NULL DEFAULT 0,
  `content_hash` VARCHAR(191) NULL,
  `extracted_text` LONGTEXT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `chunk_count` INT NOT NULL DEFAULT 0,
  `error_message` LONGTEXT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `chat_messages` (
  `id` VARCHAR(191) NOT NULL,
  `conversation_id` VARCHAR(191) NOT NULL,
  `role` LONGTEXT NOT NULL,
  `content` LONGTEXT NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `course_documents` (
  `id` VARCHAR(191) NOT NULL,
  `page_id` VARCHAR(191) NOT NULL,
  `document` LONGTEXT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `faqs` (
  `id` VARCHAR(191) NOT NULL,
  `question` LONGTEXT NOT NULL DEFAULT '',
  `answer` LONGTEXT NOT NULL DEFAULT '',
  `category` VARCHAR(191) NOT NULL DEFAULT 'general',
  `admin_tag` VARCHAR(191) NOT NULL DEFAULT '',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `faqs_category_check` CHECK (`category` IN ('general', 'certification', 'lodging-meals', 'travel-health'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `food_images` (
  `id` VARCHAR(191) NOT NULL,
  `food_menu_id` VARCHAR(191) NOT NULL,
  `media_image_id` VARCHAR(191) NOT NULL,
  `sort` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `food_menus` (
  `id` VARCHAR(191) NOT NULL,
  `catalog` VARCHAR(191) NOT NULL,
  `title` LONGTEXT NOT NULL DEFAULT '',
  `description` LONGTEXT NOT NULL DEFAULT '',
  `dietary_note` LONGTEXT NOT NULL DEFAULT '',
  `live` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `food_menus_catalog_check` CHECK (`catalog` IN ('course', 'retreat'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `food_points` (
  `id` VARCHAR(191) NOT NULL,
  `food_menu_id` VARCHAR(191) NOT NULL,
  `text` LONGTEXT NOT NULL DEFAULT '',
  `sort` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `global_settings` (
  `id` VARCHAR(191) NOT NULL,
  `key` VARCHAR(191) NOT NULL,
  `value` LONGTEXT NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `knowledge_base_chunks` (
  `id` VARCHAR(191) NOT NULL,
  `source_type` VARCHAR(191) NOT NULL,
  `source_id` VARCHAR(191) NULL,
  `source_path` VARCHAR(191) NULL,
  `title` LONGTEXT NOT NULL DEFAULT '',
  `content` LONGTEXT NOT NULL,
  `metadata` LONGTEXT NOT NULL DEFAULT '{}',
  `embedding` LONGTEXT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `lead_submissions` (
  `id` VARCHAR(191) NOT NULL,
  `type` ENUM('enquiry', 'contact') NOT NULL,
  `status` ENUM('new', 'read', 'replied', 'archived') NOT NULL DEFAULT 'new',
  `name` LONGTEXT NOT NULL,
  `email` LONGTEXT NOT NULL,
  `phone` LONGTEXT NULL,
  `subject` LONGTEXT NULL,
  `program` LONGTEXT NULL,
  `accommodation` LONGTEXT NULL,
  `start_date` LONGTEXT NULL,
  `message` LONGTEXT NOT NULL,
  `source` LONGTEXT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `read_at` DATETIME(3) NULL,
  `deleted_at` DATETIME(3) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `media_assets` (
  `id` VARCHAR(191) NOT NULL,
  `url` LONGTEXT NOT NULL,
  `cdn_key` VARCHAR(191) NOT NULL,
  `mime` LONGTEXT NOT NULL,
  `size_bytes` INT NOT NULL,
  `width` INT NULL,
  `height` INT NULL,
  `alt` LONGTEXT NULL,
  `caption` LONGTEXT NULL,
  `description` LONGTEXT NULL,
  `tags` LONGTEXT NOT NULL DEFAULT '[]',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `media_images` (
  `id` VARCHAR(191) NOT NULL,
  `url` VARCHAR(191) NOT NULL,
  `tag` VARCHAR(191) NOT NULL DEFAULT '',
  `title` LONGTEXT NOT NULL DEFAULT '',
  `alt` LONGTEXT NOT NULL DEFAULT '',
  `sort` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `media_videos` (
  `id` VARCHAR(191) NOT NULL,
  `url` VARCHAR(191) NOT NULL,
  `tag` VARCHAR(191) NOT NULL DEFAULT '',
  `title` LONGTEXT NOT NULL DEFAULT '',
  `alt` LONGTEXT NOT NULL DEFAULT '',
  `poster` LONGTEXT NULL,
  `sort` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `navigation_groups` (
  `id` VARCHAR(191) NOT NULL,
  `key` VARCHAR(191) NOT NULL,
  `label` LONGTEXT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `navigation_items` (
  `id` VARCHAR(191) NOT NULL,
  `group_id` VARCHAR(191) NOT NULL,
  `sort_order` INT NOT NULL,
  `item_type` ENUM('page', 'static') NOT NULL,
  `page_type` LONGTEXT NULL,
  `page_slug` VARCHAR(191) NULL,
  `href` LONGTEXT NULL,
  `label` LONGTEXT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `page_cards` (
  `id` VARCHAR(191) NOT NULL,
  `page_id` VARCHAR(191) NOT NULL,
  `sort_order` INT NOT NULL,
  `title` LONGTEXT NOT NULL,
  `description` LONGTEXT NOT NULL,
  `href` LONGTEXT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `page_date_batches` (
  `id` VARCHAR(191) NOT NULL,
  `page_id` VARCHAR(191) NOT NULL,
  `dates` LONGTEXT NOT NULL DEFAULT '',
  `spaces` LONGTEXT NOT NULL DEFAULT '',
  `status` LONGTEXT NOT NULL DEFAULT '',
  `tone` LONGTEXT NOT NULL DEFAULT 'open',
  `sort` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `page_faq_assignments` (
  `id` VARCHAR(191) NOT NULL,
  `context_type` VARCHAR(191) NOT NULL,
  `context_key` VARCHAR(191) NOT NULL,
  `faq_id` VARCHAR(191) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `extras` LONGTEXT NOT NULL DEFAULT '{}',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `page_faq_assignments_context_type_check` CHECK (`context_type` IN ('page', 'global'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `page_gallery_images` (
  `id` VARCHAR(191) NOT NULL,
  `page_id` VARCHAR(191) NOT NULL,
  `sort_order` INT NOT NULL,
  `url` LONGTEXT NOT NULL,
  `category` LONGTEXT NOT NULL DEFAULT 'general',
  `media_asset_id` VARCHAR(191) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `page_glance_items` (
  `id` VARCHAR(191) NOT NULL,
  `page_id` VARCHAR(191) NOT NULL,
  `label` LONGTEXT NOT NULL DEFAULT '',
  `value` LONGTEXT NOT NULL DEFAULT '',
  `hint` LONGTEXT NOT NULL DEFAULT '',
  `sort` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `page_highlights` (
  `id` VARCHAR(191) NOT NULL,
  `page_id` VARCHAR(191) NOT NULL,
  `sort_order` INT NOT NULL,
  `title` LONGTEXT NOT NULL,
  `description` LONGTEXT NOT NULL,
  `image` LONGTEXT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `page_packages` (
  `id` VARCHAR(191) NOT NULL,
  `page_id` VARCHAR(191) NOT NULL,
  `sort_order` INT NOT NULL,
  `title` LONGTEXT NOT NULL,
  `price` LONGTEXT NOT NULL,
  `image` LONGTEXT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `page_people` (
  `id` VARCHAR(191) NOT NULL,
  `page_id` VARCHAR(191) NOT NULL,
  `sort_order` INT NOT NULL,
  `name` LONGTEXT NOT NULL,
  `image` LONGTEXT NULL,
  `summary` LONGTEXT NULL,
  `bio` LONGTEXT NULL,
  `education` LONGTEXT NOT NULL DEFAULT '[]',
  `experience` LONGTEXT NOT NULL DEFAULT '[]',
  `expertise` LONGTEXT NOT NULL DEFAULT '[]',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `page_room_offers` (
  `id` VARCHAR(191) NOT NULL,
  `page_id` VARCHAR(191) NOT NULL,
  `room_id` VARCHAR(191) NOT NULL,
  `live` TINYINT(1) NOT NULL DEFAULT 1,
  `price` LONGTEXT NOT NULL DEFAULT '',
  `original_price` LONGTEXT NOT NULL DEFAULT '',
  `sort` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `page_section_flags` (
  `id` VARCHAR(191) NOT NULL,
  `page_id` VARCHAR(191) NOT NULL,
  `section_key` VARCHAR(191) NOT NULL,
  `live` TINYINT(1) NOT NULL DEFAULT 1,
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `page_section_flags_key_check` CHECK (`section_key` IN ('accommodation', 'food'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `page_sections` (
  `id` VARCHAR(191) NOT NULL,
  `page_id` VARCHAR(191) NOT NULL,
  `sort_order` INT NOT NULL,
  `title` LONGTEXT NOT NULL,
  `eyebrow` LONGTEXT NULL,
  `body` LONGTEXT NULL,
  `layout` LONGTEXT NOT NULL DEFAULT 'default',
  `image` LONGTEXT NULL,
  `images` LONGTEXT NOT NULL DEFAULT '[]',
  `blocks` LONGTEXT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `page_seo` (
  `page_id` VARCHAR(191) NOT NULL,
  `title` LONGTEXT NOT NULL DEFAULT '',
  `description` LONGTEXT NOT NULL DEFAULT '',
  `og_image` LONGTEXT NOT NULL DEFAULT '',
  `keywords` LONGTEXT NOT NULL DEFAULT '',
  `no_index` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`page_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `pages` (
  `id` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `type` ENUM('course', 'online', 'retreat', 'venue', 'site', 'blog') NOT NULL,
  `eyebrow` LONGTEXT NOT NULL DEFAULT '',
  `title` VARCHAR(191) NOT NULL,
  `description` LONGTEXT NOT NULL DEFAULT '',
  `image` VARCHAR(500) NOT NULL DEFAULT '',
  `fee` LONGTEXT NOT NULL DEFAULT '',
  `duration` LONGTEXT NOT NULL DEFAULT '',
  `cta_label` LONGTEXT NULL,
  `cta_href` LONGTEXT NULL,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `content_data` LONGTEXT NOT NULL DEFAULT '{}',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  `page_modules` LONGTEXT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `quiz_attempts` (
  `id` VARCHAR(191) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `completed_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `score` INT NOT NULL,
  `max_score` INT NOT NULL DEFAULT 100,
  `total_questions` INT NOT NULL DEFAULT 10,
  `correct_count` INT NULL,
  `incorrect_count` INT NULL,
  `skipped_count` INT NULL,
  `duration_ms` INT NULL,
  `answers` LONGTEXT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `quiz_questions` (
  `id` VARCHAR(191) NOT NULL,
  `prompt` LONGTEXT NOT NULL,
  `prompt_image_url` LONGTEXT NOT NULL DEFAULT '',
  `option_type` LONGTEXT NOT NULL DEFAULT 'text',
  `options` LONGTEXT NOT NULL DEFAULT '[]',
  `correct_index` INT NOT NULL,
  `explanation` LONGTEXT NOT NULL DEFAULT '',
  `active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `category` LONGTEXT NOT NULL DEFAULT 'yoga-basics',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `room_images` (
  `id` VARCHAR(191) NOT NULL,
  `room_id` VARCHAR(191) NOT NULL,
  `media_image_id` VARCHAR(191) NOT NULL,
  `sort` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `room_videos` (
  `id` VARCHAR(191) NOT NULL,
  `room_id` VARCHAR(191) NOT NULL,
  `media_video_id` VARCHAR(191) NOT NULL,
  `sort` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `rooms` (
  `id` VARCHAR(191) NOT NULL,
  `catalog` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `name` LONGTEXT NOT NULL DEFAULT '',
  `description` LONGTEXT NOT NULL DEFAULT '',
  `images` LONGTEXT NOT NULL DEFAULT '[]',
  `videos` LONGTEXT NOT NULL DEFAULT '[]',
  `sort` INT NOT NULL DEFAULT 0,
  `live` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `features` LONGTEXT NOT NULL DEFAULT '[]',
  `title` LONGTEXT NOT NULL DEFAULT '',
  `eyebrow` LONGTEXT NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  CONSTRAINT `rooms_catalog_check` CHECK (`catalog` IN ('course', 'retreat'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `section_items` (
  `id` VARCHAR(191) NOT NULL,
  `section_id` VARCHAR(191) NOT NULL,
  `sort_order` INT NOT NULL,
  `value` LONGTEXT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `section_subsections` (
  `id` VARCHAR(191) NOT NULL,
  `section_id` VARCHAR(191) NOT NULL,
  `sort_order` INT NOT NULL,
  `title` LONGTEXT NOT NULL,
  `body` LONGTEXT NULL,
  `image` LONGTEXT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `site_signup_otps` (
  `email` VARCHAR(191) NOT NULL,
  `name` LONGTEXT NOT NULL,
  `password_hash` LONGTEXT NOT NULL,
  `code_hash` LONGTEXT NOT NULL,
  `attempts` INT NOT NULL DEFAULT 0,
  `sends` INT NOT NULL DEFAULT 1,
  `expires_at` DATETIME(3) NOT NULL,
  `last_sent_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `site_users` (
  `id` VARCHAR(191) NOT NULL,
  `name` LONGTEXT NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password_hash` LONGTEXT NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `email_verified_at` DATETIME(3) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS `subsection_items` (
  `id` VARCHAR(191) NOT NULL,
  `subsection_id` VARCHAR(191) NOT NULL,
  `sort_order` INT NOT NULL,
  `value` LONGTEXT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE UNIQUE INDEX `admin_users_email_key` ON `admin_users` (`email`);
CREATE INDEX `blog_posts_published_published_at_idx` ON `blog_posts` (`published`, `published_at`);
CREATE UNIQUE INDEX `blog_posts_slug_key` ON `blog_posts` (`slug`);
CREATE INDEX `blog_posts_updated_at_idx` ON `blog_posts` (`updated_at`);
CREATE INDEX `bookings_deleted_at_idx` ON `bookings` (`deleted_at`);
CREATE INDEX `bookings_program_slug_idx` ON `bookings` (`program_slug`);
CREATE INDEX `bookings_type_status_created_at_idx` ON `bookings` (`type`, `status`, `created_at`);
CREATE INDEX `chat_conversations_session_id_idx` ON `chat_conversations` (`session_id`);
CREATE INDEX `chat_conversations_updated_at_idx` ON `chat_conversations` (`updated_at`);
CREATE INDEX `chat_knowledge_pdfs_content_hash_idx` ON `chat_knowledge_pdfs` (`content_hash`);
CREATE INDEX `chat_knowledge_pdfs_created_at_idx` ON `chat_knowledge_pdfs` (`created_at`);
CREATE INDEX `chat_knowledge_pdfs_status_idx` ON `chat_knowledge_pdfs` (`status`);
CREATE INDEX `chat_messages_conversation_id_idx` ON `chat_messages` (`conversation_id`);
CREATE INDEX `chat_messages_created_at_idx` ON `chat_messages` (`conversation_id`, `created_at`);
CREATE UNIQUE INDEX `course_documents_page_id_key` ON `course_documents` (`page_id`);
CREATE INDEX `faqs_admin_tag_idx` ON `faqs` (`admin_tag`);
CREATE INDEX `faqs_category_idx` ON `faqs` (`category`);
CREATE UNIQUE INDEX `food_images_menu_media_uidx` ON `food_images` (`food_menu_id`, `media_image_id`);
CREATE INDEX `food_images_menu_sort_idx` ON `food_images` (`food_menu_id`, `sort`);
CREATE UNIQUE INDEX `food_menus_catalog_uidx` ON `food_menus` (`catalog`);
CREATE INDEX `food_points_menu_sort_idx` ON `food_points` (`food_menu_id`, `sort`);
CREATE UNIQUE INDEX `global_settings_key_key` ON `global_settings` (`key`);
CREATE INDEX `knowledge_base_chunks_path_idx` ON `knowledge_base_chunks` (`source_path`);
CREATE INDEX `knowledge_base_chunks_source_idx` ON `knowledge_base_chunks` (`source_type`, `source_id`);
CREATE INDEX `lead_submissions_deleted_at_idx` ON `lead_submissions` (`deleted_at`);
CREATE INDEX `lead_submissions_status_created_at_idx` ON `lead_submissions` (`status`, `created_at`);
CREATE INDEX `lead_submissions_type_created_at_idx` ON `lead_submissions` (`type`, `created_at`);
CREATE INDEX `media_assets_cdn_key_idx` ON `media_assets` (`cdn_key`);
CREATE INDEX `media_assets_created_at_idx` ON `media_assets` (`created_at`);
CREATE INDEX `media_images_tag_sort_idx` ON `media_images` (`tag`, `sort`);
CREATE UNIQUE INDEX `media_images_url_uidx` ON `media_images` (`url`);
CREATE INDEX `media_videos_tag_sort_idx` ON `media_videos` (`tag`, `sort`);
CREATE UNIQUE INDEX `media_videos_url_uidx` ON `media_videos` (`url`);
CREATE UNIQUE INDEX `navigation_groups_key_key` ON `navigation_groups` (`key`);
CREATE INDEX `navigation_items_group_id_sort_order_idx` ON `navigation_items` (`group_id`, `sort_order`);
CREATE INDEX `navigation_items_page_slug_idx` ON `navigation_items` (`page_slug`);
CREATE INDEX `page_cards_page_id_sort_order_idx` ON `page_cards` (`page_id`, `sort_order`);
CREATE INDEX `page_date_batches_page_sort_idx` ON `page_date_batches` (`page_id`, `sort`);
CREATE UNIQUE INDEX `page_faq_assignments_context_faq_uidx` ON `page_faq_assignments` (`context_type`, `context_key`, `faq_id`);
CREATE INDEX `page_faq_assignments_context_sort_idx` ON `page_faq_assignments` (`context_type`, `context_key`, `sort_order`);
CREATE INDEX `page_gallery_images_page_id_sort_order_idx` ON `page_gallery_images` (`page_id`, `sort_order`);
CREATE INDEX `page_glance_items_page_sort_idx` ON `page_glance_items` (`page_id`, `sort`);
CREATE INDEX `page_highlights_page_id_sort_order_idx` ON `page_highlights` (`page_id`, `sort_order`);
CREATE INDEX `page_packages_page_id_sort_order_idx` ON `page_packages` (`page_id`, `sort_order`);
CREATE INDEX `page_people_page_id_sort_order_idx` ON `page_people` (`page_id`, `sort_order`);
CREATE INDEX `page_room_offers_page_live_idx` ON `page_room_offers` (`page_id`, `live`);
CREATE UNIQUE INDEX `page_room_offers_page_room_uidx` ON `page_room_offers` (`page_id`, `room_id`);
CREATE INDEX `page_room_offers_room_idx` ON `page_room_offers` (`room_id`);
CREATE UNIQUE INDEX `page_section_flags_page_key_uidx` ON `page_section_flags` (`page_id`, `section_key`);
CREATE INDEX `page_sections_page_id_sort_order_idx` ON `page_sections` (`page_id`, `sort_order`);
CREATE UNIQUE INDEX `pages_slug_key` ON `pages` (`slug`);
CREATE INDEX `pages_type_published_idx` ON `pages` (`type`, `published`);
CREATE INDEX `pages_type_title_idx` ON `pages` (`type`, `title`);
CREATE INDEX `pages_updated_at_idx` ON `pages` (`updated_at`);
CREATE INDEX `quiz_attempts_user_completed_idx` ON `quiz_attempts` (`user_id`, `completed_at`);
CREATE INDEX `quiz_questions_sort_idx` ON `quiz_questions` (`sort_order`);
CREATE UNIQUE INDEX `room_images_room_media_uidx` ON `room_images` (`room_id`, `media_image_id`);
CREATE INDEX `room_images_room_sort_idx` ON `room_images` (`room_id`, `sort`);
CREATE UNIQUE INDEX `room_videos_room_media_uidx` ON `room_videos` (`room_id`, `media_video_id`);
CREATE INDEX `room_videos_room_sort_idx` ON `room_videos` (`room_id`, `sort`);
CREATE INDEX `rooms_catalog_live_idx` ON `rooms` (`catalog`, `live`);
CREATE UNIQUE INDEX `rooms_catalog_slug_uidx` ON `rooms` (`catalog`, `slug`);
CREATE INDEX `rooms_catalog_sort_idx` ON `rooms` (`catalog`, `sort`);
CREATE INDEX `section_items_section_id_sort_order_idx` ON `section_items` (`section_id`, `sort_order`);
CREATE INDEX `section_subsections_section_id_sort_order_idx` ON `section_subsections` (`section_id`, `sort_order`);
CREATE UNIQUE INDEX `site_users_email_key` ON `site_users` (`email`);
CREATE INDEX `subsection_items_subsection_id_sort_order_idx` ON `subsection_items` (`subsection_id`, `sort_order`);

ALTER TABLE `chat_messages` ADD CONSTRAINT `chat_messages_conversation_id_fkey` FOREIGN KEY (`conversation_id`) REFERENCES `chat_conversations` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `course_documents` ADD CONSTRAINT `course_documents_page_id_fkey` FOREIGN KEY (`page_id`) REFERENCES `pages` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `food_images` ADD CONSTRAINT `food_images_media_fkey` FOREIGN KEY (`media_image_id`) REFERENCES `media_images` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `food_images` ADD CONSTRAINT `food_images_menu_fkey` FOREIGN KEY (`food_menu_id`) REFERENCES `food_menus` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `food_points` ADD CONSTRAINT `food_points_menu_fkey` FOREIGN KEY (`food_menu_id`) REFERENCES `food_menus` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `navigation_items` ADD CONSTRAINT `navigation_items_group_id_fkey` FOREIGN KEY (`group_id`) REFERENCES `navigation_groups` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `page_cards` ADD CONSTRAINT `page_cards_page_id_fkey` FOREIGN KEY (`page_id`) REFERENCES `pages` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `page_date_batches` ADD CONSTRAINT `page_date_batches_page_fkey` FOREIGN KEY (`page_id`) REFERENCES `pages` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `page_faq_assignments` ADD CONSTRAINT `page_faq_assignments_faq_id_fkey` FOREIGN KEY (`faq_id`) REFERENCES `faqs` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `page_gallery_images` ADD CONSTRAINT `page_gallery_images_media_asset_id_fkey` FOREIGN KEY (`media_asset_id`) REFERENCES `media_assets` (`id`) ON UPDATE CASCADE ON DELETE SET NULL;
ALTER TABLE `page_gallery_images` ADD CONSTRAINT `page_gallery_images_page_id_fkey` FOREIGN KEY (`page_id`) REFERENCES `pages` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `page_glance_items` ADD CONSTRAINT `page_glance_items_page_fkey` FOREIGN KEY (`page_id`) REFERENCES `pages` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `page_highlights` ADD CONSTRAINT `page_highlights_page_id_fkey` FOREIGN KEY (`page_id`) REFERENCES `pages` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `page_packages` ADD CONSTRAINT `page_packages_page_id_fkey` FOREIGN KEY (`page_id`) REFERENCES `pages` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `page_people` ADD CONSTRAINT `page_people_page_id_fkey` FOREIGN KEY (`page_id`) REFERENCES `pages` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `page_room_offers` ADD CONSTRAINT `page_room_offers_page_fkey` FOREIGN KEY (`page_id`) REFERENCES `pages` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `page_room_offers` ADD CONSTRAINT `page_room_offers_room_fkey` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `page_section_flags` ADD CONSTRAINT `page_section_flags_page_fkey` FOREIGN KEY (`page_id`) REFERENCES `pages` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `page_sections` ADD CONSTRAINT `page_sections_page_id_fkey` FOREIGN KEY (`page_id`) REFERENCES `pages` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `page_seo` ADD CONSTRAINT `page_seo_page_id_fkey` FOREIGN KEY (`page_id`) REFERENCES `pages` (`id`) ON DELETE CASCADE;
ALTER TABLE `room_images` ADD CONSTRAINT `room_images_media_fkey` FOREIGN KEY (`media_image_id`) REFERENCES `media_images` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `room_images` ADD CONSTRAINT `room_images_room_fkey` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `room_videos` ADD CONSTRAINT `room_videos_media_fkey` FOREIGN KEY (`media_video_id`) REFERENCES `media_videos` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `room_videos` ADD CONSTRAINT `room_videos_room_fkey` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `section_items` ADD CONSTRAINT `section_items_section_id_fkey` FOREIGN KEY (`section_id`) REFERENCES `page_sections` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `section_subsections` ADD CONSTRAINT `section_subsections_section_id_fkey` FOREIGN KEY (`section_id`) REFERENCES `page_sections` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `subsection_items` ADD CONSTRAINT `subsection_items_subsection_id_fkey` FOREIGN KEY (`subsection_id`) REFERENCES `section_subsections` (`id`) ON UPDATE CASCADE ON DELETE CASCADE;

SET FOREIGN_KEY_CHECKS = 1;
