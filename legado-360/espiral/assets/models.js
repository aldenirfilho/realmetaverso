(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.EspiralModel = model;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const offers = Object.freeze({
    normal: [{ price: 100, quantity: 10 }, { price: 95, quantity: 20 }, { price: 90, quantity: 30 }, { price: 80, quantity: 40 }],
    stress: [{ price: 20, quantity: 10 }, { price: 10, quantity: 15 }, { price: 5, quantity: 25 }],
    empty: []
  });
  function executeSale(quantity, scenario) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) throw new RangeError('A quantidade deve ser inteira, entre 1 e 100.');
    if (!Object.hasOwn(offers, scenario)) throw new RangeError('Cenário desconhecido.');
    let remaining = quantity, proceeds = 0, lastExecutionPrice = null;
    const fills = offers[scenario].map(level => {
      const filled = Math.min(remaining, level.quantity);
      remaining -= filled;
      proceeds += filled * level.price;
      if (filled > 0) lastExecutionPrice = level.price;
      return { ...level, filled };
    });
    const sold = quantity - remaining;
    return { requested: quantity, sold, remaining, proceeds, lastExecutionPrice, averagePrice: sold ? proceeds / sold : null, fills };
  }
  const originalCash = [
    [2000, 4000, 5000, 0, 0],
    [1000, 4000, 5000, 990, 10],
    [1000, 4400, 4400, 1190, 10],
    [2000, 3390, 4400, 1190, 20],
    [2000, 4390, 3390, 1190, 30],
    [1798, 4390, 3590, 1190, 32]
  ];
  const shares = [[0,0,0],[100,0,0],[100,0,0],[80,20,0],[80,10,10],[90,10,0]];
  const marketCaps = [null,1000,1000,5000,10000,2000];
  function ledger(stage, withActivity = true) {
    if (!Number.isInteger(stage) || stage < 0 || stage > 5) throw new RangeError('Etapa desconhecida.');
    const cash = [...originalCash[stage]];
    if (!withActivity && stage >= 2) { cash[1] -= 400; cash[2] += 600; cash[3] -= 200; }
    return { cash, shares: [...shares[stage]], total: cash.reduce((a,b) => a+b,0), marketCap: marketCaps[stage], operatingResult: withActivity && stage >= 2 ? 200 : 0, intermediaryRevenue: cash[4] };
  }
  function socialRatio(billions) {
    if (typeof billions !== 'number' || !Number.isFinite(billions) || billions < 0) throw new RangeError('Valor inválido.');
    return billions / 1400 * 100;
  }
  return { executeSale, ledger, socialRatio, offers };
});
