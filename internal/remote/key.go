package remote

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"hop.top/kit/go/core/xdg"

	"github.com/jadb/osshunt/internal/catalog"
)

// EnvKey holds the API key; it wins over the saved one.
const EnvKey = "OSSHUNT_API_KEY"

// configFile is the saved settings file under the user config dir.
type configFile struct {
	APIKey string `json:"api_key,omitempty"`
}

// ConfigPath is where `config set api-key` saves the key.
func ConfigPath() string {
	p, err := xdg.ConfigFile("osshunt", "config.json")
	if err != nil {
		return ""
	}
	return p
}

// Key resolves the API key: $OSSHUNT_API_KEY, then the saved one, else "".
func Key() string {
	k, _ := KeySource()
	return k
}

// KeySource is Key with where it came from: "env", "config" or "".
func KeySource() (key, source string) {
	if k := strings.TrimSpace(os.Getenv(EnvKey)); k != "" {
		return k, "env"
	}
	p := ConfigPath()
	if p == "" {
		return "", ""
	}
	b, err := os.ReadFile(p)
	if err != nil {
		return "", ""
	}
	var f configFile
	if json.Unmarshal(b, &f) != nil || strings.TrimSpace(f.APIKey) == "" {
		return "", ""
	}
	return strings.TrimSpace(f.APIKey), "config"
}

// SaveKey writes the key to the config file, readable by the owner only.
func SaveKey(key string) error {
	key = strings.TrimSpace(key)
	if key == "" {
		return errors.New("empty API key")
	}
	p := ConfigPath()
	if p == "" {
		return errors.New("no user config directory")
	}
	if err := os.MkdirAll(filepath.Dir(p), 0o700); err != nil {
		return err
	}
	b, err := json.Marshal(configFile{APIKey: key})
	if err != nil {
		return err
	}
	tmp := p + ".tmp"
	if err := os.WriteFile(tmp, append(b, '\n'), 0o600); err != nil {
		return err
	}
	return os.Rename(tmp, p)
}

// Mask shows enough of a key to recognise it, never enough to use it.
func Mask(key string) string {
	if key == "" {
		return ""
	}
	if len(key) <= 8 {
		return "****"
	}
	return key[:4] + "..." + key[len(key)-4:]
}

// RequestKey asks the API to mail a key to a newsletter address. The API
// answers the same for every address, so success means "asked", not
// "will arrive".
func RequestKey(ctx context.Context, email, userAgent string) (string, error) {
	body, _ := json.Marshal(map[string]string{"email": email})
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, Base()+"/v1/keys", bytes.NewReader(body))
	if err != nil {
		return "", &catalog.Error{Kind: catalog.KindGeneric, Msg: err.Error()}
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")
	if userAgent != "" {
		req.Header.Set("User-Agent", userAgent)
	}
	resp, err := (&http.Client{Timeout: 30 * time.Second}).Do(req)
	if err != nil {
		return "", &catalog.Error{Kind: catalog.KindTransient, Msg: fmt.Sprintf("api unreachable: %v", err)}
	}
	defer resp.Body.Close()
	raw, _ := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	var b struct {
		Message string `json:"message"`
	}
	_ = json.Unmarshal(raw, &b)
	switch {
	case resp.StatusCode == http.StatusAccepted:
		return b.Message, nil
	case resp.StatusCode == http.StatusBadRequest:
		return "", &catalog.Error{Kind: catalog.KindUsage, Msg: orDefault(b.Message, "the API rejected the email address")}
	case resp.StatusCode == http.StatusTooManyRequests || resp.StatusCode >= 500:
		return "", &catalog.Error{Kind: catalog.KindTransient, Msg: orDefault(b.Message, fmt.Sprintf("api answered %d", resp.StatusCode))}
	}
	return "", &catalog.Error{Kind: catalog.KindGeneric, Msg: orDefault(b.Message, fmt.Sprintf("api answered %d", resp.StatusCode))}
}

func orDefault(s, d string) string {
	if strings.TrimSpace(s) == "" {
		return d
	}
	return strings.TrimSpace(s)
}
