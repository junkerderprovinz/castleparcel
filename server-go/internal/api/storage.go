package api

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"github.com/junkerderprovinz/castleparcel/server-go/internal/config"
	"github.com/junkerderprovinz/castleparcel/server-go/internal/store"
)

type storageBody struct {
	Quota int64 `json:"quota"`
}

// StorageHandler serves GET and PUT /api/storage, the quota all shares
// together may use. A quota the owner saves replaces STORAGE_QUOTA, and 0
// means no limit.
func StorageHandler(cfg config.Config, db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
		case http.MethodPut:
			var body storageBody
			if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxJSONBody)).Decode(&body); err != nil || body.Quota < 0 {
				writeJSONError(w, http.StatusBadRequest, "invalid quota")
				return
			}
			if err := store.SaveQuota(db, body.Quota); err != nil {
				writeJSONError(w, http.StatusInternalServerError, "could not save quota")
				return
			}
		default:
			w.Header().Set("Allow", "GET, PUT")
			writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
			return
		}
		quota, err := store.Quota(db, cfg.StorageQuota)
		if err != nil {
			writeJSONError(w, http.StatusInternalServerError, "could not read quota")
			return
		}
		writeJSON(w, http.StatusOK, storageBody{Quota: quota})
	}
}
