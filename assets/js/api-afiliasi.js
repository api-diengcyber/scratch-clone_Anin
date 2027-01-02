/**
 * API CLIENT AFILIASI RUANG KKA (Terhubung ke Backend /api/affiliates/* & /api/admin/affiliates/*)
 */
(function (global) {
  const REF_STORAGE_KEY = 'ruangkka_ref_code';
  const REF_EXPIRY_KEY = 'ruangkka_ref_expiry';
  const AFF_SESSION_KEY = 'ruangkka_aff_session';
  const AFF_TOKEN_KEY = 'ruangkka_aff_token';
  const REF_TTL_MS = 30 * 24 * 60 * 60 * 1000;

  function getAdminToken() {
    try {
      return global.localStorage.getItem('dc_admin_token') || global.localStorage.getItem('authToken') || '';
    } catch (_) {
      return '';
    }
  }

  function getAffiliateToken() {
    try {
      return global.localStorage.getItem(AFF_TOKEN_KEY) || '';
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
    } else if (options.affiliate) {
      const tok = getAffiliateToken();
      if (tok) headers.Authorization = 'Bearer ' + tok;
    }
    const res = await fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) {
      throw new Error(data.message || 'Permintaan afiliasi gagal.');
    }
    return data;
  }

  function captureRefFromUrl() {
    try {
      const params = new URLSearchParams(global.location.search);
      const ref = (params.get('ref') || '').trim().toUpperCase();
      if (ref) {
        global.localStorage.setItem(REF_STORAGE_KEY, ref);
        global.localStorage.setItem(REF_EXPIRY_KEY, String(Date.now() + REF_TTL_MS));
        fetch('/api/affiliates/track-click', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: ref })
        }).catch(() => {});
      }
    } catch (_) {}
  }

  function getSavedRefCode() {
    try {
      const code = global.localStorage.getItem(REF_STORAGE_KEY) || '';
      const exp = Number(global.localStorage.getItem(REF_EXPIRY_KEY) || 0);
      if (!code || Date.now() > exp) {
        global.localStorage.removeItem(REF_STORAGE_KEY);
        global.localStorage.removeItem(REF_EXPIRY_KEY);
        return '';
      }
      return code;
    } catch (_) {
      return '';
    }
  }

  captureRefFromUrl();

  global.RuangKkaApi = {
    getSavedRefCode,

    async registerAffiliate(payload) {
      const res = await request('/api/affiliates/register', {
        method: 'POST',
        body: payload
      });
      return { ok: true, data: res.data };
    },

    async loginAffiliate(email, password) {
      const res = await request('/api/affiliates/login', {
        method: 'POST',
        body: { email, password }
      });
      const user = res.data || {};
      try {
        if (res.token) global.localStorage.setItem(AFF_TOKEN_KEY, res.token);
        global.localStorage.setItem(AFF_SESSION_KEY, JSON.stringify({
          email: user.email,
          kode: user.kode || user.referralCode,
          status: user.approvalStatus || 'approved',
          profileCompleted: Boolean(user.profileCompleted)
        }));
      } catch (_) {}
      return { ok: true, data: user };
    },

    async completeOnboarding(payload) {
      const rekening = payload.penyedia && payload.nomor
        ? `${payload.penyedia} ${payload.nomor}${payload.pemilik ? ' a.n. ' + payload.pemilik : ''}`
        : payload.rekening;
      const res = await request('/api/affiliates/me', {
        method: 'PUT',
        affiliate: true,
        body: {
          nama: payload.nama,
          noWa: payload.noWa,
          kota: payload.kota,
          rekening,
          bankName: payload.penyedia,
          bankAccount: payload.nomor,
          bankHolder: payload.pemilik
        }
      });
      const sess = this.getAffiliateSession() || {};
      sess.profileCompleted = true;
      try {
        global.localStorage.setItem(AFF_SESSION_KEY, JSON.stringify(sess));
      } catch (_) {}
      return { ok: true, data: res.data };
    },

    getAffiliateSession() {
      try {
        return JSON.parse(global.localStorage.getItem(AFF_SESSION_KEY) || 'null');
      } catch (_) {
        return null;
      }
    },

    logoutAffiliate() {
      const tok = getAffiliateToken();
      if (tok) {
        fetch('/api/affiliate/logout', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + tok }
        }).catch(() => {});
      }
      try {
        global.localStorage.removeItem(AFF_SESSION_KEY);
        global.localStorage.removeItem(AFF_TOKEN_KEY);
      } catch (_) {}
    },

    async getAffiliateDashboard() {
      return await request('/api/affiliates/me', { affiliate: true });
    },

    async getAllAffiliates() {
      const res = await request('/api/admin/affiliates', { admin: true });
      return (res.items || []).map((a) => {
        const approval = a.approvalStatus || a.status;
        return {
          ...a,
          approvalStatus: approval,
          status: approval === 'approved' && a.status === 'suspended' ? 'suspended' : approval
        };
      });
    },

    async updateAffiliateStatus(id, status, reason) {
      const body = ['approved', 'rejected', 'pending'].includes(status)
        ? { approvalStatus: status, rejectReason: reason || '' }
        : { status };
      const res = await request(`/api/admin/affiliates/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        admin: true,
        body
      });
      return { ok: true, data: res.item };
    },

    async deleteAffiliate(id) {
      const res = await request(`/api/admin/affiliates/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        admin: true
      });
      return { ok: true, data: res };
    },

    async markCommissionPaid(affiliateId, studentId) {
      const res = await request(`/api/admin/affiliates/${encodeURIComponent(affiliateId)}/students/${encodeURIComponent(studentId)}/pay`, {
        method: 'POST',
        admin: true
      });
      return { ok: true, data: res };
    },

    async getAffiliateWithdrawals(status) {
      const query = status ? '?status=' + encodeURIComponent(status) : '';
      const res = await request('/api/admin/affiliate-withdrawals' + query, { admin: true });
      return res.items || [];
    },

    async updateAffiliateWithdrawal(id, status, note) {
      const res = await request(`/api/admin/affiliate-withdrawals/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        admin: true,
        body: { status, note: note || '' }
      });
      return { ok: true, data: res.item };
    }
  };
})(window);
