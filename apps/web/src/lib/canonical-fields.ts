export type CanonicalField = {
  value: string;
  label: string;
  category: string;
  numeric: boolean;
  unit?: string;
};

export const CANONICAL_FIELDS: CanonicalField[] = [
  // Identification
  { value: "hole_id",       label: "Hole ID",              category: "Identification", numeric: false },
  { value: "sample_id",     label: "Sample ID",            category: "Identification", numeric: false },
  // Location
  { value: "easting",       label: "Easting (m)",          category: "Location",       numeric: true,  unit: "m" },
  { value: "northing",      label: "Northing (m)",         category: "Location",       numeric: true,  unit: "m" },
  { value: "elevation",     label: "Elevation (m)",        category: "Location",       numeric: true,  unit: "m" },
  { value: "latitude",      label: "Latitude",             category: "Location",       numeric: true },
  { value: "longitude",     label: "Longitude",            category: "Location",       numeric: true },
  // Geometry
  { value: "azimuth",       label: "Azimuth (°)",          category: "Geometry",       numeric: true,  unit: "°" },
  { value: "dip",           label: "Dip (°)",              category: "Geometry",       numeric: true,  unit: "°" },
  // Depth
  { value: "depth_from",    label: "Depth From (m)",       category: "Depth",          numeric: true,  unit: "m" },
  { value: "depth_to",      label: "Depth To (m)",         category: "Depth",          numeric: true,  unit: "m" },
  { value: "total_depth",   label: "Total Depth / EOH (m)", category: "Depth",         numeric: true,  unit: "m" },
  { value: "metres_drilled",label: "Metres Drilled",       category: "Depth",          numeric: true,  unit: "m" },
  // Assays
  { value: "au_ppm",        label: "Gold — Au (g/t)",      category: "Assay",          numeric: true,  unit: "g/t" },
  { value: "ag_ppm",        label: "Silver — Ag (ppm)",    category: "Assay",          numeric: true,  unit: "ppm" },
  { value: "cu_pct",        label: "Copper — Cu (%)",      category: "Assay",          numeric: true,  unit: "%" },
  { value: "pb_pct",        label: "Lead — Pb (%)",        category: "Assay",          numeric: true,  unit: "%" },
  { value: "zn_pct",        label: "Zinc — Zn (%)",        category: "Assay",          numeric: true,  unit: "%" },
  { value: "ni_ppm",        label: "Nickel — Ni (ppm)",    category: "Assay",          numeric: true,  unit: "ppm" },
  { value: "co_ppm",        label: "Cobalt — Co (ppm)",    category: "Assay",          numeric: true,  unit: "ppm" },
  { value: "fe_pct",        label: "Iron — Fe (%)",        category: "Assay",          numeric: true,  unit: "%" },
  // Geology
  { value: "lithology",     label: "Lithology",            category: "Geology",        numeric: false },
  { value: "mineralisation",label: "Mineralisation",       category: "Geology",        numeric: false },
  { value: "rock_type",     label: "Rock Type",            category: "Geology",        numeric: false },
  { value: "sample_type",   label: "Sample Type",          category: "Geology",        numeric: false },
  { value: "oxidation",     label: "Oxidation State",      category: "Geology",        numeric: false },
  // Admin
  { value: "date",          label: "Date",                 category: "Admin",          numeric: false },
  { value: "work_type",     label: "Work Type",            category: "Admin",          numeric: false },
  { value: "contractor",    label: "Contractor",           category: "Admin",          numeric: false },
  { value: "soil_line_id",  label: "Soil Line ID",         category: "Admin",          numeric: false },
  // Special
  { value: "other",         label: "Other (keep as-is)",   category: "Other",          numeric: false },
  { value: "ignore",        label: "— Ignore this column —", category: "Other",        numeric: false },
];

export const CANONICAL_FIELD_MAP = Object.fromEntries(
  CANONICAL_FIELDS.map((f) => [f.value, f])
);

/** Fields used to compute key work-summary metrics */
export const METRIC_FIELDS = [
  "total_depth", "metres_drilled", "depth_to", "depth_from",
  "hole_id", "sample_id",
  "au_ppm", "ag_ppm", "cu_pct", "pb_pct", "zn_pct", "ni_ppm", "co_ppm",
];
