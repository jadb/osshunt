package commands

import (
	"encoding/json"
	"strings"
)

// Row types back the default table output; machine formats carry the
// snapshot JSON instead.

type infoRow struct {
	Version      string `table:"VERSION"`
	CheckedAt    string `table:"CHECKED"`
	Categories   int    `table:"CATEGORIES"`
	Software     int    `table:"SOFTWARE"`
	Alternatives int    `table:"ALTERNATIVES"`
	Mappings     int    `table:"MAPPINGS"`
}

type hitRow struct {
	ID   string `table:"ID"`
	Name string `table:"NAME"`
	Kind string `table:"KIND"`
	Tier string `table:"TIER"`
	URL  string `table:"URL"`
}

type categoryRow struct {
	ID     string `table:"ID"`
	Name   string `table:"NAME"`
	Parent string `table:"PARENT"`
	Reach  string `table:"REACH"`
}

type softwareRow struct {
	ID         string `table:"ID"`
	Name       string `table:"NAME"`
	Categories string `table:"CATEGORIES"`
	URL        string `table:"URL"`
}

type alternativeRow struct {
	ID           string `table:"ID"`
	Name         string `table:"NAME"`
	Tier         string `table:"TIER"`
	License      string `table:"LICENSE"`
	OSI          bool   `table:"OSI"`
	SelfHostable bool   `table:"SELF-HOSTABLE"`
	Fit          string `table:"FIT"`
}

type mappingRow struct {
	ID   string `table:"ID"`
	From string `table:"FROM"`
	To   string `table:"TO"`
	Fit  string `table:"FIT"`
}

// many decodes data as a list, or wraps one object as a one-item list.
func many[T any](data json.RawMessage) ([]T, error) {
	var out []T
	if len(data) > 0 && data[0] == '{' {
		var env struct {
			Items json.RawMessage `json:"items"`
		}
		if json.Unmarshal(data, &env) == nil && env.Items != nil {
			if err := json.Unmarshal(env.Items, &out); err != nil {
				return nil, err
			}
			return out, nil
		}
		var one T
		if err := json.Unmarshal(data, &one); err != nil {
			return nil, err
		}
		return []T{one}, nil
	}
	if err := json.Unmarshal(data, &out); err != nil {
		return nil, err
	}
	return out, nil
}

func infoRows(data json.RawMessage) (any, error) {
	var in struct {
		Version, CheckedAt string
		Counts             struct{ Categories, Software, Alternatives, Mappings int }
	}
	if err := json.Unmarshal(data, &in); err != nil {
		return nil, err
	}
	return []infoRow{{in.Version, in.CheckedAt, in.Counts.Categories, in.Counts.Software, in.Counts.Alternatives, in.Counts.Mappings}}, nil
}

func hitRows(data json.RawMessage) (any, error) {
	in, err := many[struct{ ID, Name, Kind, Tier, URL string }](data)
	if err != nil {
		return nil, err
	}
	out := make([]hitRow, 0, len(in))
	for _, x := range in {
		out = append(out, hitRow{x.ID, x.Name, x.Kind, x.Tier, x.URL})
	}
	return out, nil
}

func categoryRows(data json.RawMessage) (any, error) {
	in, err := many[struct {
		ID, Name, AudienceReach string
		Parent                  *string
	}](data)
	if err != nil {
		return nil, err
	}
	out := make([]categoryRow, 0, len(in))
	for _, x := range in {
		p := ""
		if x.Parent != nil {
			p = *x.Parent
		}
		out = append(out, categoryRow{x.ID, x.Name, p, x.AudienceReach})
	}
	return out, nil
}

func softwareRows(data json.RawMessage) (any, error) {
	in, err := many[struct {
		ID, Name, URL string
		Categories    []string
	}](data)
	if err != nil {
		return nil, err
	}
	out := make([]softwareRow, 0, len(in))
	for _, x := range in {
		out = append(out, softwareRow{x.ID, x.Name, strings.Join(x.Categories, ","), x.URL})
	}
	return out, nil
}

func alternativeRows(data json.RawMessage) (any, error) {
	in, err := many[struct {
		ID, Name, Tier, License string
		OSI                     bool
		SelfHostable            bool
		Fit                     string
		Mapping                 *struct{ Fit string }
	}](data)
	if err != nil {
		return nil, err
	}
	out := make([]alternativeRow, 0, len(in))
	for _, x := range in {
		fit := x.Fit
		if x.Mapping != nil {
			fit = x.Mapping.Fit
		}
		out = append(out, alternativeRow{x.ID, x.Name, x.Tier, x.License, x.OSI, x.SelfHostable, fit})
	}
	return out, nil
}

func mappingRows(data json.RawMessage) (any, error) {
	in, err := many[struct{ ID, From, To, Fit string }](data)
	if err != nil {
		return nil, err
	}
	out := make([]mappingRow, 0, len(in))
	for _, x := range in {
		out = append(out, mappingRow{x.ID, x.From, x.To, x.Fit})
	}
	return out, nil
}
