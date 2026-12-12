// Temporary compatibility export for entities that have not yet been migrated
// to direct Supabase queries. Authentication and app settings in this module
// use Supabase; no Base44 SDK or Base44 network request is made.
export { base44 } from "../../supabase/adapter/base44Shim.js";
