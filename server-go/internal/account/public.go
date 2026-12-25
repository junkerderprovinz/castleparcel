package account

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"github.com/junkerderprovinz/parleyport/kit/signin"

	"github.com/junkerderprovinz/castleparcel/server-go/internal/share"
	"github.com/junkerderprovinz/castleparcel/server-go/internal/store"
	"github.com/junkerderprovinz/castleparcel/server-go/internal/upload"
)

const (
	publicSetting = "uploads.public"
	limitsSetting = "uploads.public.limits"
)

// DefaultLimits are what strangers may send until the owner sets their own.
var DefaultLimits = upload.Limits{MaxFileSize: 2 << 30, MaxExpiry: "7d", PerDay: 10 << 30}

// Public is the owner's switch that lets anybody who knows the address upload
// without an account or the upload password, within the limits the owner
// sets. It only counts once the owner has a password, since an open
// CastleParcel makes every visitor an admin.
type Public struct {
	db   *sql.DB
	auth *signin.Auth
}

func NewPublic(db *sql.DB, auth *signin.Auth) *Public { return &Public{db: db, auth: auth} }

// On reports whether strangers upload freely. A setting that cannot be read
// keeps them out.
func (p *Public) On() bool {
	if p.auth.Anyone() {
		return false
	}
	v, err := store.Setting(p.db, publicSetting)
	return err == nil && v == "on"
}

// Limits returns what strangers may send. Limits that cannot be read fall
// back to the defaults rather than to none.
func (p *Public) Limits() upload.Limits {
	v, err := store.Setting(p.db, limitsSetting)
	if err != nil || v == "" {
		return DefaultLimits
	}
	var limits upload.Limits
	if json.Unmarshal([]byte(v), &limits) != nil {
		return DefaultLimits
	}
	return limits
}

// Stranger returns the limits for a stranger while the switch is on, and nil
// while it is off.
func (p *Public) Stranger() *upload.Limits {
	if !p.On() {
		return nil
	}
	limits := p.Limits()
	return &limits
}

type publicState struct {
	On     bool          `json:"on"`
	Ready  bool          `json:"ready"`
	Limits upload.Limits `json:"limits"`
}

// Handler reads and changes the switch and the limits. Ready tells the page
// whether the owner has a password yet, without which the switch stays off.
func (p *Public) Handler() http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
		case http.MethodPut:
			var body struct {
				On     bool           `json:"on"`
				Limits *upload.Limits `json:"limits"`
			}
			if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1024)).Decode(&body); err != nil {
				fail(w, http.StatusBadRequest, "badRequest")
				return
			}
			if body.On && p.auth.Anyone() {
				fail(w, http.StatusConflict, "ownerPasswordFirst")
				return
			}
			if l := body.Limits; l != nil && (l.MaxFileSize < 0 || l.PerDay < 0 || l.MaxExpiry != "" && !share.IsValidExpiry(l.MaxExpiry)) {
				fail(w, http.StatusBadRequest, "badLimits")
				return
			}
			if err := p.save(body.On, body.Limits); err != nil {
				fail(w, http.StatusInternalServerError, "notSaved")
				return
			}
		default:
			fail(w, http.StatusMethodNotAllowed, "methodNotAllowed")
			return
		}
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-store")
		_ = json.NewEncoder(w).Encode(publicState{On: p.On(), Ready: !p.auth.Anyone(), Limits: p.Limits()})
	})
}

func (p *Public) save(on bool, limits *upload.Limits) error {
	if limits != nil {
		raw, err := json.Marshal(limits)
		if err != nil {
			return err
		}
		if err := store.SaveSetting(p.db, limitsSetting, string(raw)); err != nil {
			return err
		}
	}
	value := "off"
	if on {
		value = "on"
	}
	return store.SaveSetting(p.db, publicSetting, value)
}
