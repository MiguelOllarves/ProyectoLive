/* José y Jessika V - Retencion: recompensa diaria (racha 7 dias) */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  const DAILY_REWARDS = Object.freeze([100, 150, 200, 300, 400, 500, 1000]);

  function todayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function yesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getStatus() {
    const data = app.storage.getDaily();
    const today = todayKey();
    const yest = yesterdayKey();
    const claimedToday = data.lastDate === today;

    let nextStreak = 1;
    if (claimedToday) {
      nextStreak = data.streak || 1;
    } else if (data.lastDate === yest) {
      nextStreak = ((data.streak || 0) % DAILY_REWARDS.length) + 1;
    }

    const reward = DAILY_REWARDS[(nextStreak - 1) % DAILY_REWARDS.length];
    return {
      streak: data.streak || 0,
      nextDay: nextStreak,
      reward,
      claimedToday,
      rewards: DAILY_REWARDS
    };
  }

  function claim() {
    const status = getStatus();
    if (status.claimedToday) {
      return { ok: false, status, message: "Ya reclamaste tu recompensa de hoy. ¡Vuelve mañana para seguir tu racha!" };
    }

    const today = todayKey();
    app.storage.setDaily({ lastDate: today, streak: status.nextDay });
    const wallet = app.storage.addWallet(status.reward);
    app.state.wallet = wallet;
    window.dispatchEvent(new CustomEvent("jose:walletchange", { detail: { wallet } }));
    window.dispatchEvent(new CustomEvent("jose:dailyclaimed", { detail: { day: status.nextDay, reward: status.reward, wallet } }));

    return {
      ok: true,
      day: status.nextDay,
      reward: status.reward,
      wallet,
      status: getStatus(),
      message: `🎁 ¡Día ${status.nextDay} reclamado! +${status.reward} ♥ añadidos a tu cartera.`
    };
  }

  app.retention = { DAILY_REWARDS, getStatus, claim };
})();
