// src/lib/supabaseClient.ts
import { createClient } from '@supabase/supabase-js'


const supabaseUrl = 'https://aqpdfhqhkhxjofsybdsy.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFxcGRmaHFoa2h4am9mc3liZHN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTgzMjcsImV4cCI6MjA3MTk3NDMyN30.ey1raLzz-RW36xxuBlHjECKNOq6YOEhFK5ayTtB5SA8'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
