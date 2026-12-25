package upload

import (
	"net/http"
	"testing"
)

// asStranger lets every request through as a stranger under limits, as the
// public switch does, and asOwner as the signed-in owner.
func asStranger(next http.Handler, limits Limits) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { next.ServeHTTP(w, AdmitStranger(r, limits)) })
}

func asOwner(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { next.ServeHTTP(w, Admit(r)) })
}

func TestAStrangerUploadsUpToTheirFileSize(t *testing.T) {
	srv := newTestRouter(t, protectedCfg(t, "guest secret"), nil)
	stranger := asStranger(srv, Limits{MaxFileSize: 10})
	if rec := tusCreateFrom(stranger, "203.0.113.7:1000", 10, nil); rec.Code != http.StatusCreated {
		t.Errorf("within the limit: %d %s", rec.Code, rec.Body)
	}
	if rec := tusCreateFrom(stranger, "203.0.113.7:1000", 11, nil); rec.Code != http.StatusRequestEntityTooLarge {
		t.Errorf("over the limit: %d", rec.Code)
	}
	if rec := tusCreateFrom(asOwner(srv), "203.0.113.7:1000", 11, nil); rec.Code != http.StatusCreated {
		t.Errorf("the owner over a stranger's limit: %d", rec.Code)
	}
}

func TestAStrangerUploadsUpToTheirDailyAmount(t *testing.T) {
	srv := newTestRouter(t, openCfg(t), nil)
	stranger := asStranger(srv, Limits{PerDay: 20})
	if rec := tusCreateFrom(stranger, "203.0.113.7:1000", 11, nil); rec.Code != http.StatusCreated {
		t.Fatalf("first upload: %d", rec.Code)
	}
	if rec := tusCreateFrom(stranger, "203.0.113.7:1000", 11, nil); rec.Code != http.StatusTooManyRequests {
		t.Errorf("past the daily amount: %d", rec.Code)
	}
	if rec := tusCreateFrom(stranger, "198.51.100.9:1000", 11, nil); rec.Code != http.StatusCreated {
		t.Errorf("another stranger: %d", rec.Code)
	}
	if rec := tusCreateFrom(asOwner(srv), "203.0.113.7:1000", 11, nil); rec.Code != http.StatusCreated {
		t.Errorf("the owner from the same address: %d", rec.Code)
	}
}

func TestAStrangerWithoutLimitsUploadsAsAnyone(t *testing.T) {
	srv := newTestRouter(t, openCfg(t), nil)
	if rec := tusCreateFrom(asStranger(srv, Limits{}), "203.0.113.7:1000", 1<<20, nil); rec.Code != http.StatusCreated {
		t.Errorf("no limits: %d", rec.Code)
	}
}
