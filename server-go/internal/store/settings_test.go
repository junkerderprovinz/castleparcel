package store

import (
	"path/filepath"
	"testing"
)

func TestASettingIsEmptyUntilSavedAndKeepsTheLastValue(t *testing.T) {
	db, err := Open(filepath.Join(t.TempDir(), "db.sqlite"))
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	if v, err := Setting(db, "uploads.public"); err != nil || v != "" {
		t.Fatalf("before saving: %q %v", v, err)
	}
	for _, want := range []string{"on", "off"} {
		if err := SaveSetting(db, "uploads.public", want); err != nil {
			t.Fatal(err)
		}
		if v, err := Setting(db, "uploads.public"); err != nil || v != want {
			t.Errorf("after saving %q: %q %v", want, v, err)
		}
	}
}
