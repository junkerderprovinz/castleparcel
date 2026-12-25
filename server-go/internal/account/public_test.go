package account

import (
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"testing"

	"github.com/junkerderprovinz/parleyport/kit/signin"

	"github.com/junkerderprovinz/castleparcel/server-go/internal/config"
	"github.com/junkerderprovinz/castleparcel/server-go/internal/store"
	"github.com/junkerderprovinz/castleparcel/server-go/internal/upload"
)

// publicApp is app with the switch behind the settings guard, as main wires
// it.
func publicApp(t *testing.T, cfg config.Config) http.Handler {
	t.Helper()
	db, err := store.Open(cfg.DBPath)
	if err != nil {
		t.Fatalf("open store: %v", err)
	}
	t.Cleanup(func() { _ = db.Close() })
	auth, err := Open(cfg, db, slog.New(slog.NewTextHandler(io.Discard, nil)), nil)
	if err != nil {
		t.Fatalf("Open: %v", err)
	}
	t.Cleanup(func() { _ = auth.Close() })
	public := NewPublic(db, auth)
	mux := http.NewServeMux()
	mux.Handle(signin.APIPrefix, Contract(auth, cfg, auth.Handler()))
	mux.Handle("/public", Admins(auth, cfg, public.Handler()))
	mux.Handle("/settings", Admins(auth, cfg, http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) })))
	mux.Handle("/upload", Uploads(auth, cfg, public)(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if limits, ok := upload.StrangerLimits(r); ok {
			w.Header().Set("X-Limits", fmt.Sprintf("%d %s %d", limits.MaxFileSize, limits.MaxExpiry, limits.PerDay))
		}
		if upload.Allowed(r, cfg) {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		w.WriteHeader(http.StatusUnauthorized)
	})))
	return auth.Guard(mux)
}

func switchState(t *testing.T, h http.Handler, headers ...string) (on, ready bool) {
	t.Helper()
	w := call(h, "GET", "/public", nil, headers...)
	if w.Code != http.StatusOK {
		t.Fatalf("read the switch: %d %s", w.Code, w.Body)
	}
	var body struct{ On, Ready bool }
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	return body.On, body.Ready
}

func TestTheSwitchWaitsForTheOwnerPassword(t *testing.T) {
	cfg := testConfig(t)
	h := publicApp(t, cfg)
	if on, ready := switchState(t, h); on || ready {
		t.Errorf("open castle: on=%v ready=%v, want both false", on, ready)
	}
	w := call(h, "PUT", "/public", map[string]bool{"on": true})
	if w.Code != http.StatusConflict || errorOf(w) != "ownerPasswordFirst" {
		t.Errorf("turning it on without a password: %d %s", w.Code, w.Body)
	}
	if on, _ := switchState(t, h); on {
		t.Error("the switch turned on without a password")
	}
}

func TestWithTheSwitchOnStrangersUploadWithoutAPassword(t *testing.T) {
	cfg := testConfig(t)
	cfg.UploadPassword, cfg.UploadProtected = "guest secret", true
	h := publicApp(t, cfg)
	cookie := signIn(t, h, upload.UploadTokenHeader, "guest secret")

	if w := call(h, "POST", "/upload", nil); w.Code != http.StatusUnauthorized {
		t.Fatalf("stranger before the switch: %d", w.Code)
	}
	if w := call(h, "PUT", "/public", map[string]bool{"on": true}, "Cookie", cookie); w.Code != http.StatusOK {
		t.Fatalf("owner turns it on: %d %s", w.Code, w.Body)
	}
	if on, ready := switchState(t, h, "Cookie", cookie); !on || !ready {
		t.Errorf("after turning it on: on=%v ready=%v", on, ready)
	}
	if w := call(h, "POST", "/upload", nil); w.Code != http.StatusNoContent {
		t.Errorf("stranger with the switch on: %d", w.Code)
	}
	if w := call(h, "PUT", "/public", map[string]bool{"on": false}, "Cookie", cookie); w.Code != http.StatusOK {
		t.Fatalf("owner turns it off: %d", w.Code)
	}
	if w := call(h, "POST", "/upload", nil); w.Code != http.StatusUnauthorized {
		t.Errorf("stranger with the switch off again: %d", w.Code)
	}
}

func TestTheSwitchMakesNoStrangerAnAdmin(t *testing.T) {
	cfg := testConfig(t)
	h := publicApp(t, cfg)
	cookie := signIn(t, h)
	if w := call(h, "PUT", "/public", map[string]bool{"on": true}, "Cookie", cookie); w.Code != http.StatusOK {
		t.Fatalf("owner turns it on: %d", w.Code)
	}
	if w := call(h, "PUT", "/settings", nil); w.Code != http.StatusUnauthorized {
		t.Errorf("stranger reaches the settings: %d", w.Code)
	}
	if w := call(h, "PUT", "/public", map[string]bool{"on": false}); w.Code != http.StatusUnauthorized {
		t.Errorf("stranger flips the switch: %d", w.Code)
	}
}

func TestTheSwitchSurvivesARestart(t *testing.T) {
	cfg := testConfig(t)
	h := publicApp(t, cfg)
	cookie := signIn(t, h)
	if w := call(h, "PUT", "/public", map[string]bool{"on": true}, "Cookie", cookie); w.Code != http.StatusOK {
		t.Fatalf("owner turns it on: %d", w.Code)
	}
	h = publicApp(t, cfg)
	if w := call(h, "POST", "/upload", nil); w.Code != http.StatusNoContent {
		t.Errorf("stranger after a restart: %d", w.Code)
	}
}

func TestStrangersUploadWithinTheLimitsTheOwnerSets(t *testing.T) {
	cfg := testConfig(t)
	h := publicApp(t, cfg)
	cookie := signIn(t, h)
	limits := map[string]any{"maxFileSize": 2000, "maxExpiry": "1d", "perDay": 5000}
	if w := call(h, "PUT", "/public", map[string]any{"on": true, "limits": limits}, "Cookie", cookie); w.Code != http.StatusOK {
		t.Fatalf("owner sets the limits: %d %s", w.Code, w.Body)
	}
	w := call(h, "POST", "/upload", nil)
	if got := w.Header().Get("X-Limits"); got != "2000 1d 5000" {
		t.Errorf("a stranger's upload carries %q", got)
	}
	if w := call(h, "POST", "/upload", nil, "Cookie", cookie); w.Header().Get("X-Limits") != "" {
		t.Errorf("the owner's upload carries limits %q", w.Header().Get("X-Limits"))
	}
	if w := call(h, "PUT", "/public", map[string]any{"on": true, "limits": map[string]any{"maxExpiry": "someday"}}, "Cookie", cookie); w.Code != http.StatusBadRequest {
		t.Errorf("an unknown expiry: %d", w.Code)
	}
	if w := call(h, "PUT", "/public", map[string]any{"on": true, "limits": map[string]any{"perDay": -1}}, "Cookie", cookie); w.Code != http.StatusBadRequest {
		t.Errorf("a negative amount: %d", w.Code)
	}
}
