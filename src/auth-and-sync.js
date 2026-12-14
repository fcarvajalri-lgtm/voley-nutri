class VoleyNutriSyncClient {
  constructor({ supabaseUrl, supabaseAnonKey, onSessionChange, onDayLoadChange }) {
    this.supabaseUrl = supabaseUrl;
    this.supabaseAnonKey = supabaseAnonKey;
    this.onSessionChange = onSessionChange;
    this.onDayLoadChange = onDayLoadChange;
    this.session = JSON.parse(localStorage.getItem("voleynutri_sb_session") || "null");
  }

  getHeaders(useAuthToken = true) {
    const headers = {
      "Content-Type": "application/json",
      "apikey": this.supabaseAnonKey
    };
    if (useAuthToken && this.session?.access_token) {
      headers["Authorization"] = `Bearer ${this.session.access_token}`;
    }
    return headers;
  }

  async signInWithPassword(email, password) {
    const res = await fetch(`${this.supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: this.getHeaders(false),
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error_description || data.msg || "Error al iniciar sesión");
    }
    this.session = data;
    localStorage.setItem("voleynutri_sb_session", JSON.stringify(data));
    if (this.onSessionChange) this.onSessionChange(this.session);
    await this.syncTodayLoad();
    return this.session;
  }

  async signUpWithPassword(email, password) {
    const res = await fetch(`${this.supabaseUrl}/auth/v1/signup`, {
      method: "POST",
      headers: this.getHeaders(false),
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.msg || "Error al crear cuenta");
    }
    if (data.access_token) {
      this.session = data;
      localStorage.setItem("voleynutri_sb_session", JSON.stringify(data));
    }
    if (this.onSessionChange) this.onSessionChange(this.session);
    return data;
  }

  signOut() {
    this.session = null;
    localStorage.removeItem("voleynutri_sb_session");
    if (this.onSessionChange) this.onSessionChange(null);
  }

  async syncTodayLoad(dateStr = new Date().toISOString().slice(0, 10)) {
    if (!this.session?.user?.id) return null;
    const query = `user_id=eq.${encodeURIComponent(this.session.user.id)}&session_date=eq.${encodeURIComponent(dateStr)}&select=*`;
    const res = await fetch(`${this.supabaseUrl}/rest/v1/training_day_loads?${query}`, {
      headers: this.getHeaders(true)
    });
    if (!res.ok) return null;
    const rows = await res.json();
    const todayLoad = rows[0] || null;
    if (todayLoad) {
      localStorage.setItem("voleynutri_last_sync_load", JSON.stringify(todayLoad));
      if (this.onDayLoadChange) this.onDayLoadChange(todayLoad);
    }
    return todayLoad;
  }

  async upsertDayLoad({ dayType, source = "manual", sessionDate = new Date().toISOString().slice(0, 10) }) {
    if (!this.session?.user?.id) return null;
    const payload = {
      user_id: this.session.user.id,
      session_date: sessionDate,
      day_type: dayType,
      source
    };
    const res = await fetch(`${this.supabaseUrl}/rest/v1/training_day_loads?on_conflict=user_id,session_date`, {
      method: "POST",
      headers: {
        ...this.getHeaders(true),
        "Prefer": "resolution=merge-duplicates,return=representation"
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) return null;
    const saved = await res.json();
    const record = Array.isArray(saved) ? saved[0] : payload;
    localStorage.setItem("voleynutri_last_sync_load", JSON.stringify(record));
    if (this.onDayLoadChange) this.onDayLoadChange(record);
    return record;
  }

  startAutoSync(intervalMs = 5 * 60 * 1000) {
    this.syncTodayLoad().catch(() => {});
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        this.syncTodayLoad().catch(() => {});
      }
    });
    window.addEventListener("focus", () => {
      this.syncTodayLoad().catch(() => {});
    });
    return setInterval(() => {
      this.syncTodayLoad().catch(() => {});
    }, intervalMs);
  }
}
