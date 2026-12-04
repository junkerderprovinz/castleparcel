package api

import (
	"net/http"

	"github.com/junkerderprovinz/parleyport/kit/components"
)

// ComponentsHandler builds GET /api/components, the programs the kit brings
// along for the Info page's Components card, as this build carries them.
func ComponentsHandler() http.HandlerFunc {
	return func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, components.List())
	}
}
