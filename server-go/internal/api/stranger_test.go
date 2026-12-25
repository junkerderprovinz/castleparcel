package api

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/junkerderprovinz/castleparcel/server-go/internal/store"
	"github.com/junkerderprovinz/castleparcel/server-go/internal/upload"
)

func TestFinalize_AStrangerKeepsToTheirLongestExpiry(t *testing.T) {
	e := newTestEnv(t)
	e.cfg.DefaultExpiry = "7d"
	const nowMs = 1_000_000_000_000
	send := func(expiry string) *httptest.ResponseRecorder {
		body := map[string]any{"uploadId": e.makeTusUpload(t, []byte("a parcel")), "format": 2, "keyVerifier": goodVerifier}
		if expiry != "" {
			body["expiry"] = expiry
		}
		raw, _ := json.Marshal(body)
		req := httptest.NewRequest(http.MethodPost, "/api/finalize", bytes.NewReader(raw))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		FinalizeHandler(e.cfg, e.db, fixedNow(nowMs)).ServeHTTP(rec, upload.AdmitStranger(req, upload.Limits{MaxExpiry: "1d"}))
		return rec
	}
	for _, expiry := range []string{"7d", "never"} {
		if rec := send(expiry); rec.Code != http.StatusBadRequest {
			t.Errorf("expiry %s: %d", expiry, rec.Code)
		}
	}
	rec := send("")
	if rec.Code != http.StatusOK {
		t.Fatalf("no expiry: %d %s", rec.Code, rec.Body)
	}
	var resp finalizeResponse
	decodeJSON(t, rec, &resp)
	row, err := store.GetFileBySlug(e.db, resp.Slug)
	if err != nil || row == nil {
		t.Fatalf("row: %v", err)
	}
	if got, want := deref(row.ExpiresAt), int64(nowMs+24*60*60*1000); got != want {
		t.Errorf("expires at %d, want the stranger's longest, %d", got, want)
	}
}
