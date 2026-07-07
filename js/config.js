// Tursh Mood — Supabase configuration
const SUPABASE_URL = "https://ayitvhaoxksfmbxlhyyn.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF5aXR2aGFveGtzZm1ieGxoeXluIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM0MTMxOTQsImV4cCI6MjA5ODk4OTE5NH0.CEDVQisc5yW_LenFsGs5LTSnka_peCW7NJn21JkraEI";

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
