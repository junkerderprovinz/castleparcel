package api

import (
	"net/http"

	"github.com/junkerderprovinz/castleparcel/server-go/internal/config"
	"github.com/junkerderprovinz/castleparcel/server-go/internal/upload"
)

// configResponse is the GET /api/config body. It carries only non-secret
// values: uploadProtected is derived from UPLOAD_PASSWORD, the password itself
// never leaves the server. strangerLimits is there while the owner lets
// strangers upload without it, so the page holds them to the limits before it
// sends. MaxExpiry ("" for no cap) lets the UI hide options finalize would
// reject, and DefaultExpiry is preselected when the visitor has no stored
// preference.
type configResponse struct {
	BaseURL         string          `json:"baseUrl"`
	UploadProtected bool            `json:"uploadProtected"`
	PublicUploads   bool            `json:"publicUploads"`
	StrangerLimits  *upload.Limits  `json:"strangerLimits,omitempty"`
	MaxExpiry       string          `json:"maxExpiry"`
	DefaultExpiry   string          `json:"defaultExpiry"`
	Branding        config.Branding `json:"branding"`
}

// ConfigHandler builds GET /api/config, the client-visible runtime
// configuration. stranger, unless nil, returns the limits for strangers while
// the owner lets them upload, and nil otherwise.
func ConfigHandler(cfg config.Config, stranger func() *upload.Limits) http.HandlerFunc {
	return func(w http.ResponseWriter, _ *http.Request) {
		var limits *upload.Limits
		if stranger != nil {
			limits = stranger()
		}
		writeJSON(w, http.StatusOK, configResponse{
			BaseURL:         cfg.BaseURL,
			UploadProtected: cfg.UploadProtected,
			PublicUploads:   limits != nil,
			StrangerLimits:  limits,
			MaxExpiry:       cfg.MaxExpiry,
			DefaultExpiry:   cfg.DefaultExpiry,
			Branding:        cfg.Branding(),
		})
	}
}
