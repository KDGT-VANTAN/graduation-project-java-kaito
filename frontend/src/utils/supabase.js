import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://icffqoaypzzzsdliavzo.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImljZmZxb2F5cHp6enNkbGlhdnpvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg2MDIxOTQsImV4cCI6MjA4NDE3ODE5NH0.dRb6TtkqEu35IyggGDh7CqBwQ5ilpMA8HrtNPk-Agfk'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
