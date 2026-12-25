package api

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestTheOwnerSetsTheStorageQuotaInTheApp(t *testing.T) {
	e := newTestEnv(t)
	e.cfg.StorageQuota = 500
	h := StorageHandler(e.cfg, e.db)
	call := func(method, body string) *httptest.ResponseRecorder {
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest(method, "/api/storage", strings.NewReader(body)))
		return rec
	}

	if rec := call(http.MethodGet, ""); !strings.Contains(rec.Body.String(), `"quota":500`) {
		t.Fatalf("before saving: %d %s, want the environment's 500", rec.Code, rec.Body.String())
	}
	if rec := call(http.MethodPut, `{"quota":150}`); rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"quota":150`) {
		t.Fatalf("save: %d %s", rec.Code, rec.Body.String())
	}
	if rec := call(http.MethodGet, ""); !strings.Contains(rec.Body.String(), `"quota":150`) {
		t.Fatalf("after saving: %s", rec.Body.String())
	}
	if rec := call(http.MethodPut, `{"quota":-1}`); rec.Code != http.StatusBadRequest {
		t.Fatalf("negative quota: %d, want 400", rec.Code)
	}
}
