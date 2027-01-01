/* ============================================================
   محرك الحسابات المالية — مكتبة المهندس
   كل الحسابات بوحدات صحيحة (قروش) لتجنّب أخطاء الفاصلة العائمة.
   1 جنيه = 100 قرش. أي رقم داخل المحرك = عدد صحيح من القروش.
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Money = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- تحويلات أساسية ---------- */

  // رقم (جنيه) → قروش صحيحة. بيقرّب للنصف لأعلى (زي المحاسب).
  function toCents(v) {
    if (v === null || v === undefined || v === '') return 0;
    var n = typeof v === 'number' ? v : Number(String(v).replace(/[^\d.\-]/g, ''));
    if (!isFinite(n)) return 0;
    return roundHalfUp(n * 100);
  }

  // قروش → رقم جنيه (للعرض فقط).
  function fromCents(c) {
    return (Number(c) || 0) / 100;
  }

  // تقريب نصفي لأعلى مع التعامل مع السالب بشكل صحيح.
  function roundHalfUp(x) {
    if (!isFinite(x)) return 0;
    return x < 0 ? -Math.round(-x) : Math.round(x);
  }

  // تقريب لقروش صحيحة (نسبة مئوية أو قسمة).
  function roundCents(x) {
    return roundHalfUp(x);
  }

  /* ---------- سطر الفاتورة ---------- */

  // إجمالي سطر = كمية × سعر الوحدة. الكمية ممكن تكون كسرية (0.5 كيلو مثلًا).
  function lineTotal(qty, unitCents) {
    var q = Number(qty) || 0;
    var p = Math.trunc(Number(unitCents) || 0);
    return roundCents(q * p);
  }

  /* ---------- الخصومات ---------- */

  // نوع الخصم: 'amount' مبلغ ثابت بالجنيه، 'pct' نسبة مئوية.
  // بيرجّع مبلغ الخصم بالقروش، ومش بيتعدى الإجمالي.
  function discountAmount(subtotalCents, discType, discValue) {
    var sub = Math.trunc(Number(subtotalCents) || 0);
    if (sub <= 0) return 0;
    var d = 0;
    if (discType === 'pct' || discType === '%') {
      var pct = Number(discValue) || 0;
      if (pct <= 0) return 0;
      if (pct > 100) pct = 100;
      // النسبة بتتحسب على الإجمالي ثم تتقرب مرة واحدة
      d = roundCents(sub * pct / 100);
    } else {
      d = toCents(discValue);
    }
    if (d < 0) d = 0;
    if (d > sub) d = sub;
    return d;
  }

  /* ---------- الضريبة ---------- */

  // الضريبة بتتحسب على الصافي (بعد الخصم) وبعدين تتقرب مرة واحدة.
  function taxAmount(netCents, taxPct) {
    var n = Math.trunc(Number(netCents) || 0);
    var p = Number(taxPct) || 0;
    if (n <= 0 || p <= 0) return 0;
    return roundCents(n * p / 100);
  }

  /* ---------- إجمالي الفاتورة ---------- */

  /*
    lines: [{qty, price}]  — price بالجنيه أو بالقروش حسب priceInCents
    opts:  {discType:'amount'|'pct', discValue, taxPct, priceInCents:false}
    بيرجّع كل الأرقام بالقروش + إجمالي بالجنيه.
  */
  function invoiceTotals(lines, opts) {
    opts = opts || {};
    var i, ln, subtotal = 0;
    lines = lines || [];
    for (i = 0; i < lines.length; i++) {
      ln = lines[i] || {};
      var unit = opts.priceInCents ? ln.price : toCents(ln.price);
      subtotal += lineTotal(ln.qty, unit);
    }
    var disc = discountAmount(subtotal, opts.discType, opts.discValue);
    var net = subtotal - disc;
    var tax = taxAmount(net, opts.taxPct);
    var total = net + tax;
    return {
      subtotal: subtotal,
      discount: disc,
      net: net,
      tax: tax,
      total: total,
      subtotalEgp: fromCents(subtotal),
      discountEgp: fromCents(disc),
      netEgp: fromCents(net),
      taxEgp: fromCents(tax),
      totalEgp: fromCents(total)
    };
  }

  /* ---------- المدفوع والباقي والمرتجع ---------- */

  // بيحسب حالة الدفع: المطلوب، المدفوع، الباقي، والباقي للعميل.
  function paymentState(totalCents, paidCents) {
    var t = Math.trunc(Number(totalCents) || 0);
    var p = Math.trunc(Number(paidCents) || 0);
    var due = t - p;
    return {
      total: t,
      paid: p,
      due: due > 0 ? due : 0,       // اللي على العميل
      change: due < 0 ? -due : 0,   // الباقي للعميل
      settled: due === 0
    };
  }

  // قيمة المرتجع لسطر: كمية مرتجعة × سعر الوحدة.
  function returnLine(qtyReturned, unitCents) {
    var q = Number(qtyReturned) || 0;
    if (q < 0) q = 0;
    return lineTotal(q, unitCents);
  }

  // صافي الفاتورة بعد مرتجع (مش بيرجع أقل من صفر).
  function netAfterReturn(totalCents, returnCents) {
    var t = Math.trunc(Number(totalCents) || 0);
    var r = Math.trunc(Number(returnCents) || 0);
    if (r < 0) r = 0;
    var n = t - r;
    return n < 0 ? 0 : n;
  }

  /* ---------- الربح ---------- */

  // الربح = الصافي − التكلفة. التكلفة بالقروش.
  function profit(netCents, costCents) {
    return Math.trunc(Number(netCents) || 0) - Math.trunc(Number(costCents) || 0);
  }

  /* ---------- أدوات مساعدة ---------- */

  // توزيع خصم الفاتورة على السطور بالنسبة (لمسك دقة التقارير).
  // بيرجّع مصفوفة خصومات لكل سطر مجموعها = مبلغ الخصم بالظبط.
  function allocateDiscount(lineTotalsCents, discountCents) {
    var arr = lineTotalsCents || [];
    var sum = 0, i;
    for (i = 0; i < arr.length; i++) sum += Math.trunc(Number(arr[i]) || 0);
    var out = [];
    if (sum <= 0 || discountCents <= 0) {
      for (i = 0; i < arr.length; i++) out.push(0);
      return out;
    }
    var left = Math.trunc(discountCents);
    var used = 0;
    for (i = 0; i < arr.length; i++) {
      var share = (i === arr.length - 1)
        ? left - used
        : roundCents(Math.trunc(Number(arr[i]) || 0) * left / sum);
      if (share < 0) share = 0;
      if (share > Math.trunc(Number(arr[i]) || 0)) share = Math.trunc(Number(arr[i]) || 0);
      out.push(share);
      used += share;
    }
    return out;
  }

  return {
    toCents: toCents,
    fromCents: fromCents,
    roundHalfUp: roundHalfUp,
    roundCents: roundCents,
    lineTotal: lineTotal,
    discountAmount: discountAmount,
    taxAmount: taxAmount,
    invoiceTotals: invoiceTotals,
    paymentState: paymentState,
    returnLine: returnLine,
    netAfterReturn: netAfterReturn,
    profit: profit,
    allocateDiscount: allocateDiscount
  };
}));
