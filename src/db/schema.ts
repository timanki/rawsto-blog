import {
	integer,
	primaryKey,
	sqliteTable,
	text,
	uniqueIndex,
	index,
	type AnySQLiteColumn
} from 'drizzle-orm/sqlite-core';

// D1 / SQLite schema for the blog CMS (PRD §7). Timestamps are integer epoch milliseconds.

export const languages = sqliteTable('languages', {
	id: text('id').primaryKey(),
	code: text('code').notNull().unique(),
	name: text('name').notNull(),
	nativeName: text('native_name').notNull(),
	isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
	isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
	createdAt: integer('created_at').notNull(),
	updatedAt: integer('updated_at').notNull()
});

export const users = sqliteTable('users', {
	id: text('id').primaryKey(),
	name: text('name').notNull(),
	email: text('email').notNull().unique(),
	passwordHash: text('password_hash').notNull(),
	role: text('role', { enum: ['admin', 'editor', 'author'] })
		.notNull()
		.default('admin'),
	isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
	createdAt: integer('created_at').notNull(),
	updatedAt: integer('updated_at').notNull()
});

export const sessions = sqliteTable(
	'sessions',
	{
		id: text('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		tokenHash: text('token_hash').notNull().unique(),
		csrfToken: text('csrf_token').notNull(),
		expiresAt: integer('expires_at').notNull(),
		createdAt: integer('created_at').notNull()
	},
	(t) => [index('sessions_user_idx').on(t.userId), index('sessions_expires_idx').on(t.expiresAt)]
);

export const loginAttempts = sqliteTable(
	'login_attempts',
	{
		id: text('id').primaryKey(),
		identifier: text('identifier').notNull(),
		attemptedAt: integer('attempted_at').notNull()
	},
	(t) => [index('login_attempts_identifier_idx').on(t.identifier, t.attemptedAt)]
);

export const media = sqliteTable('media', {
	id: text('id').primaryKey(),
	objectKey: text('object_key').notNull().unique(),
	originalFilename: text('original_filename').notNull(),
	mimeType: text('mime_type').notNull(),
	fileSize: integer('file_size').notNull(),
	width: integer('width'),
	height: integer('height'),
	altText: text('alt_text').notNull().default(''),
	uploadedBy: text('uploaded_by').references(() => users.id, { onDelete: 'set null' }),
	createdAt: integer('created_at').notNull()
});

export const posts = sqliteTable('posts', {
	id: text('id').primaryKey(),
	authorId: text('author_id').references(() => users.id, { onDelete: 'set null' }),
	/** Stable key used for curated related-post relations (optional). */
	relationKey: text('relation_key'),
	createdAt: integer('created_at').notNull(),
	updatedAt: integer('updated_at').notNull()
});

export const postTranslations = sqliteTable(
	'post_translations',
	{
		id: text('id').primaryKey(),
		postId: text('post_id')
			.notNull()
			.references(() => posts.id, { onDelete: 'cascade' }),
		languageId: text('language_id')
			.notNull()
			.references(() => languages.id, { onDelete: 'restrict' }),
		title: text('title').notNull(),
		slug: text('slug').notNull(),
		excerpt: text('excerpt').notNull().default(''),
		content: text('content').notNull().default(''),
		status: text('status', { enum: ['draft', 'published', 'scheduled'] })
			.notNull()
			.default('draft'),
		featuredMediaId: text('featured_media_id').references(() => media.id, {
			onDelete: 'set null'
		}),
		/** Per-language alt text for the featured image; falls back to the media library alt. */
		featuredAlt: text('featured_alt'),
		metaTitle: text('meta_title'),
		metaDescription: text('meta_description'),
		canonicalUrl: text('canonical_url'),
		publishedAt: integer('published_at'),
		createdAt: integer('created_at').notNull(),
		updatedAt: integer('updated_at').notNull()
	},
	(t) => [
		uniqueIndex('post_translations_post_language_uq').on(t.postId, t.languageId),
		uniqueIndex('post_translations_language_slug_uq').on(t.languageId, t.slug),
		index('post_translations_lang_status_pub_idx').on(t.languageId, t.status, t.publishedAt),
		index('post_translations_post_idx').on(t.postId)
	]
);

export const categories = sqliteTable('categories', {
	id: text('id').primaryKey(),
	parentId: text('parent_id').references((): AnySQLiteColumn => categories.id, {
		onDelete: 'set null'
	}),
	createdAt: integer('created_at').notNull(),
	updatedAt: integer('updated_at').notNull()
});

export const categoryTranslations = sqliteTable(
	'category_translations',
	{
		id: text('id').primaryKey(),
		categoryId: text('category_id')
			.notNull()
			.references(() => categories.id, { onDelete: 'cascade' }),
		languageId: text('language_id')
			.notNull()
			.references(() => languages.id, { onDelete: 'restrict' }),
		name: text('name').notNull(),
		slug: text('slug').notNull()
	},
	(t) => [
		uniqueIndex('category_translations_category_language_uq').on(t.categoryId, t.languageId),
		uniqueIndex('category_translations_language_slug_uq').on(t.languageId, t.slug)
	]
);

export const tags = sqliteTable('tags', {
	id: text('id').primaryKey(),
	createdAt: integer('created_at').notNull(),
	updatedAt: integer('updated_at').notNull()
});

export const tagTranslations = sqliteTable(
	'tag_translations',
	{
		id: text('id').primaryKey(),
		tagId: text('tag_id')
			.notNull()
			.references(() => tags.id, { onDelete: 'cascade' }),
		languageId: text('language_id')
			.notNull()
			.references(() => languages.id, { onDelete: 'restrict' }),
		name: text('name').notNull(),
		slug: text('slug').notNull()
	},
	(t) => [
		uniqueIndex('tag_translations_tag_language_uq').on(t.tagId, t.languageId),
		uniqueIndex('tag_translations_language_slug_uq').on(t.languageId, t.slug)
	]
);

export const postCategories = sqliteTable(
	'post_categories',
	{
		postId: text('post_id')
			.notNull()
			.references(() => posts.id, { onDelete: 'cascade' }),
		categoryId: text('category_id')
			.notNull()
			.references(() => categories.id, { onDelete: 'cascade' })
	},
	(t) => [primaryKey({ columns: [t.postId, t.categoryId] })]
);

export const postTags = sqliteTable(
	'post_tags',
	{
		postId: text('post_id')
			.notNull()
			.references(() => posts.id, { onDelete: 'cascade' }),
		tagId: text('tag_id')
			.notNull()
			.references(() => tags.id, { onDelete: 'cascade' })
	},
	(t) => [primaryKey({ columns: [t.postId, t.tagId] })]
);

export const postRevisions = sqliteTable(
	'post_revisions',
	{
		id: text('id').primaryKey(),
		postTranslationId: text('post_translation_id')
			.notNull()
			.references(() => postTranslations.id, { onDelete: 'cascade' }),
		title: text('title').notNull(),
		content: text('content').notNull(),
		createdBy: text('created_by').references(() => users.id, { onDelete: 'set null' }),
		createdAt: integer('created_at').notNull()
	},
	(t) => [index('post_revisions_translation_idx').on(t.postTranslationId, t.createdAt)]
);

export const settings = sqliteTable('settings', {
	key: text('key').primaryKey(),
	value: text('value').notNull(),
	updatedAt: integer('updated_at').notNull()
});
