/**
 * API CLIENT CABANG RUANG KKA (Terhubung ke Backend /api/branches & /api/admin/branches)
 */
(function (global) {
  function getAdminToken() {
    try {
      return global.localStorage.getItem('dc_admin_token') || global.localStorage.getItem('authToken') || '';
    } catch (_) {
      return '';
    }
  }

  async function request(url, options = {}) {
    const headers = Object.assign({}, options.headers || {});
    if (options.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    if (options.admin) {
      const tok = getAdminToken();
      if (tok) headers.Authorization = 'Bearer ' + tok;
    }
    const res = await fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) {
      throw new Error(data.message || 'Permintaan cabang gagal.');
    }
    return data;
  }

  global.RuangKkaCabangApi = {
    async getHomeBranches() {
      const res = await request('/api/branches?status=approved&tampil_beranda=1');
      return res.items || [];
    },
    async getAllBranches() {
      const res = await request('/api/admin/branches', { admin: true });
      return res.items || [];
    },
    async registerBranch(payload) {
      const res = await request('/api/branches', { method: 'POST', body: payload });
      return { ok: true, data: res.data };
    },
    async updateBranchStatus(id, status) {
      const res = await request(`/api/admin/branches/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        admin: true,
        body: { status }
      });
      return { ok: true, data: res.data };
    },
    async toggleBranchHome(id) {
      const all = await this.getAllBranches();
      const target = all.find((c) => String(c.id) === String(id));
      if (!target || target.status !== 'approved') {
        throw new Error('Hanya cabang diterima yang bisa tampil di beranda.');
      }
      const res = await request(`/api/admin/branches/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        admin: true,
        body: { status: 'approved', tampilBeranda: !target.tampilBeranda }
      });
      return { ok: true, data: res.data };
    }
  };
})(window);
