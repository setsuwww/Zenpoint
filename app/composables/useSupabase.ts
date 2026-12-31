import { createClient } from '@supabase/supabase-js'

let client: ReturnType<typeof createClient> | null = null

export const useSupabase = () => {
  const config = useRuntimeConfig()
  if (!client) {
    client = createClient(
      config.public.supabaseUrl as string,
      config.public.supabaseKey as string
    )
  }
  return client
}

export const useAuthUser = () => {
  const user = useState<any>('supabase-user', () => null)
  const supabase = useSupabase()

  if (import.meta.client && !user.value) {
    supabase.auth.getUser().then(({ data }) => {
      user.value = data.user
    })
    supabase.auth.onAuthStateChange((_event, session) => {
      user.value = session?.user ?? null
    })
  }

  return user
}
