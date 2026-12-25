package upload

import (
	"context"
	"math"
	"net/http"
	"strconv"

	"github.com/junkerderprovinz/castleparcel/server-go/internal/clientip"
	"github.com/junkerderprovinz/castleparcel/server-go/internal/uploadcap"
)

// Limits are what a stranger may upload while the owner lets everyone send. A
// zero field sets no limit.
type Limits struct {
	MaxFileSize int64  `json:"maxFileSize"`
	MaxExpiry   string `json:"maxExpiry"`
	PerDay      int64  `json:"perDay"`
}

type strangerKey struct{}

// AdmitStranger lets r upload without the upload password, within limits.
func AdmitStranger(r *http.Request, limits Limits) *http.Request {
	ctx := context.WithValue(r.Context(), admittedKey{}, true)
	return r.WithContext(context.WithValue(ctx, strangerKey{}, limits))
}

// StrangerLimits returns the limits AdmitStranger put on r, and false for
// anybody else.
func StrangerLimits(r *http.Request) (Limits, bool) {
	limits, ok := r.Context().Value(strangerKey{}).(Limits)
	return limits, ok
}

// strangerGate holds a stranger's tus create to their file size and to the
// amount one address may send a day. Everybody else passes untouched.
func strangerGate(perDay *uploadcap.Cap, proxies clientip.Proxies, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		limits, ok := StrangerLimits(r)
		if !ok || r.Method != http.MethodPost {
			next.ServeHTTP(w, r)
			return
		}
		length, err := strconv.ParseInt(r.Header.Get("Upload-Length"), 10, 64)
		if err != nil || length < 0 {
			writeJSONError(w, http.StatusBadRequest, "upload length required")
			return
		}
		if limits.MaxFileSize > 0 && length > limits.MaxFileSize {
			writeJSONError(w, http.StatusRequestEntityTooLarge, "upload larger than the limit")
			return
		}
		if limits.PerDay <= 0 {
			next.ServeHTTP(w, r)
			return
		}
		release, retryAfter, ok := perDay.TakeUpTo(proxies.ClientIP(r), length, limits.PerDay)
		if !ok {
			if retryAfter == 0 {
				writeJSONError(w, http.StatusRequestEntityTooLarge, "upload larger than the limit")
				return
			}
			w.Header().Set("Retry-After", strconv.Itoa(int(math.Ceil(retryAfter.Seconds()))))
			writeJSONError(w, http.StatusTooManyRequests, "upload limit reached")
			return
		}
		rec := &statusRecorder{ResponseWriter: w}
		next.ServeHTTP(rec, r)
		if rec.status != http.StatusCreated {
			release()
		}
	})
}
