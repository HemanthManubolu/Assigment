-- SQLAlchemy creates the schema at seed time. This is its PostgreSQL-equivalent design.
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  coin_balance INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE transactions (
  id SERIAL PRIMARY KEY,
  source_key VARCHAR(80) NOT NULL UNIQUE,
  external_id VARCHAR(80) NOT NULL,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  merchant_name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  amount NUMERIC(14, 2) NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'INR',
  transaction_at TIMESTAMPTZ NOT NULL,
  payment_status VARCHAR(20) NOT NULL,
  payment_method VARCHAR(40) NOT NULL,
  reward_coins INTEGER NOT NULL DEFAULT 0 CHECK (reward_coins >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ix_transactions_user_date ON transactions (user_id, transaction_at);
CREATE INDEX ix_transactions_user_category ON transactions (user_id, category);
CREATE INDEX ix_transactions_user_status ON transactions (user_id, payment_status);
CREATE INDEX ix_transactions_user_amount ON transactions (user_id, amount);
CREATE INDEX ix_transactions_merchant ON transactions (merchant_name);

CREATE TABLE rewards (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  coin_cost INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE redemptions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reward_id INTEGER NOT NULL REFERENCES rewards(id) ON DELETE RESTRICT,
  coins_spent INTEGER NOT NULL CHECK (coins_spent > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'COMPLETED',
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
