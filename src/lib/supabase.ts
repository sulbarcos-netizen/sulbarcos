import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://cobkzgdmlvikqxknsmzh.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNvYmt6Z2RtbHZpa3F4a25zbXpoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQzODAxMDMsImV4cCI6MjA4OTk1NjEwM30.HJ8u5fsdRZVRNBPin6lc3vCcRNDeNCGRPDX50gmDp98';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface Lead {
  nome: string;
  telefone: string;
  cidade?: string;
  interesse: string;
  mensagem?: string;
  source?: string;
}

export async function saveLead(lead: Lead) {
  const { error } = await supabase.from('leads').insert([lead]);
  if (error) throw error;
}
