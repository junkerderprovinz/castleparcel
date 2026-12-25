package store

import (
	"database/sql"
	"errors"
	"fmt"
)

// The settings the owner changes in the app, as opposed to the environment
// the container starts with.
func applySettingsSchema(db *sql.DB) error {
	if _, err := db.Exec(`CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL)`); err != nil {
		return fmt.Errorf("create settings: %w", err)
	}
	return nil
}

// Setting returns the value of the setting name, or "" when it was never
// saved.
func Setting(db *sql.DB, name string) (string, error) {
	var value string
	err := db.QueryRow(`SELECT value FROM settings WHERE name = ?`, name).Scan(&value)
	if errors.Is(err, sql.ErrNoRows) {
		return "", nil
	}
	if err != nil {
		return "", fmt.Errorf("read setting %s: %w", name, err)
	}
	return value, nil
}

// SaveSetting replaces the value of the setting name.
func SaveSetting(db *sql.DB, name, value string) error {
	if _, err := db.Exec(`INSERT INTO settings (name, value) VALUES (?, ?)
		ON CONFLICT (name) DO UPDATE SET value = excluded.value`, name, value); err != nil {
		return fmt.Errorf("save setting %s: %w", name, err)
	}
	return nil
}
