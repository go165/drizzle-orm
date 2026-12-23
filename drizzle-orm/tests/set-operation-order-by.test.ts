import { describe, expect, it } from 'vitest';
import { int as mysqlInt, mysqlTable, QueryBuilder as MySqlQueryBuilder, union as mysqlUnion, varchar as mysqlVarchar } from '~/mysql-core';
import { integer as pgInt, pgTable, QueryBuilder as PgQueryBuilder, text as pgText, union as pgUnion } from '~/pg-core';
import { int as ssInt, QueryBuilder as SingleStoreQueryBuilder, singlestoreTable, union as ssUnion, varchar as ssVarchar } from '~/singlestore-core';
import { integer as sqliteInt, QueryBuilder as SQLiteQueryBuilder, sqliteTable, text as sqliteText, union as sqliteUnion } from '~/sqlite-core';
import { desc, eq } from '~/sql';

describe('set operation orderBy immutability', () => {
	it('pg: does not mutate reusable SQL orderBy expression in union()', () => {
		const users = pgTable('users', {
			id: pgInt('id').primaryKey(),
			name: pgText('name').notNull(),
		});
		const posts = pgTable('posts', {
			id: pgInt('id').primaryKey(),
			authorId: pgInt('author_id').notNull(),
			title: pgText('title').notNull(),
		});

		const qb = new PgQueryBuilder();
		const sortByUserId = desc(users.id);

		const joinBefore = qb
			.select({ name: users.name, title: posts.title })
			.from(users)
			.innerJoin(posts, eq(users.id, posts.authorId))
			.orderBy(sortByUserId)
			.toSQL();

		const unionQuery = pgUnion(
			qb.select({ id: users.id }).from(users),
			qb.select({ id: users.id }).from(users),
		).orderBy(sortByUserId).toSQL();

		const joinAfter = qb
			.select({ name: users.name, title: posts.title })
			.from(users)
			.innerJoin(posts, eq(users.id, posts.authorId))
			.orderBy(sortByUserId)
			.toSQL();

		expect(unionQuery.sql).toContain('order by "id" desc');
		expect(joinBefore.sql).toContain('order by "users"."id" desc');
		expect(joinAfter.sql).toBe(joinBefore.sql);
	});

	it('mysql: does not mutate reusable SQL orderBy expression in union()', () => {
		const users = mysqlTable('users', {
			id: mysqlInt('id').primaryKey(),
			name: mysqlVarchar('name', { length: 255 }).notNull(),
		});
		const posts = mysqlTable('posts', {
			id: mysqlInt('id').primaryKey(),
			authorId: mysqlInt('author_id').notNull(),
			title: mysqlVarchar('title', { length: 255 }).notNull(),
		});

		const qb = new MySqlQueryBuilder();
		const sortByUserId = desc(users.id);

		const joinBefore = qb
			.select({ name: users.name, title: posts.title })
			.from(users)
			.innerJoin(posts, eq(users.id, posts.authorId))
			.orderBy(sortByUserId)
			.toSQL();

		const unionQuery = mysqlUnion(
			qb.select({ id: users.id }).from(users),
			qb.select({ id: users.id }).from(users),
		).orderBy(sortByUserId).toSQL();

		const joinAfter = qb
			.select({ name: users.name, title: posts.title })
			.from(users)
			.innerJoin(posts, eq(users.id, posts.authorId))
			.orderBy(sortByUserId)
			.toSQL();

		expect(unionQuery.sql).toContain('order by `id` desc');
		expect(joinBefore.sql).toContain('order by `users`.`id` desc');
		expect(joinAfter.sql).toBe(joinBefore.sql);
	});

	it('sqlite: does not mutate reusable SQL orderBy expression in union()', () => {
		const users = sqliteTable('users', {
			id: sqliteInt('id').primaryKey(),
			name: sqliteText('name').notNull(),
		});
		const posts = sqliteTable('posts', {
			id: sqliteInt('id').primaryKey(),
			authorId: sqliteInt('author_id').notNull(),
			title: sqliteText('title').notNull(),
		});

		const qb = new SQLiteQueryBuilder();
		const sortByUserId = desc(users.id);

		const joinBefore = qb
			.select({ name: users.name, title: posts.title })
			.from(users)
			.innerJoin(posts, eq(users.id, posts.authorId))
			.orderBy(sortByUserId)
			.toSQL();

		const unionQuery = sqliteUnion(
			qb.select({ id: users.id }).from(users),
			qb.select({ id: users.id }).from(users),
		).orderBy(sortByUserId).toSQL();

		const joinAfter = qb
			.select({ name: users.name, title: posts.title })
			.from(users)
			.innerJoin(posts, eq(users.id, posts.authorId))
			.orderBy(sortByUserId)
			.toSQL();

		expect(unionQuery.sql).toContain('order by "id" desc');
		expect(joinBefore.sql).toContain('order by "users"."id" desc');
		expect(joinAfter.sql).toBe(joinBefore.sql);
	});

	it('singlestore: does not mutate reusable SQL orderBy expression in union()', () => {
		const users = singlestoreTable('users', {
			id: ssInt('id').primaryKey(),
			name: ssVarchar('name', { length: 255 }).notNull(),
		});
		const posts = singlestoreTable('posts', {
			id: ssInt('id').primaryKey(),
			authorId: ssInt('author_id').notNull(),
			title: ssVarchar('title', { length: 255 }).notNull(),
		});

		const qb = new SingleStoreQueryBuilder();
		const sortByUserId = desc(users.id);

		const joinBefore = qb
			.select({ name: users.name, title: posts.title })
			.from(users)
			.innerJoin(posts, eq(users.id, posts.authorId))
			.orderBy(sortByUserId)
			.toSQL();

		const unionQuery = ssUnion(
			qb.select({ id: users.id }).from(users),
			qb.select({ id: users.id }).from(users),
		).orderBy(sortByUserId).toSQL();

		const joinAfter = qb
			.select({ name: users.name, title: posts.title })
			.from(users)
			.innerJoin(posts, eq(users.id, posts.authorId))
			.orderBy(sortByUserId)
			.toSQL();

		expect(unionQuery.sql).toContain('order by `id` desc');
		expect(joinBefore.sql).toContain('order by `users`.`id` desc');
		expect(joinAfter.sql).toBe(joinBefore.sql);
	});
});
