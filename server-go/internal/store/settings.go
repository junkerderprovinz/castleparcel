package store

import (
	"database/sql"
	"errors"
	"fmt"
	"strconv"
)

const quotaSetting = "storage.quota"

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

// Quota returns the bytes all shares together may use, as the owner saved it,
// or fallback from the environment while nothing is saved. 0 means no limit.
func Quota(db *sql.DB, fallback int64) (int64, error) {
	v, err := Setting(db, quotaSetting)
	if err != nil || v == "" {
		return fallback, err
	}
	n, err := strconv.ParseInt(v, 10, 64)
	if err != nil {
		return fallback, fmt.Errorf("read setting %s: %w", quotaSetting, err)
	}
	return n, nil
}

// SaveQuota keeps the owner's storage quota, which then wins over the
// environment's.
func SaveQuota(db *sql.DB, n int64) error {
	return SaveSetting(db, quotaSetting, strconv.FormatInt(n, 10))
}
