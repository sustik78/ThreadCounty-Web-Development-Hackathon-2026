import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Check if credentials are valid
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

// Define a unified profile type
export interface Profile {
  id: string;
  email: string;
  full_name: string;
  company: string;
  role: 'user' | 'admin';
}

// In-Memory/Local Storage Mock Auth for evaluation/hackathon without DB keys
class MockSupabaseAuth {
  private getUsers(): any[] {
    if (typeof window === 'undefined') return [];
    try {
      return JSON.parse(localStorage.getItem('tc_users') || '[]');
    } catch {
      return [];
    }
  }

  private saveUsers(users: any[]) {
    if (typeof window === 'undefined') return;
    localStorage.setItem('tc_users', JSON.stringify(users));
  }

  async signUp({ email, password, options }: any) {
    await new Promise((r) => setTimeout(r, 600));
    const users = this.getUsers();
    
    if (users.find((u) => u.email === email)) {
      return { data: { user: null }, error: { message: 'User already exists' } };
    }

    const newUser = {
      id: Math.random().toString(36).substring(2, 11),
      email,
      full_name: options?.data?.full_name || 'ThreadCounty User',
      company: options?.data?.company || 'Independent Developer',
      role: email === 'admin@threadcounty.com' ? 'admin' : 'user',
      created_at: new Date().toISOString()
    };

    users.push(newUser);
    this.saveUsers(users);

    const session = { access_token: 'mock-token-' + newUser.id, user: newUser };
    localStorage.setItem('tc_session', JSON.stringify(session));
    window.dispatchEvent(new Event('auth-change'));

    return { data: { user: newUser, session }, error: null };
  }

  async signInWithPassword({ email, password }: any) {
    await new Promise((r) => setTimeout(r, 600));
    const users = this.getUsers();
    
    // Auto-create default admin or user if signing in with credentials
    let user = users.find((u) => u.email === email);
    if (!user) {
      if (email === 'admin@threadcounty.com') {
        user = {
          id: '00000000-0000-0000-0000-000000000001',
          email,
          full_name: 'ThreadCounty Admin',
          company: 'ThreadCounty Inc.',
          role: 'admin',
          created_at: new Date().toISOString()
        };
        users.push(user);
        this.saveUsers(users);
      } else if (email === 'demo@threadcounty.com') {
        user = {
          id: '00000000-0000-0000-0000-000000000002',
          email,
          full_name: 'Jane Doe',
          company: 'EcoTextiles Ltd',
          role: 'user',
          created_at: new Date().toISOString()
        };
        users.push(user);
        this.saveUsers(users);
      } else {
        return { data: { user: null, session: null }, error: { message: 'User not found. Please register first.' } };
      }
    }

    const session = { access_token: 'mock-token-' + user.id, user };
    localStorage.setItem('tc_session', JSON.stringify(session));
    window.dispatchEvent(new Event('auth-change'));

    return { data: { user, session }, error: null };
  }

  async signOut() {
    localStorage.removeItem('tc_session');
    window.dispatchEvent(new Event('auth-change'));
    return { error: null };
  }

  async getUser() {
    if (typeof window === 'undefined') return { data: { user: null }, error: null };
    const sessionStr = localStorage.getItem('tc_session');
    if (!sessionStr) return { data: { user: null }, error: null };
    try {
      const session = JSON.parse(sessionStr);
      return { data: { user: session.user }, error: null };
    } catch {
      return { data: { user: null }, error: null };
    }
  }

  async getSession() {
    if (typeof window === 'undefined') return { data: { session: null }, error: null };
    const sessionStr = localStorage.getItem('tc_session');
    if (!sessionStr) return { data: { session: null }, error: null };
    try {
      const session = JSON.parse(sessionStr);
      return { data: { session }, error: null };
    } catch {
      return { data: { session: null }, error: null };
    }
  }
}

class MockSupabaseClient {
  auth = new MockSupabaseAuth();
  
  // Storage bucket simulation
  storage = {
    from: () => ({
      upload: async (path: string, file: File) => {
        await new Promise(r => setTimeout(r, 500));
        return { data: { path }, error: null };
      },
      getPublicUrl: (path: string) => {
        // Return a mock placeholder if local, or dataURL
        return { data: { publicUrl: '/static/uploads/' + path.split('/').pop() } };
      }
    })
  };
}

// Export active client based on config
export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : (new MockSupabaseClient() as any);
