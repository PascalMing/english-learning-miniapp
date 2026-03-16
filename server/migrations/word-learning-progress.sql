-- 创建单词学习进度表
CREATE TABLE IF NOT EXISTS word_learning_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL,
  word_id VARCHAR(255) NOT NULL REFERENCES words(id),
  is_learned BOOLEAN DEFAULT FALSE,
  practice_count INTEGER DEFAULT 0,
  correct_count INTEGER DEFAULT 0,
  last_practiced_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, word_id)
);

-- 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_word_learning_progress_user_id ON word_learning_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_word_learning_progress_word_id ON word_learning_progress(word_id);
CREATE INDEX IF NOT EXISTS idx_word_learning_progress_is_learned ON word_learning_progress(is_learned);

-- 创建更新时间触发器
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER IF NOT EXISTS update_word_learning_progress_updated_at
  BEFORE UPDATE ON word_learning_progress
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
