import { pgTable, serial, timestamp, varchar, text, integer, jsonb, index, boolean } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"
import { createSchemaFactory } from "drizzle-zod"
import { z } from "zod"

export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
})

export const words = pgTable("words", {
	id: varchar("id", { length: 36 })
		.primaryKey()
		.$defaultFn(() => sql`gen_random_uuid()`),
	word: varchar("word", { length: 100 }).notNull().unique(),
	pronunciation: varchar("pronunciation", { length: 100 }),
	meaning: text("meaning").notNull(),
	exampleSentence: text("example_sentence"),
	difficulty: varchar("difficulty", { length: 20 }).default("easy"),
	audioUrl: varchar("audio_url", { length: 500 }),
	topic: varchar("topic", { length: 50 }),
	category: varchar("category", { length: 50 }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' })
		.defaultNow()
		.notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("words_word_idx").on(table.word),
	index("words_difficulty_idx").on(table.difficulty),
	index("words_category_idx").on(table.category),
])

export const userLearningRecords = pgTable("user_learning_records", {
	id: varchar("id", { length: 36 })
		.primaryKey()
		.$defaultFn(() => sql`gen_random_uuid()`),
	userId: varchar("user_id", { length: 100 }).notNull(),
	date: timestamp("date", { withTimezone: true, mode: 'string' })
		.$defaultFn(() => sql`CURRENT_DATE`)
		.notNull(),
	wordsLearned: integer("words_learned").default(0),
	practiceCount: integer("practice_count").default(0),
	correctCount: integer("correct_count").default(0),
	listeningCount: integer("listening_count").default(0),
	speakingCount: integer("speaking_count").default(0),
	studyDuration: integer("study_duration").default(0),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' })
		.defaultNow()
		.notNull(),
}, (table) => [
	index("user_learning_records_user_idx").on(table.userId),
	index("user_learning_records_date_idx").on(table.date),
])

export const practiceQuestions = pgTable("practice_questions", {
	id: varchar("id", { length: 36 })
		.primaryKey()
		.$defaultFn(() => sql`gen_random_uuid()`),
	wordId: varchar("word_id", { length: 36 })
		.references(() => words.id)
		.notNull(),
	type: varchar("type", { length: 20 }).notNull(),
	question: text("question"),
	options: jsonb("options"),
	correctAnswer: varchar("correct_answer", { length: 255 }),
	example: text("example"),
	difficulty: varchar("difficulty", { length: 20 }).default("easy"),
	audioText: varchar("audio_text", { length: 500 }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' })
		.defaultNow()
		.notNull(),
}, (table) => [
	index("practice_questions_word_idx").on(table.wordId),
	index("practice_questions_type_idx").on(table.type),
	index("practice_questions_difficulty_idx").on(table.difficulty),
])

export const wordPracticeRecords = pgTable("word_practice_records", {
	id: varchar("id", { length: 36 })
		.primaryKey()
		.$defaultFn(() => sql`gen_random_uuid()`),
	userId: varchar("user_id", { length: 100 }).notNull(),
	wordId: varchar("word_id", { length: 36 })
		.references(() => words.id)
		.notNull(),
	practiceType: varchar("practice_type", { length: 20 }).notNull(),
	isCorrect: boolean("is_correct").default(false),
	userAnswer: text("user_answer"),
	attempts: integer("attempts").default(1),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' })
		.defaultNow()
		.notNull(),
}, (table) => [
	index("word_practice_records_user_idx").on(table.userId),
	index("word_practice_records_word_idx").on(table.wordId),
	index("word_practice_records_type_idx").on(table.practiceType),
])

const { createInsertSchema: createCoercedInsertSchema } = createSchemaFactory({
	coerce: { date: true },
})

export const insertWordSchema = createCoercedInsertSchema(words).pick({
	word: true,
	pronunciation: true,
	meaning: true,
	exampleSentence: true,
	difficulty: true,
	audioUrl: true,
	topic: true,
	category: true,
})

export const insertLearningRecordSchema = createCoercedInsertSchema(userLearningRecords).pick({
	userId: true,
	date: true,
	wordsLearned: true,
	practiceCount: true,
	correctCount: true,
	listeningCount: true,
	speakingCount: true,
	studyDuration: true,
})

export const insertPracticeRecordSchema = createCoercedInsertSchema(wordPracticeRecords).pick({
	userId: true,
	wordId: true,
	practiceType: true,
	isCorrect: true,
	userAnswer: true,
	attempts: true,
})

export type Word = typeof words.$inferSelect
export type UserLearningRecord = typeof userLearningRecords.$inferSelect
export type PracticeQuestion = typeof practiceQuestions.$inferSelect
export type WordPracticeRecord = typeof wordPracticeRecords.$inferSelect
export type InsertWord = z.infer<typeof insertWordSchema>
export type InsertLearningRecord = z.infer<typeof insertLearningRecordSchema>
export type InsertPracticeRecord = z.infer<typeof insertPracticeRecordSchema>
