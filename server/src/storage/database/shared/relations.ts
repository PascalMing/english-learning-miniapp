import { relations } from "drizzle-orm/relations";
import { words, wordPracticeRecords } from "./schema";

export const wordPracticeRecordsRelations = relations(wordPracticeRecords, ({one}) => ({
	word: one(words, {
		fields: [wordPracticeRecords.wordId],
		references: [words.id]
	}),
}));

export const wordsRelations = relations(words, ({many}) => ({
	wordPracticeRecords: many(wordPracticeRecords),
}));